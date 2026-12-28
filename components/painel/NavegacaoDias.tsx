import { Icone } from "@/components/Icones";
import { dataLonga, diaDaSemana, diaDoMes, maiuscula, salaoAbre, semanaCurta, somarDias } from "@/lib/tempo";
import type { Agendamento } from "@/lib/tipos";

interface Props {
  dia: string;
  hoje: string;
  referencia: string;
  agendamentos: Agendamento[];
  onChange: (dia: string) => void;
}

/** Uma semana de atendimento por vez, com a quantidade marcada em cada dia. */
export function NavegacaoDias({ dia, hoje, referencia, agendamentos, onChange }: Props) {
  const domingo = somarDias(dia, -diaDaSemana(dia));
  const dias = Array.from({ length: 7 }, (_, i) => somarDias(domingo, i)).filter(salaoAbre);
  const total = (d: string) => agendamentos.filter((a) => a.data === d && a.status !== "cancelado").length;
  const seta = "flex w-11 shrink-0 items-center justify-center rounded-lg text-roxo hover:bg-lilas";

  return (
    <nav aria-label="Dias da agenda" className="mt-3">
      <div className="-mx-5 flex items-stretch sm:mx-0 sm:max-w-xl">
        <button type="button" className={seta} aria-label="Semana anterior" onClick={() => onChange(somarDias(dia, -7))}><Icone nome="voltar" /></button>
        <div className="grid flex-1 grid-cols-5 sm:gap-1">
          {dias.map((d) => {
            const n = total(d);
            return (
              <button
                key={d}
                type="button"
                aria-pressed={d === dia}
                aria-label={`${maiuscula(dataLonga(d))}, ${n === 1 ? "1 atendimento" : `${n} atendimentos`}`}
                onClick={() => onChange(d)}
                className="flex min-h-18 flex-col items-center justify-center rounded-lg leading-tight transition-colors hover:bg-lilas aria-pressed:bg-roxo aria-pressed:text-white"
              >
                <span className="text-sm">{d === hoje ? "hoje" : semanaCurta(d)}</span>
                <span className="text-xl font-semibold tabular-nums">{diaDoMes(d)}</span>
                <span className="text-xs whitespace-nowrap">{n === 0 ? "livre" : `${n} ${n > 1 ? "clientes" : "cliente"}`}</span>
              </button>
            );
          })}
        </div>
        <button type="button" className={seta} aria-label="Próxima semana" onClick={() => onChange(somarDias(dia, 7))}><Icone nome="seta" /></button>
      </div>
      {dia !== referencia && (
        <button type="button" className="elo toque mt-1" onClick={() => onChange(referencia)}>
          {referencia === hoje ? "Voltar para hoje" : "Voltar para o próximo dia de atendimento"}
        </button>
      )}
    </nav>
  );
}
