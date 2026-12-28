/**
 * Tudo o que é conteúdo do salão fica aqui.
 * `salao` traz os dados reais. O restante é exemplo e pode ser editado à vontade.
 */

export const salao = {
  nome: "Belos Fios",
  complemento: "Espaço de Beleza",
  nomeCompleto: "Belos Fios – Espaço de Beleza",
  endereco: {
    linha1: "Av. Atílio Pedro Pagani, 231, Sala 02",
    linha2: "Pagani, Palhoça-SC, 88132-149",
  },
  whatsapp: { texto: "(48) 98457-6382", link: "https://wa.me/5548984576382" },
  telefone: { texto: "(48) 3242-0040", link: "tel:+554832420040" },
  google: {
    nota: "4,8",
    avaliacoes: 121,
    referencia: "dezembro de 2026",
  },
  mapa:
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent(
      "Belos Fios Espaço de Beleza, Av. Atílio Pedro Pagani, 231, Palhoça SC",
    ),
  /** 0 = domingo, 6 = sábado */
  diasAbertos: [2, 3, 4, 5, 6],
  /** Em minutos a partir da meia-noite */
  abre: 9 * 60,
  fecha: 19 * 60,
} as const;

export const regrasAgenda = {
  fuso: "America/Sao_Paulo",
  passoMinutos: 15,
  antecedenciaMinutos: 60,
  diasParaAgendar: 30,
} as const;

export type Categoria = "Cabelo" | "Unhas" | "Produção";

export interface Servico {
  id: string;
  nome: string;
  categoria: Categoria;
  /** minutos */
  duracao: number;
  /** reais */
  preco: number;
}

export const categorias: Categoria[] = ["Cabelo", "Unhas", "Produção"];

/** Preços e durações fictícios. */
export const servicos: Servico[] = [
  { id: "corte-feminino", nome: "Corte feminino", categoria: "Cabelo", duracao: 60, preco: 90 },
  { id: "escova", nome: "Escova", categoria: "Cabelo", duracao: 45, preco: 60 },
  { id: "retoque-de-raiz", nome: "Retoque de raiz", categoria: "Cabelo", duracao: 120, preco: 150 },
  { id: "hidratacao", nome: "Hidratação", categoria: "Cabelo", duracao: 60, preco: 90 },
  { id: "manicure", nome: "Manicure", categoria: "Unhas", duracao: 45, preco: 35 },
  { id: "pe-e-mao", nome: "Pé e mão", categoria: "Unhas", duracao: 90, preco: 70 },
  { id: "penteado", nome: "Penteado", categoria: "Produção", duracao: 60, preco: 130 },
  { id: "maquiagem", nome: "Maquiagem", categoria: "Produção", duracao: 60, preco: 150 },
];

export interface Profissional {
  id: string;
  nome: string;
  iniciais: string;
  servicoIds: string[];
}

export const profissionais: Profissional[] = [
  { id: "daiane", nome: "Daiane", iniciais: "Da", servicoIds: ["corte-feminino", "escova", "hidratacao"] },
  { id: "rose", nome: "Rose", iniciais: "Ro", servicoIds: ["retoque-de-raiz", "escova", "hidratacao"] },
  { id: "ticiane", nome: "Ticiane", iniciais: "Ti", servicoIds: ["manicure", "pe-e-mao"] },
  { id: "lidi", nome: "Lidi", iniciais: "Li", servicoIds: ["penteado", "maquiagem"] },
];

/**
 * Agenda de exemplo. `dia` conta só os dias abertos: 0 é hoje
 * (ou o próximo dia aberto, se hoje estiver fechado), 1 é o seguinte etc.
 */
export interface AgendamentoExemplo {
  dia: number;
  inicio: string;
  profissionalId: string;
  servicoIds: string[];
  cliente: string;
  telefone: string;
  confirmado: boolean;
  observacao?: string;
}

export const agendamentosExemplo: AgendamentoExemplo[] = [
  { dia: 0, inicio: "09:00", profissionalId: "daiane", servicoIds: ["corte-feminino"], cliente: "Mariana Souza", telefone: "(48) 90000-0001", confirmado: true },
  { dia: 0, inicio: "11:00", profissionalId: "daiane", servicoIds: ["hidratacao"], cliente: "Patrícia Lima", telefone: "(48) 90000-0002", confirmado: true },
  { dia: 0, inicio: "15:00", profissionalId: "daiane", servicoIds: ["corte-feminino", "escova"], cliente: "Camila Ferreira", telefone: "(48) 90000-0003", confirmado: false, observacao: "Quer tirar só as pontas." },
  { dia: 0, inicio: "09:30", profissionalId: "rose", servicoIds: ["retoque-de-raiz"], cliente: "Sandra Oliveira", telefone: "(48) 90000-0004", confirmado: true },
  { dia: 0, inicio: "14:00", profissionalId: "rose", servicoIds: ["escova"], cliente: "Juliana Martins", telefone: "(48) 90000-0005", confirmado: true },
  { dia: 0, inicio: "10:00", profissionalId: "ticiane", servicoIds: ["pe-e-mao"], cliente: "Renata Alves", telefone: "(48) 90000-0006", confirmado: true },
  { dia: 0, inicio: "13:30", profissionalId: "ticiane", servicoIds: ["manicure"], cliente: "Beatriz Costa", telefone: "(48) 90000-0007", confirmado: false },
  { dia: 0, inicio: "17:00", profissionalId: "lidi", servicoIds: ["penteado"], cliente: "Larissa Rocha", telefone: "(48) 90000-0008", confirmado: true, observacao: "Formatura à noite." },
  { dia: 1, inicio: "10:00", profissionalId: "daiane", servicoIds: ["escova"], cliente: "Fernanda Dias", telefone: "(48) 90000-0009", confirmado: true },
  { dia: 1, inicio: "14:00", profissionalId: "ticiane", servicoIds: ["manicure"], cliente: "Aline Ribeiro", telefone: "(48) 90000-0010", confirmado: false },
  { dia: 1, inicio: "15:00", profissionalId: "lidi", servicoIds: ["penteado", "maquiagem"], cliente: "Gabriela Nunes", telefone: "(48) 90000-0011", confirmado: true },
  { dia: 2, inicio: "09:00", profissionalId: "ticiane", servicoIds: ["pe-e-mao"], cliente: "Simone Barbosa", telefone: "(48) 90000-0012", confirmado: true },
  { dia: 2, inicio: "13:00", profissionalId: "rose", servicoIds: ["retoque-de-raiz"], cliente: "Vanessa Moreira", telefone: "(48) 90000-0013", confirmado: true },
  { dia: 3, inicio: "11:00", profissionalId: "daiane", servicoIds: ["corte-feminino"], cliente: "Letícia Campos", telefone: "(48) 90000-0014", confirmado: false },
];

export const bloqueiosExemplo = [
  { dia: 0, inicio: "12:00", fim: "13:00", profissionalId: "daiane", motivo: "Almoço" },
  { dia: 0, inicio: "12:00", fim: "13:00", profissionalId: "rose", motivo: "Almoço" },
  { dia: 1, inicio: "12:00", fim: "13:00", profissionalId: "ticiane", motivo: "Almoço" },
];
