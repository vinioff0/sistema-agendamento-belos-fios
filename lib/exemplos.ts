import { agendamentosExemplo, bloqueiosExemplo } from "@/data/salao";
import { somar } from "./regras";
import { diaAbertoAPartirDe, paraMinutos, somarDias } from "./tempo";
import type { Agenda, Agora } from "./tipos";

/** Monta a agenda de exemplo a partir do dia atual, para nunca abrir vazia. */
export function gerarExemplos(agora: Agora): Agenda {
  const dias: string[] = [diaAbertoAPartirDe(agora.data)];
  const dia = (n: number) => {
    while (dias.length <= n) dias.push(diaAbertoAPartirDe(somarDias(dias[dias.length - 1], 1)));
    return dias[n];
  };

  return {
    geradaEm: agora.data,
    agendamentos: agendamentosExemplo.map((e, i) => {
      const data = dia(e.dia);
      const inicio = paraMinutos(e.inicio);
      const { duracao, valor } = somar(e.servicoIds);
      const jaPassou = data === agora.data && inicio + duracao <= agora.minutos;
      return {
        id: `exemplo-${data}-${i}`,
        cliente: e.cliente,
        telefone: e.telefone,
        observacao: e.observacao,
        servicoIds: e.servicoIds,
        profissionalId: e.profissionalId,
        data,
        inicio,
        duracao,
        valor,
        status: jaPassou ? "concluido" : e.confirmado ? "confirmado" : "pendente",
        origem: "exemplo",
        novo: false,
      };
    }),
    bloqueios: bloqueiosExemplo.map((b, i) => {
      const data = dia(b.dia);
      return {
        id: `exemplo-bloqueio-${data}-${i}`,
        profissionalId: b.profissionalId,
        data,
        inicio: paraMinutos(b.inicio),
        fim: paraMinutos(b.fim),
        motivo: b.motivo,
        origem: "exemplo",
      };
    }),
  };
}
