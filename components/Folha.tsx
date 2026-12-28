"use client";

import { useId, useLayoutEffect, useRef } from "react";
import { Icone } from "./Icones";

/** Painel sobreposto: sobe do rodapé no celular, centralizado no desktop. */
export function Folha({ titulo, onFechar, children }: { titulo: string; onFechar: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();

  useLayoutEffect(() => {
    const d = ref.current;
    d?.showModal();
    return () => d?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      onClose={() => { if (!ref.current?.open) onFechar(); }}
      onClick={(e) => { if (e.target === e.currentTarget) onFechar(); }}
      className="open:animate-folha m-0 mt-auto max-h-[92dvh] w-full max-w-none overflow-y-auto overscroll-contain rounded-t-2xl bg-papel text-tinta backdrop:bg-tinta/55 sm:m-auto sm:max-h-[86dvh] sm:max-w-lg sm:rounded-2xl"
    >
      <div className="px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <div className="sticky top-0 z-10 -mx-5 flex items-center justify-between gap-4 bg-papel py-3 pr-3 pl-5">
          <h2 id={id} className="font-titulo text-2xl">{titulo}</h2>
          <button type="button" onClick={onFechar} aria-label="Fechar" className="flex size-11 items-center justify-center rounded-lg text-roxo hover:bg-lilas">
            <Icone nome="fechar" className="size-6" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
