"use client";

import { useState } from "react";
import { Icone } from "@/components/Icones";
import { profissionais } from "@/data/salao";
import { buscarProfissional, buscarServicos } from "@/lib/regras";
import { formatarHora } from "@/lib/tempo";
import type { Agendamento, Bloqueio } from "@/lib/tipos";
import { corStatus, SeloNovo, Situacao } from "./Situacao";

export interface PropsAgenda {
  agendamentos: Agendamento[];
  bloqueios: Bloqueio[];
  onAtendimento: (id: string) => void;
  onBloqueio: (id: string) => void;
}

/** Agenda no celular: lista por horário, com filtro por profissional. */
export function AgendaLista({ agendamentos, bloqueios, onAtendimento, onBloqueio }: PropsAgenda) {
  const [filtro, setFiltro] = useState<string | null>(null);
  const itens = [
    ...agendamentos.map((a) => ({ id: a.id, inicio: a.inicio, profissionalId: a.profissionalId, a, b: null })),
    ...bloqueios.map((b) => ({ id: b.id, inicio: b.inicio, profissionalId: b.profissionalId, a: null, b })),
  ]
    .filter((i) => !filtro || i.profissionalId === filtro)
    .sort((x, y) => x.inicio - y.inicio);

  return (
    <>
      <div role="group" aria-label="Filtrar por profissional" className="-mx-5 flex gap-2 overflow-x-auto px-5 py-1 [scrollbar-width:none]">
        {[{ id: null, nome: "Todas" }, ...profissionais].map((p) => (
          <button
            key={p.nome}
            type="button"
            aria-pressed={filtro === p.id}
            onClick={() => setFiltro(p.id)}
            className="min-h-11 shrink-0 rounded-full border border-contorno px-4 font-medium transition-colors aria-pressed:border-roxo aria-pressed:bg-roxo aria-pressed:text-white"
          >
            {p.nome}
          </button>
        ))}
      </div>

      {itens.length === 0 && <p className="py-10 text-center text-suave">Nenhum atendimento nesse dia.</p>}
      <ul className="mt-3 space-y-2">
        {itens.map(({ id, inicio, a, b, profissionalId }) => {
          const nome = buscarProfissional(profissionalId)?.nome;
          return (
            <li key={id} className="grid grid-cols-[3.25rem_1fr] gap-2">
              <span className="pt-3 font-semibold tabular-nums">{formatarHora(inicio)}</span>
              {a ? (
                <button type="button" onClick={() => onAtendimento(a.id)} className={`min-w-0 rounded-xl border px-4 py-3 text-left ${corStatus[a.status]}`}>
                  <span className="flex items-center gap-2">
                    <span className="truncate text-lg font-semibold">{a.cliente}</span>
                    {a.novo && <SeloNovo />}
                  </span>
                  <span className="block">{buscarServicos(a.servicoIds).map((s) => s.nome).join(" + ")}</span>
                  <span className="mt-1 flex justify-between gap-2 text-sm">
                    <span>{nome}, até {formatarHora(a.inicio + a.duracao)}</span>
                    <Situacao agendamento={a} />
                  </span>
                </button>
              ) : b && (
                <button type="button" onClick={() => onBloqueio(b.id)} className="hachura flex min-h-12 items-center gap-2 rounded-xl px-4 py-2 text-left text-suave">
                  <Icone nome="bloqueio" className="size-4" /> {nome}: {b.motivo}, até {formatarHora(b.fim)}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}
