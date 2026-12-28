export type Status = "pendente" | "confirmado" | "concluido" | "cancelado";

export interface Agendamento {
  id: string;
  cliente: string;
  telefone: string;
  observacao?: string;
  servicoIds: string[];
  profissionalId: string;
  /** AAAA-MM-DD, no fuso do salão */
  data: string;
  /** minutos a partir da meia-noite */
  inicio: number;
  duracao: number;
  valor: number;
  status: Status;
  origem: "exemplo" | "online" | "manual";
  /** marcado pela cliente e ainda não aberto no painel */
  novo: boolean;
  /** exemplo que já foi mexido no painel; não é trocado na virada do dia */
  alterado?: boolean;
}

export interface Bloqueio {
  id: string;
  profissionalId: string;
  data: string;
  inicio: number;
  fim: number;
  motivo: string;
  origem: "exemplo" | "manual";
}

export interface Agenda {
  /** dia em que os exemplos foram gerados */
  geradaEm: string;
  agendamentos: Agendamento[];
  bloqueios: Bloqueio[];
}

export interface Agora {
  data: string;
  minutos: number;
}
