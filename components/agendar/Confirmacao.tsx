"use client";

import Link from "next/link";
import { FioDourado } from "@/components/FioDourado";
import { Icone } from "@/components/Icones";
import { salao } from "@/data/salao";
import { formatarPreco, juntar } from "@/lib/formato";
import { gerarIcs } from "@/lib/ics";
import { buscarProfissional, buscarServicos } from "@/lib/regras";
import { dataLonga, formatarDuracao, formatarHora, maiuscula } from "@/lib/tempo";
import type { Agendamento } from "@/lib/tipos";

function baixarIcs(a: Agendamento) {
  const url = URL.createObjectURL(new Blob([gerarIcs(a)], { type: "text/calendar;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "belos-fios.ics";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

interface Props {
  agendamento: Agendamento;
  titulo: React.Ref<HTMLHeadingElement>;
  onNovo: () => void;
}

export function Confirmacao({ agendamento: a, titulo, onNovo }: Props) {
  const nomes = buscarServicos(a.servicoIds).map((s) => s.nome);
  const profissional = buscarProfissional(a.profissionalId)?.nome;
  const primeiroNome = a.cliente.split(" ")[0];

  return (
    <main className="mx-auto max-w-2xl pb-8 sm:px-5">
      <section className="no-roxo mt-3 overflow-hidden bg-roxo pt-10 pb-8 text-white sm:rounded-2xl">
        <h1 ref={titulo} tabIndex={-1} className="px-5 font-titulo text-4xl leading-tight break-words sm:px-10">
          Horário marcado, {primeiroNome}!
        </h1>
        <FioDourado className="my-3 h-16" />
        <div className="px-5 sm:px-10">
          <p className="font-titulo text-2xl">{maiuscula(dataLonga(a.data))}</p>
          <p className="mt-1 text-xl tabular-nums">{formatarHora(a.inicio)} às {formatarHora(a.inicio + a.duracao)}</p>
          <p className="mt-3 text-roxo-claro">{juntar(nomes)} com {profissional}</p>
          <p className="text-roxo-claro">{formatarDuracao(a.duracao)}, {formatarPreco(a.valor)} (valor ilustrativo)</p>
          <p className="mt-3 text-roxo-claro">{salao.endereco.linha1}, {salao.endereco.linha2}</p>
          <button type="button" onClick={() => baixarIcs(a)} className="botao botao-branco mt-6 w-full sm:w-auto">
            <Icone nome="calendario" /> Adicionar ao calendário
          </button>
        </div>
      </section>

      <div className="px-5 sm:px-0">
        <section className="mt-8 flex flex-col gap-3 rounded-2xl border border-dourado p-5 sm:flex-row sm:items-center sm:justify-between">
          <p><strong>E no salão?</strong> Este horário já apareceu no painel da dona.</p>
          <Link href={`/painel?dia=${a.data}`} className="botao botao-roxo shrink-0">Ver no painel</Link>
        </section>

        <section className="mt-8" aria-labelledby="mensagem">
          <h2 id="mensagem" className="text-lg font-semibold">Exemplo de mensagem automática</h2>
          <p className="text-suave">É assim que você receberia no WhatsApp. Nada foi enviado.</p>
          <div className="mt-4 rounded-2xl bg-[#ece5dd] p-4">
            <div className="max-w-[88%] rounded-lg rounded-tl-none bg-white p-3 leading-relaxed break-words">
              <p className="font-semibold text-roxo">{salao.nome}</p>
              <p className="mt-1">Oi, {primeiroNome}! Seu horário está marcado:</p>
              <p className="mt-2">
                <strong>{maiuscula(dataLonga(a.data))}, às {formatarHora(a.inicio)}</strong>
                <br />
                {juntar(nomes)} com {profissional}
              </p>
              <p className="mt-2">{salao.endereco.linha1}<br />{salao.endereco.linha2}</p>
              <p className="mt-2">Se precisar mudar, é só responder esta mensagem. Até lá!</p>
            </div>
          </div>
        </section>

        <button type="button" onClick={onNovo} className="botao botao-linha mt-8 w-full sm:w-auto">Marcar outro horário</button>
      </div>
    </main>
  );
}
