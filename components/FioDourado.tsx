/** O fio ondulado da marca. Usado só na abertura e na confirmação. */
export function FioDourado({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 1200 120" preserveAspectRatio="none" className={`animate-fio pointer-events-none block w-full ${className}`}>
      <path
        d="M0 78C130 4 230 14 350 62s230 62 370 6 250-62 480 12"
        fill="none"
        stroke="var(--color-dourado)"
        strokeWidth="1.75"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
