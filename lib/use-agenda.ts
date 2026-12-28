"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { acompanharAgenda, carregarAgenda } from "./agenda";
import { agoraNoSalao } from "./tempo";
import type { Agenda, Agora } from "./tipos";

/** A agenda, sempre atualizada. `null` enquanto carrega. */
export function useAgenda(): Agenda | null {
  const [agenda, setAgenda] = useState<Agenda | null>(null);
  useEffect(() => {
    let ativo = true;
    const ler = () =>
      carregarAgenda().then((a) => {
        if (ativo) setAgenda(a);
      });
    ler();
    const parar = acompanharAgenda(ler);
    return () => {
      ativo = false;
      parar();
    };
  }, []);
  return agenda;
}

function acompanharRelogio(aoMudar: () => void) {
  const t = setInterval(aoMudar, 15_000);
  document.addEventListener("visibilitychange", aoMudar);
  return () => {
    clearInterval(t);
    document.removeEventListener("visibilitychange", aoMudar);
  };
}

function lerRelogio(): string {
  const { data, minutos } = agoraNoSalao();
  return `${data}|${minutos}`;
}

/** Data e hora no salão. `null` no servidor. */
export function useAgora(): Agora | null {
  const texto = useSyncExternalStore(acompanharRelogio, lerRelogio, () => null);
  return useMemo(() => {
    if (!texto) return null;
    const [data, minutos] = texto.split("|");
    return { data, minutos: Number(minutos) };
  }, [texto]);
}
