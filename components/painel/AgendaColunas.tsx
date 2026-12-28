import { Avatar } from "@/components/Avatar";
import { profissionais, salao } from "@/data/salao";
import { buscarServicos } from "@/lib/regras";
import { formatarHora } from "@/lib/tempo";
import type { PropsAgenda } from "./AgendaLista";
import { corStatus, nomeStatus, SeloNovo } from "./Situacao";

const PX_POR_MINUTO = 1.35;
const altura = (salao.fecha - salao.abre) * PX_POR_MINUTO;
const topo = (minuto: number) => (minuto - salao.abre) * PX_POR_MINUTO;
const horas = Array.from({ length: (salao.fecha - salao.abre) / 60 + 1 }, (_, i) => salao.abre + i * 60);

/** Agenda no desktop: uma coluna por profissional. */
export function AgendaColunas({ agendamentos, bloqueios, minutoAtual, onAtendimento, onBloqueio }: PropsAgenda & { minutoAtual: number | null }) {
  const ativos = agendamentos.filter((a) => a.status !== "cancelado");
  const cancelados = agendamentos.filter((a) => a.status === "cancelado");
  const mostraAgora = minutoAtual !== null && minutoAtual >= salao.abre && minutoAtual <= salao.fecha;

  return (
    <>
      <div className="grid grid-cols-[3.5rem_repeat(4,minmax(0,1fr))]">
        <span />
        {profissionais.map((p) => (
          <h3 key={p.id} className="flex items-center gap-3 border-l border-linha px-3 pb-3 font-semibold">
            <Avatar iniciais={p.iniciais} className="size-9 text-sm" /> {p.nome}
          </h3>
        ))}
      </div>
      <div className="relative grid grid-cols-[3.5rem_repeat(4,minmax(0,1fr))]" style={{ height: altura + 12 }}>
        <div aria-hidden="true" className="relative">
          {horas.map((h) => (
            <span key={h} className="absolute right-3 -translate-y-1/2 text-sm tabular-nums text-suave" style={{ top: topo(h) }}>{formatarHora(h)}</span>
          ))}
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 left-14">
          {horas.map((h) => <span key={h} className="absolute inset-x-0 border-t border-linha" style={{ top: topo(h) }} />)}
          {mostraAgora && <span className="absolute inset-x-0 z-[2] border-t-2 border-roxo" style={{ top: topo(minutoAtual) }} />}
        </div>
        {profissionais.map((p) => (
          <ul key={p.id} aria-label={`Agenda de ${p.nome}`} className="relative border-l border-linha">
            {[
              ...bloqueios.filter((b) => b.profissionalId === p.id).map((b) => ({ inicio: b.inicio, b, a: null })),
              ...ativos.filter((a) => a.profissionalId === p.id).map((a) => ({ inicio: a.inicio, b: null, a })),
            ]
              .sort((x, y) => x.inicio - y.inicio)
              .map(({ a, b }) =>
                a ? (
                  <li key={a.id} className="absolute inset-x-1" style={{ top: topo(a.inicio) + 1, height: a.duracao * PX_POR_MINUTO - 2 }}>
                    <button
                      type="button"
                      onClick={() => onAtendimento(a.id)}
                      className={`flex size-full flex-col overflow-hidden rounded-lg border px-2.5 py-1.5 text-left text-sm leading-snug transition-[filter] hover:brightness-95 ${corStatus[a.status]}`}
                    >
                      <span className="flex w-full items-center gap-1.5">
                        <span className="truncate font-semibold">{a.cliente}</span>
                        {a.novo && <SeloNovo />}
                      </span>
                      <span className="w-full truncate">{formatarHora(a.inicio)} {buscarServicos(a.servicoIds).map((s) => s.nome).join(" + ")}</span>
                      <span className={a.duracao < 60 ? "sr-only" : "text-xs"}>{nomeStatus[a.status]}</span>
                    </button>
                  </li>
                ) : b && (
                  <li key={b.id} className="absolute inset-x-1" style={{ top: topo(b.inicio) + 1, height: (b.fim - b.inicio) * PX_POR_MINUTO - 2 }}>
                    <button type="button" onClick={() => onBloqueio(b.id)} className="hachura flex size-full items-start overflow-hidden rounded-lg px-2.5 py-1 text-left text-sm leading-tight text-suave">
                      {b.motivo}<span className="sr-only">, das {formatarHora(b.inicio)} às {formatarHora(b.fim)}</span>
                    </button>
                  </li>
                ),
              )}
          </ul>
        ))}
      </div>
      {cancelados.length > 0 && (
        <section className="mt-6" aria-label="Cancelados">
          <h3 className="font-semibold">Cancelados</h3>
          <ul className="mt-1">
            {cancelados.map((a) => (
              <li key={a.id}>
                <button type="button" className="toque text-suave line-through hover:text-tinta" onClick={() => onAtendimento(a.id)}>
                  {formatarHora(a.inicio)} {a.cliente}, {buscarServicos(a.servicoIds).map((s) => s.nome).join(" + ")}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
