"use client";

import { diasDaJanela } from "@/lib/regras";
import { dataLonga, diaDaSemana, diaDoMes, maiuscula, mesCurto, salaoAbre } from "@/lib/tempo";

const semana = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];

interface Props {
  hoje: string;
  valor: string | null;
  onChange: (data: string) => void;
  /** dias abertos, mas sem vaga */
  lotados?: Set<string>;
}

/** Próximos 30 dias, em semanas. Domingo e segunda ficam desativados. */
export function SeletorDia({ hoje, valor, onChange, lotados }: Props) {
  const dias = diasDaJanela(hoje);
  return (
    <div role="group" aria-label="Escolha o dia">
      <div aria-hidden="true" className="grid grid-cols-7 text-center text-sm text-suave">
        {semana.map((s) => <span key={s} className="pb-1">{s}</span>)}
      </div>
      <div className="grid grid-cols-7 gap-y-1">
        {dias.map((d, i) => {
          const aberto = salaoAbre(d);
          const lotado = lotados?.has(d) ?? false;
          const marcado = d === valor;
          return (
            <button
              key={d}
              type="button"
              disabled={!aberto}
              aria-pressed={marcado}
              aria-label={`${maiuscula(dataLonga(d))}${d === hoje ? ", hoje" : ""}${!aberto ? ", fechado" : lotado ? ", sem vagas" : ""}`}
              onClick={() => onChange(d)}
              style={i === 0 ? { gridColumnStart: diaDaSemana(d) + 1 } : undefined}
              className={`relative mx-auto flex h-13 w-full max-w-13 flex-col items-center justify-center rounded-lg text-lg leading-none tabular-nums transition-colors disabled:cursor-not-allowed disabled:text-contorno disabled:line-through disabled:decoration-1 ${
                marcado
                  ? "bg-roxo font-semibold text-white"
                  : lotado
                    ? "text-suave hover:bg-lilas"
                    : aberto
                      ? "font-medium hover:bg-lilas"
                      : ""
              }`}
            >
              {diaDoMes(d)}
              <span className="absolute inset-x-0 bottom-1 text-xs font-normal leading-none">
                {d === hoje ? "hoje" : aberto && lotado ? "cheio" : i === 0 || diaDoMes(d) === 1 ? mesCurto(d) : ""}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
