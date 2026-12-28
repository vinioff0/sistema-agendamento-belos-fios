import { CampoTelefone } from "@/components/CampoTelefone";

export interface Dados {
  nome: string;
  telefone: string;
  observacao: string;
}
export type ErrosDados = Partial<Record<"nome" | "telefone", string>>;

interface Props {
  valor: Dados;
  erros: ErrosDados;
  onChange: (d: Dados) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function EtapaDados({ valor, erros, onChange, onSubmit }: Props) {
  return (
    <form id="dados-cliente" onSubmit={onSubmit} noValidate className="space-y-5">
      <div>
        <label htmlFor="nome" className="mb-1.5 block font-medium">Nome</label>
        <input
          id="nome"
          className="campo"
          autoComplete="name"
          maxLength={80}
          required
          value={valor.nome}
          onChange={(e) => onChange({ ...valor, nome: e.target.value })}
          aria-invalid={!!erros.nome}
          aria-describedby={erros.nome ? "erro-nome" : undefined}
        />
        {erros.nome && <p id="erro-nome" className="mt-1.5 text-erro">{erros.nome}</p>}
      </div>
      <div>
        <label htmlFor="telefone" className="mb-1.5 block font-medium">WhatsApp</label>
        <CampoTelefone
          id="telefone"
          required
          value={valor.telefone}
          onChange={(telefone) => onChange({ ...valor, telefone })}
          aria-invalid={!!erros.telefone}
          aria-describedby={erros.telefone ? "erro-telefone" : undefined}
        />
        {erros.telefone && <p id="erro-telefone" className="mt-1.5 text-erro">{erros.telefone}</p>}
      </div>
      <div>
        <label htmlFor="observacao" className="mb-1.5 block font-medium">
          Observação <span className="font-normal text-suave">(opcional)</span>
        </label>
        <textarea
          id="observacao"
          className="campo min-h-24"
          rows={3}
          maxLength={300}
          value={valor.observacao}
          onChange={(e) => onChange({ ...valor, observacao: e.target.value })}
        />
      </div>
      <p className="text-sm text-suave">Esta é uma demonstração: o que você escrever fica só neste aparelho e nada é enviado.</p>
    </form>
  );
}
