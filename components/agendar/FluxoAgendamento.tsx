"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Aviso } from "@/components/Aviso";
import { EscolhaHorario } from "@/components/EscolhaHorario";
import { Icone } from "@/components/Icones";
import { SeletorServicos } from "@/components/SeletorServicos";
import { servicos } from "@/data/salao";
import { criarAgendamento } from "@/lib/agenda";
import { celularValido, formatarPreco } from "@/lib/formato";
import { atribuirProfissional, buscarProfissional, horariosLivres, profissionaisPara, somar } from "@/lib/regras";
import { formatarDuracao } from "@/lib/tempo";
import type { Agendamento } from "@/lib/tipos";
import { useAgenda, useAgora } from "@/lib/use-agenda";
import { Confirmacao } from "./Confirmacao";
import { EtapaDados, type Dados, type ErrosDados } from "./EtapaDados";
import { EtapaProfissional } from "./EtapaProfissional";
import { Revisao } from "./Revisao";

const etapas = [
  { id: "servico", titulo: "O que você quer fazer?" },
  { id: "profissional", titulo: "Com quem?" },
  { id: "horario", titulo: "Qual dia e horário?" },
  { id: "dados", titulo: "Seus dados" },
  { id: "revisao", titulo: "Está tudo certo?" },
];

const semDados: Dados = { nome: "", telefone: "", observacao: "" };

