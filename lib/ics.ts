import { salao } from "@/data/salao";
import { buscarProfissional, buscarServicos } from "./regras";
import type { Agendamento } from "./tipos";

/** Palhoça fica em UTC-3 o ano todo (sem horário de verão desde 2019). */
function emUTC(data: string, minutos: number): string {
  const [a, m, d] = data.split("-").map(Number);
  const instante = new Date(Date.UTC(a, m - 1, d, 0, minutos + 180));
  return carimbo(instante);
}

function carimbo(d: Date): string {
  return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

function escapar(texto: string): string {
  return texto.replace(/([\\;,])/g, "\\$1").replace(/\n/g, "\\n");
}

/** O formato limita cada linha a 75 bytes. */
function dobrar(linha: string): string {
  const codificador = new TextEncoder();
  let saida = "";
  let bytes = 0;
  for (const c of linha) {
    const n = codificador.encode(c).length;
    if (bytes + n > 74) {
      saida += "\r\n ";
      bytes = 1;
    }
    saida += c;
    bytes += n;
  }
  return saida;
}

export function gerarIcs(a: Agendamento, criadoEm: Date = new Date()): string {
  const nomes = buscarServicos(a.servicoIds).map((s) => s.nome).join(" + ");
  const profissional = buscarProfissional(a.profissionalId)?.nome ?? "";
  return (
    [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Belos Fios//Agendamento//PT-BR",
      "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      `UID:${a.id}@belos-fios`,
      `DTSTAMP:${carimbo(criadoEm)}`,
      `DTSTART:${emUTC(a.data, a.inicio)}`,
      `DTEND:${emUTC(a.data, a.inicio + a.duracao)}`,
      `SUMMARY:${escapar(`${nomes} no ${salao.nome}`)}`,
      `DESCRIPTION:${escapar(`Com ${profissional}. WhatsApp do salão: ${salao.whatsapp.texto}`)}`,
      `LOCATION:${escapar(`${salao.endereco.linha1}, ${salao.endereco.linha2}`)}`,
      "BEGIN:VALARM",
      "TRIGGER:-PT2H",
      "ACTION:DISPLAY",
      `DESCRIPTION:${escapar(`Seu horário no ${salao.nome}`)}`,
      "END:VALARM",
      "END:VEVENT",
      "END:VCALENDAR",
    ]
      .map(dobrar)
      .join("\r\n") + "\r\n"
  );
}
