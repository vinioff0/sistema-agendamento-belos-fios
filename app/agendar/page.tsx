import type { Metadata } from "next";
import { Suspense } from "react";
import { FluxoAgendamento } from "@/components/agendar/FluxoAgendamento";
import { Marca } from "@/components/Marca";
import { Rodape } from "@/components/Rodape";

export const metadata: Metadata = { title: "Agendar horário" };

export default function PaginaAgendar() {
  return (
    <>
      <header className="mx-auto flex max-w-2xl items-center px-5 pt-3"><Marca /></header>
      <Suspense fallback={<p className="mx-auto min-h-dvh max-w-2xl px-5 py-10 text-suave">Abrindo a agenda…</p>}>
        <FluxoAgendamento />
      </Suspense>
      <Rodape />
    </>
  );
}
