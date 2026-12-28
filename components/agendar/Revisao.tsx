import { formatarPreco } from "@/lib/formato";
import { buscarServicos } from "@/lib/regras";
import { dataLonga, formatarDuracao, formatarHora, maiuscula } from "@/lib/tempo";
import type { Dados } from "./EtapaDados";

interface Props {
  servicoIds: string[];
  profissional: string;
  semPreferencia: boolean;
  data: string;
  inicio: number;
  duracao: number;
  valor: number;
  dados: Dados;
  onAlterar: (etapa: number) => void;
}

export function Revisao(p: Props) {
  const linhas = [
    {
      nome: "Serviço",
      etapa: 0,
      conteudo: (
        <>
          {buscarServicos(p.servicoIds).map((s) => <span key={s.id} className="block">{s.nome}</span>)}
          <span className="block text-base text-suave">{formatarDuracao(p.duracao)}, {formatarPreco(p.valor)} (valor ilustrativo)</span>
        </>
      ),
    },
    {
      nome: "Profissional",
      etapa: 1,
      conteudo: (
        <>
          {p.profissional}
          {p.semPreferencia && <span className="block text-base text-suave">Está livre nesse horário</span>}
        </>
      ),
    },
    {
      nome: "Dia e horário",
      etapa: 2,
      conteudo: (
        <>
          {maiuscula(dataLonga(p.data))}
          <span className="block">{formatarHora(p.inicio)} às {formatarHora(p.inicio + p.duracao)}</span>
        </>
      ),
    },
    {
      nome: "Seus dados",
      etapa: 3,
      conteudo: (
        <>
          <span className="block break-words">{p.dados.nome}</span>
          <span className="block">{p.dados.telefone}</span>
          {p.dados.observacao.trim() && <span className="block break-words text-base text-suave">{p.dados.observacao}</span>}
        </>
      ),
    },
  ];
  return (
    <dl className="divide-y divide-linha border-y border-linha">
      {linhas.map((l) => (
        <div key={l.nome} className="grid grid-cols-[1fr_auto] items-start gap-x-3 py-4">
          <dt className="text-sm text-suave">{l.nome}</dt>
          <dd className="col-start-1 min-w-0 text-lg font-medium">{l.conteudo}</dd>
          <dd className="col-start-2 row-span-2 row-start-1">
            <button type="button" onClick={() => p.onAlterar(l.etapa)} className="elo toque" aria-label={`Alterar ${l.nome.toLowerCase()}`}>Alterar</button>
          </dd>
        </div>
      ))}
    </dl>
  );
}
