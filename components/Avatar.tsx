export function Avatar({ iniciais, className = "size-11 text-base" }: { iniciais: string; className?: string }) {
  return (
    <span aria-hidden="true" className={`inline-flex shrink-0 items-center justify-center rounded-full bg-roxo-claro font-semibold text-roxo ${className}`}>
      {iniciais}
    </span>
  );
}
