import { Folha } from "@/components/Folha";
import { removerBloqueio } from "@/lib/agenda";
import { buscarProfissional } from "@/lib/regras";
import { dataLonga, formatarHora, maiuscula } from "@/lib/tempo";
import type { Bloqueio } from "@/lib/tipos";

export function DetalheBloqueio({ bloqueio: b, onFechar, onConcluido }: { bloqueio: Bloqueio; onFechar: () => void; onConcluido: (recado: string) => void }) {
  const nome = buscarProfissional(b.profissionalId)?.nome;
  return (
    <Folha titulo={`${b.motivo} de ${nome}`} onFechar={onFechar}>
      <p className="text-lg">{maiuscula(dataLonga(b.data))}, {formatarHora(b.inicio)} às {formatarHora(b.fim)}</p>
      <p className="mt-1 text-suave">Ninguém consegue marcar com {nome} nesse período.</p>
      <button
        type="button"
        className="botao botao-roxo mt-6 w-full"
        onClick={async () => { await removerBloqueio(b.id); onConcluido(`Horário de ${nome} liberado.`); }}
      >
        Liberar horário
      </button>
    </Folha>
  );
}
