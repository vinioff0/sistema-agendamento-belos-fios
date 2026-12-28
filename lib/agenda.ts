/**
 * Única porta de leitura e gravação da agenda.
 *
 * Hoje usa localStorage (ou a memória da página, se ele falhar). Para usar
 * Supabase, reescreva as funções exportadas mantendo as assinaturas: elas já
 * são assíncronas e as telas não sabem onde os dados ficam.
 */
import { salao } from "@/data/salao";
import { gerarExemplos } from "./exemplos";
import {
  estaOcupado,
  mensagens,
  profissionaisPara,
  somar,
  verificarHorario,
  type Motivo,
} from "./regras";
import { agoraNoSalao, salaoAbre } from "./tempo";
import type { Agenda, Agendamento, Agora, Bloqueio, Status } from "./tipos";

const CHAVE = "belos-fios:agenda:v1";

export type Resultado<T> =
  | { ok: true; valor: T }
  | { ok: false; motivo: Motivo; mensagem: string };

export interface NovoAgendamento {
  cliente: string;
  telefone: string;
  observacao?: string;
  servicoIds: string[];
  profissionalId: string;
  data: string;
  inicio: number;
  origem: "online" | "manual";
}

export interface NovoBloqueio {
  profissionalIds: string[];
  data: string;
  inicio: number;
  fim: number;
  motivo: string;
}

// ---------- armazenamento ----------

let memoria: Agenda | null = null;
let soMemoria = false;
const ouvintes = new Set<() => void>();

function lerGuardada(): Agenda | null {
  if (soMemoria) return memoria;
  try {
    const texto = localStorage.getItem(CHAVE);
    if (!texto) return null;
    const lida = JSON.parse(texto) as Agenda;
    const integra =
      typeof lida?.geradaEm === "string" &&
      Array.isArray(lida.agendamentos) &&
      Array.isArray(lida.bloqueios);
    return integra ? lida : null;
  } catch {
    return memoria;
  }
}

function guardar(agenda: Agenda) {
  memoria = agenda;
  try {
    localStorage.setItem(CHAVE, JSON.stringify(agenda));
    soMemoria = false;
  } catch {
    soMemoria = true;
  }
}

function avisar() {
  ouvintes.forEach((f) => f());
}

/** Na virada do dia, renova os exemplos e preserva tudo o que a pessoa fez. */
function renovar(antiga: Agenda, agora: Agora): Agenda {
  const agendamentos = antiga.agendamentos.filter((a) => a.origem !== "exemplo" || a.alterado);
  const bloqueios = antiga.bloqueios.filter((b) => b.origem !== "exemplo");
  const mantida: Agenda = { geradaEm: agora.data, agendamentos, bloqueios };
  const ids = new Set(agendamentos.map((a) => a.id));
  const nova = gerarExemplos(agora);
  return {
    geradaEm: agora.data,
    agendamentos: [
      ...agendamentos,
      ...nova.agendamentos.filter((a) => !ids.has(a.id) && !estaOcupado(mantida, a)),
    ],
    bloqueios: [
      ...bloqueios,
      ...nova.bloqueios.filter((b) => !estaOcupado(mantida, { ...b, duracao: b.fim - b.inicio })),
    ],
  };
}

function lerAtual(agora: Agora): Agenda {
  const guardada = lerGuardada();
  if (guardada && guardada.geradaEm === agora.data) return guardada;
  const agenda = guardada ? renovar(guardada, agora) : gerarExemplos(agora);
  guardar(agenda);
  return agenda;
}

function novoId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function recusar(motivo: Motivo, mensagem = mensagens[motivo]) {
  return { ok: false, motivo, mensagem } as const;
}

// ---------- leitura ----------

export async function carregarAgenda(): Promise<Agenda> {
  return lerAtual(agoraNoSalao());
}

/** Avisa quando a agenda muda, nesta aba ou em outra. */
export function acompanharAgenda(aoMudar: () => void): () => void {
  const deOutraAba = (e: StorageEvent) => {
    if (e.key === CHAVE || e.key === null) aoMudar();
  };
  ouvintes.add(aoMudar);
  window.addEventListener("storage", deOutraAba);
  return () => {
    ouvintes.delete(aoMudar);
    window.removeEventListener("storage", deOutraAba);
  };
}

// ---------- gravação ----------

