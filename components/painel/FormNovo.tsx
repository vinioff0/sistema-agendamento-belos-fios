"use client";

import { useState } from "react";
import { Aviso } from "@/components/Aviso";
import { CampoTelefone } from "@/components/CampoTelefone";
import { EscolhaHorario } from "@/components/EscolhaHorario";
import { Folha } from "@/components/Folha";
import { SeletorServicos } from "@/components/SeletorServicos";
import { criarAgendamento } from "@/lib/agenda";
import { celularValido, formatarPreco } from "@/lib/formato";
import { diasDaJanela, profissionaisPara, somar } from "@/lib/regras";
import { formatarDuracao, formatarHora } from "@/lib/tempo";
import type { Agenda, Agora } from "@/lib/tipos";

interface Props {
  agenda: Agenda;
  agora: Agora;
  diaInicial: string;
  onFechar: () => void;
  onConcluido: (recado: string, irPara?: string) => void;
}

/** Para quem ligou ou chamou no WhatsApp. */
export function FormNovo({ agenda, agora, diaInicial, onFechar, onConcluido }: Props) {
  const [cliente, setCliente] = useState("");
  const [telefone, setTelefone] = useState("");
  const [servicoIds, setServicoIds] = useState<string[]>([]);
  const [escolhida, setEscolhida] = useState<string | null>(null);
  const [data, setData] = useState<string | null>(
    diasDaJanela(agora.data).includes(diaInicial) ? diaInicial : null,
  );
  const [inicio, setInicio] = useState<number | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  const elegiveis = profissionaisPara(servicoIds);
  const profissional = elegiveis.find((p) => p.id === escolhida) ?? elegiveis[0];
  const { duracao, valor } = somar(servicoIds);

  async function salvar(e: React.FormEvent) {
    e.preventDefault();
    if (cliente.trim().length < 2) return setErro("Escreva o nome da cliente.");
    if (telefone && !celularValido(telefone)) return setErro("Confira o WhatsApp ou deixe em branco.");
    if (!profissional) return setErro("Escolha serviços que a mesma profissional faça.");
    if (!data || inicio === null) return setErro("Escolha um horário livre.");
    const r = await criarAgendamento({
      cliente: cliente.trim(),
      telefone,
      servicoIds,
      profissionalId: profissional.id,
      data,
      inicio,
      origem: "manual",
    });
    if (r.ok) onConcluido(`${cliente.trim()} marcada às ${formatarHora(inicio)}, com ${profissional.nome}.`, data);
    else {
      setErro(r.mensagem);
      setInicio(null);
    }
  }

  return (
    <Folha titulo="Novo agendamento" onFechar={onFechar}>
      <form onSubmit={salvar} noValidate className="space-y-6" onChange={() => setErro(null)}>
        <label className="block">
          <span className="mb-1.5 block font-medium">Nome da cliente</span>
          <input className="campo" autoComplete="off" maxLength={80} value={cliente} onChange={(e) => setCliente(e.target.value)} />
        </label>
        <label className="block">
          <span className="mb-1.5 block font-medium">WhatsApp <span className="font-normal text-suave">(opcional)</span></span>
          <CampoTelefone value={telefone} onChange={setTelefone} />
        </label>
        <SeletorServicos valor={servicoIds} onChange={setServicoIds} />
        {servicoIds.length > 0 && !profissional && (
          <Aviso tom="erro">Nenhuma profissional faz todos esses serviços juntos. Marque separadamente.</Aviso>
        )}
        {profissional && (
          <>
            <label className="block">
              <span className="mb-1.5 block font-medium">Profissional</span>
              <select className="campo" value={profissional.id} onChange={(e) => { setEscolhida(e.target.value); setInicio(null); }}>
                {elegiveis.map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}
              </select>
            </label>
            <EscolhaHorario
              agenda={agenda}
              agora={agora}
              profissionalIds={[profissional.id]}
              duracao={duracao}
              data={data}
              inicio={inicio}
              onChange={(d, h) => { setData(d); setInicio(h); setErro(null); }}
            />
            <p className="text-suave">Total: {formatarDuracao(duracao)}, {formatarPreco(valor)} (valor ilustrativo)</p>
          </>
        )}
        {erro && <Aviso tom="erro">{erro}</Aviso>}
        <button type="submit" className="botao botao-roxo w-full">Salvar agendamento</button>
      </form>
    </Folha>
  );
}
