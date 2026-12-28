/** Regras da agenda. Só cálculo: nada aqui lê ou grava dados. */
import {
  profissionais,
  regrasAgenda,
  salao,
  servicos,
  type Profissional,
  type Servico,
} from "@/data/salao";
import { salaoAbre, somarDias } from "./tempo";
import type { Agenda, Agora } from "./tipos";

export type Motivo =
  | "dados"
  | "fechado"
  | "fora-do-horario"
  | "antecedencia"
  | "ocupado";

export const mensagens: Record<Motivo, string> = {
  dados: "Confira o serviço, a profissional e o horário escolhidos.",
  fechado: "O salão não abre nesse dia. Escolha de terça a sábado.",
  "fora-do-horario": "O atendimento precisa caber entre 9h e 19h.",
  antecedencia: "Esse horário já está muito próximo. Escolha outro.",
  ocupado: "Esse horário acabou de ser ocupado. Escolha outro, por favor.",
};

export interface Intervalo {
  profissionalId: string;
  data: string;
  inicio: number;
  duracao: number;
}

export function buscarServicos(ids: string[]): Servico[] {
  return servicos.filter((s) => ids.includes(s.id));
}

export function buscarProfissional(id: string): Profissional | undefined {
  return profissionais.find((p) => p.id === id);
}

export function somar(ids: string[]) {
  const lista = buscarServicos(ids);
  return {
    duracao: lista.reduce((t, s) => t + s.duracao, 0),
    valor: lista.reduce((t, s) => t + s.preco, 0),
  };
}

/** Quem faz todos os serviços escolhidos. */
export function profissionaisPara(servicoIds: string[]): Profissional[] {
  if (servicoIds.length === 0) return [];
  return profissionais.filter((p) =>
    servicoIds.every((id) => p.servicoIds.includes(id)),
  );
}

function sobrepoe(aInicio: number, aFim: number, bInicio: number, bFim: number) {
  return aInicio < bFim && bInicio < aFim;
}

/** Já existe atendimento ativo ou bloqueio nesse intervalo? */
export function estaOcupado(
  agenda: Pick<Agenda, "agendamentos" | "bloqueios">,
  { profissionalId, data, inicio, duracao }: Intervalo,
  ignorarId?: string,
): boolean {
  const fim = inicio + duracao;
  return (
    agenda.agendamentos.some(
      (a) =>
        a.id !== ignorarId &&
        a.status !== "cancelado" &&
        a.profissionalId === profissionalId &&
        a.data === data &&
        sobrepoe(inicio, fim, a.inicio, a.inicio + a.duracao),
    ) ||
    agenda.bloqueios.some(
      (b) =>
        b.profissionalId === profissionalId &&
        b.data === data &&
        sobrepoe(inicio, fim, b.inicio, b.fim),
    )
  );
}

/** Devolve o motivo da recusa, ou null se o horário pode ser marcado. */
export function verificarHorario(
  agenda: Pick<Agenda, "agendamentos" | "bloqueios">,
  intervalo: Intervalo,
  agora: Agora,
  ignorarId?: string,
): Motivo | null {
  const { data, inicio, duracao } = intervalo;
  if (duracao <= 0 || inicio % regrasAgenda.passoMinutos !== 0) return "dados";
  if (!salaoAbre(data)) return "fechado";
  if (inicio < salao.abre || inicio + duracao > salao.fecha) return "fora-do-horario";
  if (data < agora.data) return "antecedencia";
  if (
    data === agora.data &&
    inicio < agora.minutos + regrasAgenda.antecedenciaMinutos
  )
    return "antecedencia";
  if (estaOcupado(agenda, intervalo, ignorarId)) return "ocupado";
  return null;
}

export interface HorarioLivre {
  inicio: number;
  /** quem está livre nesse horário */
  profissionalIds: string[];
}

export function horariosLivres(
  agenda: Agenda,
  profissionalIds: string[],
  duracao: number,
  data: string,
  agora: Agora,
  ignorarId?: string,
): HorarioLivre[] {
  const lista: HorarioLivre[] = [];
  for (let inicio: number = salao.abre; inicio < salao.fecha; inicio += regrasAgenda.passoMinutos) {
    const livres = profissionalIds.filter(
      (profissionalId) =>
        verificarHorario(agenda, { profissionalId, data, inicio, duracao }, agora, ignorarId) === null,
    );
    if (livres.length > 0) lista.push({ inicio, profissionalIds: livres });
  }
  return lista;
}

/** Os 30 dias em que dá para marcar, contando hoje. */
export function diasDaJanela(hoje: string): string[] {
  return Array.from({ length: regrasAgenda.diasParaAgendar }, (_, i) => somarDias(hoje, i));
}

/** Primeiro dia com vaga a partir de `aPartirDe`, dentro da janela. */
export function proximoDiaComVaga(
  agenda: Agenda,
  profissionalIds: string[],
  duracao: number,
  aPartirDe: string,
  agora: Agora,
  ignorarId?: string,
): string | null {
  return (
    diasDaJanela(agora.data).find(
      (d) =>
        d >= aPartirDe &&
        horariosLivres(agenda, profissionalIds, duracao, d, agora, ignorarId).length > 0,
    ) ?? null
  );
}

/** "Sem preferência": entre as livres, fica quem tem menos tempo ocupado no dia. */
export function atribuirProfissional(
  agenda: Agenda,
  livres: string[],
  data: string,
): string | null {
  const carga = (id: string) =>
    agenda.agendamentos
      .filter((a) => a.profissionalId === id && a.data === data && a.status !== "cancelado")
      .reduce((t, a) => t + a.duracao, 0);
  return livres.reduce<string | null>(
    (melhor, id) => (melhor === null || carga(id) < carga(melhor) ? id : melhor),
    null,
  );
}
