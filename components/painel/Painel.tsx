"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Folha } from "@/components/Folha";
import { Icone } from "@/components/Icones";
import { restaurarDemonstracao } from "@/lib/agenda";
import { formatarPreco } from "@/lib/formato";
import { dataLonga, dataRelativa, diaAbertoAPartirDe, formatarHora, maiuscula, salaoAbre } from "@/lib/tempo";
import { useAgenda, useAgora } from "@/lib/use-agenda";
import { AgendaColunas } from "./AgendaColunas";
import { AgendaLista } from "./AgendaLista";
import { DetalheAgendamento } from "./DetalheAgendamento";
import { DetalheBloqueio } from "./DetalheBloqueio";
import { FormBloqueio } from "./FormBloqueio";
import { FormNovo } from "./FormNovo";
import { NavegacaoDias } from "./NavegacaoDias";

type Aberto =
  | { tipo: "atendimento" | "bloqueio"; id: string }
  | { tipo: "novo" | "bloquear" | "restaurar" };

export function Painel() {
  const agenda = useAgenda();
  const agora = useAgora();
  const pedido = useSearchParams().get("dia");
  const [escolhido, setEscolhido] = useState<string | null>(
    pedido && /^\d{4}-\d{2}-\d{2}$/.test(pedido) && salaoAbre(pedido) ? pedido : null,
  );
  const [aberto, setAberto] = useState<Aberto | null>(null);
  const [recado, setRecado] = useState("");

  if (!agenda || !agora) {
    return <main className="mx-auto min-h-dvh max-w-6xl px-5 py-10 text-suave">Abrindo a agenda…</main>;
  }

  const referencia = diaAbertoAPartirDe(agora.data);
  const abreHoje = referencia === agora.data;
  const dia = escolhido ?? referencia;

  const daReferencia = agenda.agendamentos
    .filter((a) => a.data === referencia && a.status !== "cancelado")
    .sort((a, b) => a.inicio - b.inicio);
  const proximo = daReferencia.find(
    (a) => a.status !== "concluido" && (!abreHoje || a.inicio >= agora.minutos),
  );
  const previsto = daReferencia.reduce((t, a) => t + a.valor, 0);
  const novos = agenda.agendamentos
    .filter((a) => a.novo && a.status !== "cancelado")
    .sort((a, b) => a.data.localeCompare(b.data) || a.inicio - b.inicio);

  const doDia = agenda.agendamentos.filter((a) => a.data === dia).sort((a, b) => a.inicio - b.inicio);
  const bloqueiosDoDia = agenda.bloqueios.filter((b) => b.data === dia);

  const fechar = () => setAberto(null);
  const concluir = (texto: string, irPara?: string) => {
    setAberto(null);
    setRecado(texto);
    if (irPara) setEscolhido(irPara);
  };
  const abrir = (a: Aberto) => {
    setRecado("");
    setAberto(a);
  };

  const atendimento = aberto?.tipo === "atendimento" ? agenda.agendamentos.find((a) => a.id === aberto.id) : undefined;
  const bloqueio = aberto?.tipo === "bloqueio" ? agenda.bloqueios.find((b) => b.id === aberto.id) : undefined;

  const acoes = (
    <>
      <button type="button" className="botao botao-linha px-3 md:px-5" onClick={() => abrir({ tipo: "bloquear" })}>
        <Icone nome="bloqueio" className="size-5 max-[359px]:hidden" /> Bloquear horário
      </button>
      <button type="button" className="botao botao-roxo px-3 md:px-5" onClick={() => abrir({ tipo: "novo" })}>
        <Icone nome="mais" className="size-5 max-[359px]:hidden" /> <span className="md:hidden">Novo</span>
        <span className="max-md:sr-only">Novo agendamento</span>
      </button>
    </>
  );

  return (
    <main className="mx-auto min-h-dvh max-w-6xl px-5 pt-5">
      <h1 className="font-titulo text-3xl sm:text-4xl">
        {abreHoje ? "Resumo de hoje" : `Resumo de ${dataRelativa(referencia, agora.data)}`}
      </h1>
      <p className="mt-1 text-suave">
        {abreHoje ? maiuscula(dataLonga(agora.data)) : `Hoje o salão está fechado. Este é o próximo dia de atendimento.`}
      </p>

      <dl className="mt-4 grid grid-cols-3 divide-x divide-linha border-y border-linha py-3">
        <div className="pr-2">
          <dt className="text-sm text-suave">Atendimentos</dt>
          <dd className="text-2xl font-semibold tabular-nums">{daReferencia.length}</dd>
        </div>
        <div className="px-3">
          <dt className="text-sm text-suave">{abreHoje ? "Próximo" : "Primeiro"}</dt>
          <dd className="text-2xl font-semibold tabular-nums">
            {proximo ? formatarHora(proximo.inicio) : <span className="text-lg">Nenhum</span>}
            {proximo && <span className="block truncate text-sm font-normal text-suave">{proximo.cliente}</span>}
          </dd>
        </div>
        <div className="pl-3">
          <dt className="text-sm text-suave">Previsto</dt>
          <dd className="text-2xl font-semibold tabular-nums">
            {formatarPreco(previsto)}
            <span className="block text-sm font-normal text-suave">ilustrativo</span>
          </dd>
        </div>
      </dl>

      {novos.length > 0 && (
        <section aria-label="Novos agendamentos" className="mt-5 rounded-xl bg-roxo px-4 py-3 text-white">
          <h2 className="font-semibold">
            {novos.length === 1 ? "1 cliente marcou pelo site" : `${novos.length} clientes marcaram pelo site`}
          </h2>
          <ul className="no-roxo divide-y divide-white/20">
            {novos.map((a) => (
              <li key={a.id}>
                <button
                  type="button"
                  className="flex min-h-12 w-full items-center gap-3 py-2 text-left"
                  onClick={() => {
                    setEscolhido(a.data);
                    abrir({ tipo: "atendimento", id: a.id });
                  }}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{a.cliente}</span>
                    <span className="block text-sm text-roxo-claro">
                      {maiuscula(dataRelativa(a.data, agora.data))}, às {formatarHora(a.inicio)}
                    </span>
                  </span>
                  <span className="text-sm font-semibold underline decoration-dourado underline-offset-4">Abrir</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-titulo text-2xl sm:text-3xl">{maiuscula(dataLonga(dia))}</h2>
        <div className="hidden gap-3 md:flex">{acoes}</div>
      </div>

      <NavegacaoDias
        dia={dia}
        hoje={agora.data}
        referencia={referencia}
        agendamentos={agenda.agendamentos}
        onChange={(d) => {
          setEscolhido(d);
          setRecado("");
        }}
      />

      <p role="status" className={recado ? "mt-4 flex items-center gap-2 rounded-lg bg-lilas p-3 font-medium" : "sr-only"}>
        {recado && <Icone nome="certo" className="size-5 text-roxo" />}
        {recado}
      </p>

      <div className="mt-5 md:hidden">
        <AgendaLista
          agendamentos={doDia}
          bloqueios={bloqueiosDoDia}
          onAtendimento={(id) => abrir({ tipo: "atendimento", id })}
          onBloqueio={(id) => abrir({ tipo: "bloqueio", id })}
        />
      </div>
      <div className="mt-5 hidden md:block">
        <AgendaColunas
          agendamentos={doDia}
          bloqueios={bloqueiosDoDia}
          minutoAtual={dia === agora.data ? agora.minutos : null}
          onAtendimento={(id) => abrir({ tipo: "atendimento", id })}
          onBloqueio={(id) => abrir({ tipo: "bloqueio", id })}
        />
      </div>

      <button type="button" className="elo toque mt-8" onClick={() => abrir({ tipo: "restaurar" })}>
        Restaurar demonstração
      </button>

      <div className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-[1fr_auto] gap-3 border-t border-linha bg-papel px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">
        {acoes}
      </div>

      {atendimento && (
        <DetalheAgendamento
          key={atendimento.id}
          agendamento={atendimento}
          agenda={agenda}
          agora={agora}
          onFechar={fechar}
          onConcluido={concluir}
        />
      )}
      {bloqueio && <DetalheBloqueio bloqueio={bloqueio} onFechar={fechar} onConcluido={concluir} />}
      {aberto?.tipo === "novo" && (
        <FormNovo agenda={agenda} agora={agora} diaInicial={dia} onFechar={fechar} onConcluido={concluir} />
      )}
      {aberto?.tipo === "bloquear" && (
        <FormBloqueio agora={agora} diaInicial={dia} onFechar={fechar} onConcluido={concluir} />
      )}
      {aberto?.tipo === "restaurar" && (
        <Folha titulo="Restaurar demonstração?" onFechar={fechar}>
          <p>Os agendamentos e bloqueios que você criou neste aparelho serão apagados, e a agenda de exemplo volta ao início.</p>
          <div className="mt-6 grid gap-3">
            <button
              type="button"
              className="botao botao-roxo"
              onClick={async () => {
                await restaurarDemonstracao();
                concluir("Demonstração restaurada.", referencia);
              }}
            >
              Restaurar
            </button>
            <button type="button" className="botao botao-linha" onClick={fechar}>Manter como está</button>
          </div>
        </Folha>
      )}
    </main>
  );
}