export function FluxoAgendamento() {
  const agenda = useAgenda();
  const agora = useAgora();
  const busca = useSearchParams();

  const [servicoIds, setServicoIds] = useState<string[]>(() =>
    servicos.filter((s) => s.id === busca.get("servico")).map((s) => s.id),
  );
  const [preferencia, setPreferencia] = useState<string | null>(null);
  const [data, setData] = useState<string | null>(null);
  const [inicio, setInicio] = useState<number | null>(null);
  const [dados, setDados] = useState<Dados>(semDados);
  const [erros, setErros] = useState<ErrosDados>({});
  const [falha, setFalha] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [confirmado, setConfirmado] = useState<Agendamento | null>(null);

  // As escolhas ficam guardadas como foram feitas. O que deixou de valer é
  // descoberto aqui, para que voltar uma etapa nunca apague nada.
  const { duracao, valor } = somar(servicoIds);
  const elegiveis = profissionaisPara(servicoIds);
  const preferenciaVale = preferencia === "sem" || elegiveis.some((p) => p.id === preferencia);
  const candidatas = preferencia === "sem" ? elegiveis.map((p) => p.id) : preferencia ? [preferencia] : [];
  const livreAgora =
    agenda && agora && data && preferenciaVale
      ? horariosLivres(agenda, candidatas, duracao, data, agora).find((h) => h.inicio === inicio)
      : undefined;
  const profissionalId =
    agenda && data && livreAgora ? atribuirProfissional(agenda, livreAgora.profissionalIds, data) : null;
  const dadosValem = dados.nome.trim().length >= 2 && celularValido(dados.telefone);

  const ultimaPossivel =
    elegiveis.length === 0 ? 0 : !preferenciaVale ? 1 : !profissionalId ? 2 : !dadosValem ? 3 : 4;
  const naUrl = Math.max(0, etapas.findIndex((e) => e.id === busca.get("etapa")));
  const etapa = Math.min(naUrl, ultimaPossivel);
  const pronto = agenda !== null && agora !== null;

  // Recarregou no meio do caminho: as escolhas não existem mais, volta ao início.
  const etapaInicial = useRef(naUrl);
  useEffect(() => {
    if (etapaInicial.current > 0) window.history.replaceState(null, "", "/agendar");
  }, []);

  // Uma escolha deixou de valer: o histórico acompanha a tela.
  useEffect(() => {
    if (pronto && !confirmado && naUrl > etapa && etapaInicial.current === 0) window.history.go(etapa - naUrl);
    if (naUrl === 0) etapaInicial.current = 0;
  }, [pronto, confirmado, naUrl, etapa]);

  const titulo = useRef<HTMLHeadingElement>(null);
  const telaAtual = confirmado ? "confirmado" : String(etapa);
  const telaAnterior = useRef(telaAtual);
  useEffect(() => {
    if (telaAnterior.current === telaAtual) return;
    telaAnterior.current = telaAtual;
    window.scrollTo(0, 0);
    titulo.current?.focus({ preventScroll: true });
  }, [telaAtual]);

  const avancar = () => window.history.pushState(null, "", `/agendar?etapa=${etapas[etapa + 1].id}`);
  const voltarPara = (alvo: number) => window.history.go(alvo - etapa);

  const nomeProfissional = profissionalId ? (buscarProfissional(profissionalId)?.nome ?? "") : "";

  function enviarDados(e: React.FormEvent) {
    e.preventDefault();
    const novos: ErrosDados = {};
    if (dados.nome.trim().length < 2) novos.nome = "Escreva seu nome.";
    if (!celularValido(dados.telefone)) novos.telefone = "Escreva o WhatsApp com DDD, como (48) 90000-0000.";
    setErros(novos);
    if (novos.nome) document.getElementById("nome")?.focus();
    else if (novos.telefone) document.getElementById("telefone")?.focus();
    else avancar();
  }

  async function confirmar() {
    if (!data || inicio === null || !profissionalId || enviando) return;
    setEnviando(true);
    setFalha(null);
    const pedido = {
      cliente: dados.nome.trim(),
      telefone: dados.telefone,
      observacao: dados.observacao.trim() || undefined,
      servicoIds,
      profissionalId,
      data,
      inicio,
      origem: "online" as const,
    };
    const r = await criarAgendamento(pedido);
    setEnviando(false);
    if (r.ok) {
      setConfirmado(r.valor);
    } else {
      setFalha(r.mensagem);
      setInicio(null); // sem horário, a tela volta sozinha para a escolha
    }
  }

  function recomecar() {
    setServicoIds([]);
    setPreferencia(null);
    setData(null);
    setInicio(null);
    setFalha(null);
    setConfirmado(null);
    etapaInicial.current = 1;
    window.history.replaceState(null, "", "/agendar");
  }

  if (confirmado) {
    return <Confirmacao agendamento={confirmado} titulo={titulo} onNovo={recomecar} />;
  }

  const dicas = [
    servicoIds.length === 0 ? "Escolha pelo menos um serviço" : null,
    "Escolha uma opção",
    "Escolha um horário",
  ];
  const podeAvancar = [elegiveis.length > 0, preferenciaVale, profissionalId !== null, true, profissionalId !== null][etapa];

  return (
    <>
      <main className="mx-auto min-h-[calc(100dvh-4rem)] max-w-2xl px-5 pt-4 pb-40">
        <div className="flex min-h-11 items-center gap-2">
          {etapa > 0 && (
            <button type="button" onClick={() => voltarPara(etapa - 1)} className="toque -ml-2 gap-1 rounded-lg px-2 font-semibold text-roxo hover:bg-lilas">
              <Icone nome="voltar" /> Voltar
            </button>
          )}
          <p className="ml-auto text-sm text-suave">Etapa {etapa + 1} de {etapas.length}</p>
        </div>
        <div aria-hidden="true" className="mt-1 grid grid-cols-5 gap-1.5">
          {etapas.map((e, i) => <span key={e.id} className={`h-1 rounded-full ${i <= etapa ? "bg-roxo" : "bg-linha"}`} />)}
        </div>

        <h1 ref={titulo} tabIndex={-1} className="mt-6 mb-5 font-titulo text-3xl leading-tight sm:text-4xl">{etapas[etapa].titulo}</h1>

        {!pronto && <p className="text-suave">Abrindo a agenda…</p>}

        {pronto && etapa === 0 && (
          <>
            <p className="-mt-2 mb-5 text-suave">Você pode escolher mais de um.</p>
            <SeletorServicos valor={servicoIds} onChange={setServicoIds} />
            {servicoIds.length > 0 && elegiveis.length === 0 && (
              <div className="mt-6">
                <Aviso tom="erro">
                  Nenhuma profissional faz todos esses serviços juntos. Deixe marcados os que são da mesma profissional e agende os outros separadamente.
                </Aviso>
              </div>
            )}
          </>
        )}

        {pronto && etapa === 1 && (
          <EtapaProfissional elegiveis={elegiveis} valor={preferenciaVale ? preferencia : null} onChange={setPreferencia} />
        )}

        {pronto && etapa === 2 && (
          <>
            {falha && <div className="mb-5"><Aviso tom="erro">{falha}</Aviso></div>}
            <EscolhaHorario
              agenda={agenda}
              agora={agora}
              profissionalIds={candidatas}
              duracao={duracao}
              data={data}
              inicio={inicio}
              onChange={(d, h) => {
                setData(d);
                setInicio(h);
                setFalha(null);
              }}
            />
          </>
        )}

        {pronto && etapa === 3 && (
          <EtapaDados
            valor={dados}
            erros={erros}
            onChange={(d) => {
              setDados(d);
              setErros({});
            }}
            onSubmit={enviarDados}
          />
        )}

        {pronto && etapa === 4 && data && inicio !== null && profissionalId && (
          <Revisao
            servicoIds={servicoIds}
            profissional={nomeProfissional}
            semPreferencia={preferencia === "sem"}
            data={data}
            inicio={inicio}
            duracao={duracao}
            valor={valor}
            dados={dados}
            onAlterar={voltarPara}
          />
        )}
      </main>

      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-linha bg-papel">
        <div className="mx-auto flex max-w-2xl items-center gap-4 px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <p className="min-w-0 flex-1 leading-tight" aria-live="polite">
            {servicoIds.length > 0 ? (
              <>
                <strong className="block text-lg tabular-nums">{formatarPreco(valor)}</strong>
                <span className="text-sm text-suave">{formatarDuracao(duracao)}, valor ilustrativo</span>
              </>
            ) : (
              <span className="text-sm text-suave">{dicas[0]}</span>
            )}
          </p>
          {etapa === 4 ? (
            <button type="button" onClick={confirmar} disabled={enviando || !podeAvancar} className="botao botao-roxo">
              {enviando ? "Confirmando…" : "Confirmar horário"}
            </button>
          ) : etapa === 3 ? (
            <button type="submit" form="dados-cliente" className="botao botao-roxo">Continuar</button>
          ) : (
            <button type="button" onClick={avancar} disabled={!pronto || !podeAvancar} title={podeAvancar ? undefined : dicas[etapa] ?? undefined} className="botao botao-roxo">
              Continuar
            </button>
          )}
        </div>
      </div>
    </>
  );
}
