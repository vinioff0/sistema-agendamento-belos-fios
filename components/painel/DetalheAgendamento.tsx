"use client";

import { useEffect, useState } from "react";
import { Aviso } from "@/components/Aviso";
import { EscolhaHorario } from "@/components/EscolhaHorario";
import { Folha } from "@/components/Folha";
import { marcarComoVisto, mudarStatus, remarcar } from "@/lib/agenda";
import { formatarPreco } from "@/lib/formato";
import { buscarProfissional, buscarServicos, profissionaisPara } from "@/lib/regras";
import { dataLonga, formatarDuracao, formatarHora, maiuscula } from "@/lib/tempo";
import type { Agenda, Agendamento, Agora } from "@/lib/tipos";
import { nomeStatus } from "./Situacao";

interface Props {
  agendamento: Agendamento;
  agenda: Agenda;
  agora: Agora;
  onFechar: () => void;
  onConcluido: (recado: string, irPara?: string) => void;
}

export function DetalheAgendamento({ agendamento: a, agenda, agora, onFechar, onConcluido }: Props) {
  const [modo, setModo] = useState<"ver" | "remarcar" | "cancelar">("ver");
  const [profissionalId, setProfissionalId] = useState(a.profissionalId);
  const [data, setData] = useState<string | null>(a.data >= agora.data ? a.data : null);
  const [inicio, setInicio] = useState<number | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    if (a.novo) marcarComoVisto(a.id);
  }, [a.id, a.novo]);

  const nome = buscarProfissional(a.profissionalId)?.nome;
  const quando = `${maiuscula(dataLonga(a.data))}, ${formatarHora(a.inicio)} às ${formatarHora(a.inicio + a.duracao)}`;
  const emAberto = a.status === "pendente" || a.status === "confirmado";

  if (modo === "remarcar") {
    const salvar = async () => {
      if (!data || inicio === null) return;
      const r = await remarcar(a.id, { profissionalId, data, inicio });
      if (r.ok) onConcluido(`${a.cliente} agora é às ${formatarHora(inicio)}, com ${buscarProfissional(profissionalId)?.nome}.`, data);
      else {
        setErro(r.mensagem);
        setInicio(null);
      }
    };
    return (
      <Folha titulo="Remarcar" onFechar={onFechar}>
        <p className="text-suave">{a.cliente}. Hoje está em: {quando}.</p>
        <label className="mt-4 mb-5 block">
          <span className="mb-1.5 block font-medium">Profissional</span>
          <select className="campo" value={profissionalId} onChange={(e) => { setProfissionalId(e.target.value); setInicio(null); }}>
            {profissionaisPara(a.servicoIds).map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}
          </select>
        </label>
        {erro && <div className="mb-5"><Aviso tom="erro">{erro}</Aviso></div>}
        <EscolhaHorario
          agenda={agenda}
          agora={agora}
          profissionalIds={[profissionalId]}
          duracao={a.duracao}
          data={data}
          inicio={inicio}
          ignorarId={a.id}
          onChange={(d, h) => { setData(d); setInicio(h); setErro(null); }}
        />
        <div className="mt-6 grid gap-3">
          <button type="button" className="botao botao-roxo" disabled={inicio === null} onClick={salvar}>
            {inicio === null ? "Escolha um horário" : `Remarcar para ${formatarHora(inicio)}`}
          </button>
          <button type="button" className="botao botao-linha" onClick={() => setModo("ver")}>Voltar</button>
        </div>
      </Folha>
    );
  }

  return (
    <Folha titulo={a.cliente} onFechar={onFechar}>
      <dl className="divide-y divide-linha border-y border-linha [&_dd]:text-lg [&_dd]:break-words [&_dt]:text-sm [&_dt]:text-suave [&>div]:py-3">
        <div><dt>Situação</dt><dd>{nomeStatus[a.status]}</dd></div>
        <div><dt>Dia e horário</dt><dd>{quando}</dd></div>
        <div>
          <dt>Serviço</dt>
          <dd>
            {buscarServicos(a.servicoIds).map((s) => s.nome).join(" + ")} com {nome}
            <span className="block text-base text-suave">{formatarDuracao(a.duracao)}, {formatarPreco(a.valor)} (valor ilustrativo)</span>
          </dd>
        </div>
        <div><dt>WhatsApp</dt><dd className="tabular-nums">{a.telefone || "Não informado"}</dd></div>
        {a.observacao && <div><dt>Observação</dt><dd>{a.observacao}</dd></div>}
      </dl>

      {modo === "cancelar" ? (
        <div className="mt-6 grid gap-3">
          <p className="font-medium">Cancelar este atendimento? O horário volta a ficar livre para outras clientes.</p>
          <button
            type="button"
            className="botao botao-erro"
            onClick={async () => {
              await mudarStatus(a.id, "cancelado");
              onConcluido(`Atendimento cancelado. O horário das ${formatarHora(a.inicio)} com ${nome} está livre.`);
            }}
          >
            Sim, cancelar atendimento
          </button>
          <button type="button" className="botao botao-linha" onClick={() => setModo("ver")}>Não, manter</button>
        </div>
      ) : emAberto && (
        <div className="mt-6 grid grid-cols-2 gap-3">
          {a.status === "pendente" && (
            <button type="button" className="botao botao-roxo col-span-2" onClick={async () => { await mudarStatus(a.id, "confirmado"); onConcluido(`${a.cliente}: atendimento confirmado.`); }}>
              Confirmar
            </button>
          )}
          <button
            type="button"
            className={`botao col-span-2 ${a.status === "pendente" ? "botao-linha" : "botao-roxo"}`}
            onClick={async () => { await mudarStatus(a.id, "concluido"); onConcluido(`${a.cliente}: atendimento concluído.`); }}
          >
            Concluir atendimento
          </button>
          <button type="button" className="botao botao-linha" onClick={() => setModo("remarcar")}>Remarcar</button>
          <button type="button" className="botao botao-linha border-erro text-erro" onClick={() => setModo("cancelar")}>Cancelar</button>
        </div>
      )}
    </Folha>
  );
}
