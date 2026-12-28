import type { Agendamento, Status } from "@/lib/tipos";

export const nomeStatus: Record<Status, string> = {
  pendente: "A confirmar",
  confirmado: "Confirmado",
  concluido: "Concluído",
  cancelado: "Cancelado",
};

/** Fundo e contorno do atendimento na agenda, por situação. */
export const corStatus: Record<Status, string> = {
  pendente: "border-dashed border-roxo bg-white",
  confirmado: "border-roxo-claro bg-roxo-claro",
  concluido: "border-linha bg-[#f3f0f2] text-suave",
  cancelado: "border-linha bg-white text-suave line-through",
};

export function SeloNovo() {
  return <span className="rounded-full bg-roxo px-2 py-0.5 text-xs font-semibold text-white no-underline">Novo</span>;
}

export function Situacao({ agendamento }: { agendamento: Agendamento }) {
  return <span className="text-sm">{nomeStatus[agendamento.status]}</span>;
}
