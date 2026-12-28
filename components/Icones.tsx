const desenhos = {
  seta: <path d="m9 5 7 7-7 7" />,
  voltar: <path d="m15 5-7 7 7 7" />,
  fechar: <path d="M6 6l12 12M18 6 6 18" />,
  certo: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  mais: <path d="M12 5v14M5 12h14" />,
  estrela: <path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z" fill="currentColor" />,
  calendario: <path d="M4 6.5h16v13H4zM4 10.5h16M8 4v4M16 4v4" />,
  bloqueio: <><circle cx="12" cy="12" r="8" /><path d="m6.5 6.5 11 11" /></>,
  relogio: <><circle cx="12" cy="12" r="8" /><path d="M12 7.5V12l3 2" /></>,
  aviso: <><circle cx="12" cy="12" r="8" /><path d="M12 8v5M12 15.8v.2" /></>,
} as const;

export type NomeIcone = keyof typeof desenhos;

export function Icone({ nome, className = "size-5" }: { nome: NomeIcone; className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 ${className}`}>
      {desenhos[nome]}
    </svg>
  );
}
