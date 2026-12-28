"use client";

import { useMemo } from "react";
import { diasDaJanela, horariosLivres, proximoDiaComVaga } from "@/lib/regras";
import { dataLonga, formatarHora, maiuscula, salaoAbre } from "@/lib/tempo";
import type { Agenda, Agora } from "@/lib/tipos";
import { Aviso } from "./Aviso";
import { SeletorDia } from "./SeletorDia";

const turnos = [
  { nome: "Manhã", de: 0, ate: 12 * 60 },
  { nome: "Tarde", de: 12 * 60, ate: 18 * 60 },
  { nome: "Noite", de: 18 * 60, ate: 24 * 60 },
];

interface Props {
  agenda: Agenda;
  agora: Agora;
  profissionalIds: string[];
  duracao: number;
  data: string | null;
  inicio: number | null;
  onChange: (data: string, inicio: number | null) => void;
  /** ao remarcar, o próprio atendimento não conta como ocupado */
  ignorarId?: string;
}

/** Dia e horário. Sem dia escolhido, abre no primeiro com vaga. */
export function EscolhaHorario({ agenda, agora, profissionalIds, duracao, data, inicio, onChange, ignorarId }: Props) {
  const chaveProfissionais = profissionalIds.join(",");
  const livresPorDia = useMemo(() => {
    const ids = chaveProfissionais.split(",");
    return new Map(
      diasDaJanela(agora.data).map((d) => [d, horariosLivres(agenda, ids, duracao, d, agora, ignorarId)]),
    );
  }, [agenda, agora, chaveProfissionais, duracao, ignorarId]);

  const lotados = useMemo(
    () => new Set([...livresPorDia].filter(([d, l]) => salaoAbre(d) && l.length === 0).map(([d]) => d)),
    [livresPorDia],
  );

  const dia = data ?? proximoDiaComVaga(agenda, profissionalIds, duracao, agora.data, agora, ignorarId);
  const livres = (dia && livresPorDia.get(dia)) || [];
  const perdeuHorario = inicio !== null && !livres.some((h) => h.inicio === inicio);
  const proximo = dia && livres.length === 0
    ? proximoDiaComVaga(agenda, profissionalIds, duracao, dia, agora, ignorarId)
    : null;

  return (
    <div>
      {perdeuHorario && (
        <div className="mb-5">
          <Aviso tom="erro">O horário das {formatarHora(inicio)} não está mais livre. Escolha outro, por favor.</Aviso>
        </div>
      )}

      <SeletorDia hoje={agora.data} valor={dia} lotados={lotados} onChange={(d) => onChange(d, null)} />

      {dia && (
        <div className="mt-6" aria-live="polite">
          <h3 className="font-semibold">{maiuscula(dataLonga(dia))}</h3>
          {livres.length === 0 && (
            <div className="mt-3">
              <Aviso>
                <p>Não há mais vagas nesse dia.</p>
                {proximo ? (
                  <button type="button" className="elo toque text-left" onClick={() => onChange(proximo, null)}>
                    Ver {dataLonga(proximo)}
                  </button>
                ) : (
                  <p>Também não encontramos vaga nos dias seguintes. Tente um dia anterior ou outra profissional.</p>
                )}
              </Aviso>
            </div>
          )}
        </div>
      )}
      {!dia && (
        <div className="mt-6">
          <Aviso>Não há vagas nos próximos 30 dias para essa escolha. Tente outra profissional ou menos serviços.</Aviso>
        </div>
      )}

      {dia && turnos.map((t) => {
        const doTurno = livres.filter((h) => h.inicio >= t.de && h.inicio < t.ate);
        if (doTurno.length === 0) return null;
        return (
          <div key={t.nome} role="group" aria-label={`Horários: ${t.nome.toLowerCase()}`} className="mt-4">
            <p aria-hidden="true" className="text-sm text-suave">{t.nome}</p>
            <div className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-6">
              {doTurno.map((h) => (
                <button
                  key={h.inicio}
                  type="button"
                  aria-pressed={h.inicio === inicio}
                  onClick={() => onChange(dia, h.inicio)}
                  className="min-h-11 rounded-lg border border-contorno bg-white font-medium tabular-nums transition-colors hover:bg-lilas aria-pressed:border-roxo aria-pressed:bg-roxo aria-pressed:text-white"
                >
                  {formatarHora(h.inicio)}
                </button>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
