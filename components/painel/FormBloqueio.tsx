"use client";

import { useState } from "react";
import { Aviso } from "@/components/Aviso";
import { Folha } from "@/components/Folha";
import { SeletorDia } from "@/components/SeletorDia";
import { profissionais, regrasAgenda, salao } from "@/data/salao";
import { criarBloqueio } from "@/lib/agenda";
import { diasDaJanela } from "@/lib/regras";
import { diaAbertoAPartirDe, formatarHora } from "@/lib/tempo";
import type { Agora } from "@/lib/tipos";

const opcoes = Array.from(
  { length: (salao.fecha - salao.abre) / regrasAgenda.passoMinutos + 1 },
  (_, i) => salao.abre + i * regrasAgenda.passoMinutos,
);

interface Props {
  agora: Agora;
  diaInicial: string;
  onFechar: () => void;
  onConcluido: (recado: string, irPara?: string) => void;
}

export function FormBloqueio({ agora, diaInicial, onFechar, onConcluido }: Props) {
  const [quem, setQuem] = useState(profissionais[0].id);
  const [data, setData] = useState(
    diasDaJanela(agora.data).includes(diaInicial) ? diaInicial : diaAbertoAPartirDe(agora.data),
  );
  const [inicio, setInicio] = useState(12 * 60);
  const [fim, setFim] = useState(13 * 60);
  const [motivo, setMotivo] = useState("Almoço");
  const [erro, setErro] = useState<string | null>(null);
  const diaInteiro = inicio === salao.abre && fim === salao.fecha;

  async function salvar(e: React.FormEvent) {
    e.preventDefault();
    const r = await criarBloqueio({
      profissionalIds: quem === "todas" ? profissionais.map((p) => p.id) : [quem],
      data,
      inicio,
      fim,
      motivo,
    });
    if (r.ok) onConcluido("Horário bloqueado.", data);
    else setErro(r.mensagem);
  }

  const horario = (rotulo: string, valor: number, mudar: (n: number) => void, lista: number[]) => (
    <label className="block">
      <span className="mb-1.5 block font-medium">{rotulo}</span>
      <select className="campo tabular-nums" value={valor} onChange={(e) => { mudar(Number(e.target.value)); setErro(null); }}>
        {lista.map((m) => <option key={m} value={m}>{formatarHora(m)}</option>)}
      </select>
    </label>
  );

  return (
    <Folha titulo="Bloquear horário" onFechar={onFechar}>
      <form onSubmit={salvar} className="space-y-5">
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="mb-1.5 block font-medium">Profissional</span>
            <select className="campo" value={quem} onChange={(e) => { setQuem(e.target.value); setErro(null); }}>
              {profissionais.map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}
              <option value="todas">Todas</option>
            </select>
          </label>
          <label className="block">
            <span className="mb-1.5 block font-medium">Motivo</span>
            <select
              className="campo"
              value={motivo}
              onChange={(e) => {
                setMotivo(e.target.value);
                if (e.target.value === "Folga") {
                  setInicio(salao.abre);
                  setFim(salao.fecha);
                }
              }}
            >
              <option>Almoço</option>
              <option>Folga</option>
              <option>Compromisso</option>
            </select>
          </label>
        </div>
        <SeletorDia hoje={agora.data} valor={data} onChange={(d) => { setData(d); setErro(null); }} />
        <div className="grid grid-cols-2 gap-3">
          {horario("Das", inicio, setInicio, opcoes.slice(0, -1))}
          {horario("Até", fim, setFim, opcoes.slice(1))}
        </div>
        <label className="flex min-h-11 items-center gap-3">
          <input
            type="checkbox"
            className="size-5"
            checked={diaInteiro}
            onChange={(e) => {
              setInicio(e.target.checked ? salao.abre : 12 * 60);
              setFim(e.target.checked ? salao.fecha : 13 * 60);
              setErro(null);
            }}
          />
          O dia inteiro
        </label>
        {erro && <Aviso tom="erro">{erro}</Aviso>}
        <button type="submit" className="botao botao-roxo w-full">Bloquear</button>
      </form>
    </Folha>
  );
}
