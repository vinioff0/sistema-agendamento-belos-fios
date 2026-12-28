export function Rodape({ children }: { children?: React.ReactNode }) {
  return (
    <footer className="mx-auto max-w-5xl px-5 py-8 text-sm text-suave">
      {children}
      <p>Prévia criada pela FLUXEN. Dados de agenda e valores ilustrativos.</p>
    </footer>
  );
}
