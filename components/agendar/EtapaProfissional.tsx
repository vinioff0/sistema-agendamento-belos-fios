import { Avatar } from "@/components/Avatar";
import type { Profissional } from "@/data/salao";

interface Props {
  elegiveis: Profissional[];
  valor: string | null;
  onChange: (id: string) => void;
}

export function EtapaProfissional({ elegiveis, valor, onChange }: Props) {
  const opcoes = [
    { id: "sem", nome: "Sem preferência", detalhe: "Mostramos todos os horários livres", iniciais: null },
    ...elegiveis.map((p) => ({ id: p.id, nome: p.nome, detalhe: null, iniciais: p.iniciais })),
  ];
  return (
    <fieldset>
      <legend className="sr-only">Escolha a profissional</legend>
      <div className="space-y-3">
        {opcoes.map((o) => (
          <label key={o.id} className="flex min-h-18 items-center gap-4 rounded-xl border border-contorno bg-white px-4 py-3 transition-colors hover:bg-lilas has-checked:border-roxo has-checked:bg-lilas has-checked:outline has-checked:outline-roxo has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-roxo">
            <input type="radio" name="profissional" checked={valor === o.id} onChange={() => onChange(o.id)} className="size-5 shrink-0" />
            <span className="flex-1 text-lg font-medium">
              {o.nome}
              {o.detalhe && <span className="block text-sm font-normal text-suave">{o.detalhe}</span>}
            </span>
            {o.iniciais && <Avatar iniciais={o.iniciais} />}
          </label>
        ))}
      </div>
      <p className="mt-4 text-sm text-suave">Aparece aqui quem faz todos os serviços que você escolheu.</p>
    </fieldset>
  );
}