/** Confere a disponibilidade de novo, com os dados mais recentes, antes de gravar. */
export async function criarAgendamento(
  novo: NovoAgendamento,
): Promise<Resultado<Agendamento>> {
  const agora = agoraNoSalao();
  const agenda = lerAtual(agora);
  if (!profissionaisPara(novo.servicoIds).some((p) => p.id === novo.profissionalId))
    return recusar("dados");
  const { duracao, valor } = somar(novo.servicoIds);
  const motivo = verificarHorario(agenda, { ...novo, duracao }, agora);
  if (motivo) return recusar(motivo);

  const agendamento: Agendamento = {
    ...novo,
    id: novoId(),
    duracao,
    valor,
    status: novo.origem === "manual" ? "confirmado" : "pendente",
    novo: novo.origem === "online",
  };
  guardar({ ...agenda, agendamentos: [...agenda.agendamentos, agendamento] });
  avisar();
  return { ok: true, valor: agendamento };
}

function alterar(agenda: Agenda, id: string, mudanca: Partial<Agendamento>) {
  guardar({
    ...agenda,
    agendamentos: agenda.agendamentos.map((a) =>
      a.id === id ? { ...a, ...mudanca, alterado: true } : a,
    ),
  });
  avisar();
}

export async function mudarStatus(id: string, status: Status): Promise<void> {
  alterar(lerAtual(agoraNoSalao()), id, { status, novo: false });
}

export async function marcarComoVisto(id: string): Promise<void> {
  alterar(lerAtual(agoraNoSalao()), id, { novo: false });
}

export async function remarcar(
  id: string,
  destino: { profissionalId: string; data: string; inicio: number },
): Promise<Resultado<null>> {
  const agora = agoraNoSalao();
  const agenda = lerAtual(agora);
  const atual = agenda.agendamentos.find((a) => a.id === id);
  if (
    !atual ||
    !profissionaisPara(atual.servicoIds).some((p) => p.id === destino.profissionalId)
  )
    return recusar("dados");
  const motivo = verificarHorario(agenda, { ...destino, duracao: atual.duracao }, agora, id);
  if (motivo) return recusar(motivo);
  alterar(agenda, id, { ...destino, novo: false });
  return { ok: true, valor: null };
}

export async function criarBloqueio(novo: NovoBloqueio): Promise<Resultado<null>> {
  const agenda = lerAtual(agoraNoSalao());
  if (novo.profissionalIds.length === 0) return recusar("dados");
  if (!salaoAbre(novo.data)) return recusar("fechado");
  if (novo.fim <= novo.inicio)
    return recusar("dados", "O fim do bloqueio precisa ser depois do início.");
  if (novo.inicio < salao.abre || novo.fim > salao.fecha) return recusar("fora-do-horario");

  const intervalo = { data: novo.data, inicio: novo.inicio, duracao: novo.fim - novo.inicio };
  // Bloqueios podem se somar (folga por cima do almoço); atendimentos, não.
  const comAtendimento = novo.profissionalIds.some((profissionalId) =>
    estaOcupado({ agendamentos: agenda.agendamentos, bloqueios: [] }, { ...intervalo, profissionalId }),
  );
  if (comAtendimento)
    return recusar(
      "ocupado",
      "Já existe atendimento marcado nesse período. Remarque ou cancele antes de bloquear.",
    );

  const semBloqueio = novo.profissionalIds.filter(
    (id) =>
      !agenda.bloqueios.some(
        (b) =>
          b.profissionalId === id && b.data === novo.data && b.inicio <= novo.inicio && b.fim >= novo.fim,
      ),
  );
  if (semBloqueio.length === 0) return recusar("ocupado", "Esse período já está bloqueado.");

  const bloqueios: Bloqueio[] = semBloqueio.map((profissionalId) => ({
    id: novoId(),
    profissionalId,
    data: novo.data,
    inicio: novo.inicio,
    fim: novo.fim,
    motivo: novo.motivo,
    origem: "manual",
  }));
  guardar({ ...agenda, bloqueios: [...agenda.bloqueios, ...bloqueios] });
  avisar();
  return { ok: true, valor: null };
}

export async function removerBloqueio(id: string): Promise<void> {
  const agenda = lerAtual(agoraNoSalao());
  guardar({ ...agenda, bloqueios: agenda.bloqueios.filter((b) => b.id !== id) });
  avisar();
}

export async function restaurarDemonstracao(): Promise<void> {
  guardar(gerarExemplos(agoraNoSalao()));
  avisar();
}
