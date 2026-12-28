import { categorias, servicos } from "@/data/salao";
import { formatarPreco } from "@/lib/formato";
import { formatarDuracao } from "@/lib/tempo";

export function SeletorServicos({ valor, onChange }: { valor: string[]; onChange: (ids: string[]) => void }) {
  const alternar = (id: string) =>
    onChange(valor.includes(id) ? valor.filter((x) => x !== id) : [...valor, id]);

  return (
    <div className="space-y-6">
      {categorias.map((categoria) => (
        <fieldset key={categoria}>
          <legend className="font-titulo text-xl text-roxo">{categoria}</legend>
          <div className="mt-1 divide-y divide-linha border-y border-linha">
            {servicos.filter((s) => s.categoria === categoria).map((s) => (
              <label key={s.id} className="-mx-2 flex min-h-14 items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-lilas has-checked:bg-lilas">
                <input type="checkbox" checked={valor.includes(s.id)} onChange={() => alternar(s.id)} className="size-5 shrink-0" />
                <span className="flex-1 font-medium">
                  {s.nome}
                  <span className="block text-sm font-normal text-suave">{formatarDuracao(s.duracao)}</span>
                </span>
                <span className="tabular-nums">{formatarPreco(s.preco)}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <p className="text-sm text-suave">Valores ilustrativos</p>
    </div>
  );
}
