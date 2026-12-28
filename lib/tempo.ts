import { regrasAgenda, salao } from "@/data/salao";
import type { Agora } from "./tipos";

const partesSP = new Intl.DateTimeFormat("en-CA", {
  timeZone: regrasAgenda.fuso,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** Data e hora atuais em Palhoça, seja qual for o fuso do aparelho. */
export function agoraNoSalao(instante: Date = new Date()): Agora {
  const p = Object.fromEntries(
    partesSP.formatToParts(instante).map((x) => [x.type, x.value]),
  );
  return {
    data: `${p.year}-${p.month}-${p.day}`,
    minutos: Number(p.hour) * 60 + Number(p.minute),
  };
}

function comoUTC(data: string): Date {
  const [a, m, d] = data.split("-").map(Number);
  return new Date(Date.UTC(a, m - 1, d));
}

export function somarDias(data: string, dias: number): string {
  const d = comoUTC(data);
  d.setUTCDate(d.getUTCDate() + dias);
  return d.toISOString().slice(0, 10);
}

export function diaDaSemana(data: string): number {
  return comoUTC(data).getUTCDay();
}

export function salaoAbre(data: string): boolean {
  return (salao.diasAbertos as readonly number[]).includes(diaDaSemana(data));
}

/** O próprio dia, se aberto, ou o próximo dia aberto. */
export function diaAbertoAPartirDe(data: string): string {
  let d = data;
  while (!salaoAbre(d)) d = somarDias(d, 1);
  return d;
}

export function paraMinutos(hora: string): number {
  const [h, m] = hora.split(":").map(Number);
  return h * 60 + m;
}

export function formatarHora(minutos: number): string {
  const h = String(Math.floor(minutos / 60)).padStart(2, "0");
  return `${h}:${String(minutos % 60).padStart(2, "0")}`;
}

export function formatarDuracao(minutos: number): string {
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h}h` : `${h}h${String(m).padStart(2, "0")}`;
}

function formatador(opcoes: Intl.DateTimeFormatOptions) {
  const f = new Intl.DateTimeFormat("pt-BR", { ...opcoes, timeZone: "UTC" });
  return (data: string) => f.format(comoUTC(data)).replaceAll(".", "");
}

/** "terça-feira, 29 de dezembro" */
export const dataLonga = formatador({ weekday: "long", day: "numeric", month: "long" });
/** "29 de dezembro" */
export const dataMedia = formatador({ day: "numeric", month: "long" });
/** "ter" */
export const semanaCurta = formatador({ weekday: "short" });
/** "dez" */
export const mesCurto = formatador({ month: "short" });
/** "dezembro" */
export const mesLongo = formatador({ month: "long" });

export function diaDoMes(data: string): number {
  return Number(data.slice(8));
}

/** "hoje", "amanhã" ou "terça-feira, 29 de dezembro" */
export function dataRelativa(data: string, hoje: string): string {
  if (data === hoje) return "hoje";
  if (data === somarDias(hoje, 1)) return "amanhã";
  return dataLonga(data);
}

export function maiuscula(texto: string): string {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}
