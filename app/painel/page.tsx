import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Marca } from "@/components/Marca";
import { Painel } from "@/components/painel/Painel";
import { Rodape } from "@/components/Rodape";

export const metadata: Metadata = { title: "Painel" };

export default function PaginaPainel() {
  return (
    <>
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 pt-3">
        <Marca />
        <p className="rounded-full bg-lilas px-3 py-1 text-sm text-suave">Painel de demonstração</p>
      </header>
      <Suspense fallback={<p className="mx-auto min-h-dvh max-w-6xl px-5 py-10 text-suave">Abrindo a agenda…</p>}>
        <Painel />
      </Suspense>
      <div className="pb-24 md:pb-0">
        <Rodape>
          <Link href="/" className="elo toque mb-2">Ver a página que a cliente vê</Link>
        </Rodape>
      </div>
    </>
  );
}
