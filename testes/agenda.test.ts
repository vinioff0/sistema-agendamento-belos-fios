import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

class Guarda {
  dados = new Map<string, string>();
  falhar = false;
  getItem(k: string) { if (this.falhar) throw new Error("bloqueado"); return this.dados.get(k) ?? null; }
  setItem(k: string, v: string) { if (this.falhar) throw new Error("cheio"); this.dados.set(k, v); }
}
let guarda: Guarda;
/** Módulo novo = página recarregada. */
async function abrirPagina() {
  vi.resetModules();
  return import("@/lib/agenda");
}
const pedido = {
  cliente: "Ana Teste", telefone: "(48) 90000-0099", servicoIds: ["escova"],
  profissionalId: "rose", data: "2026-12-29", inicio: 16 * 60, origem: "online" as const,
};

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-28T15:00:00Z"));
  guarda = new Guarda();
  vi.stubGlobal("localStorage", guarda);
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe("gravação", () => {
  it("o agendamento continua lá depois de recarregar", async () => {
    const r = await (await abrirPagina()).criarAgendamento(pedido);
    expect(r.ok).toBe(true);
    const { agendamentos } = await (await abrirPagina()).carregarAgenda();
    expect(agendamentos.find((a) => a.cliente === "Ana Teste")).toMatchObject({ novo: true, status: "pendente", duracao: 45, valor: 60 });
  });

  it("confere de novo ao confirmar e recusa o segundo pedido, mesmo de outra aba", async () => {
    const abaA = await abrirPagina();
    const abaB = await abrirPagina();
    await abaA.carregarAgenda();
    await abaB.carregarAgenda();
    expect((await abaA.criarAgendamento(pedido)).ok).toBe(true);
    expect(await abaB.criarAgendamento({ ...pedido, inicio: 16 * 60 + 30 })).toMatchObject({ ok: false, motivo: "ocupado" });
  });

  it("cancelar libera, e o horário pode ser marcado outra vez", async () => {
    const p = await abrirPagina();
    const r = await p.criarAgendamento(pedido);
    if (!r.ok) throw new Error();
    await p.mudarStatus(r.valor.id, "cancelado");
    expect((await p.criarAgendamento(pedido)).ok).toBe(true);
  });

  it("remarcar respeita conflito e quem faz o serviço", async () => {
    const p = await abrirPagina();
    const r = await p.criarAgendamento(pedido);
    if (!r.ok) throw new Error();
    const para = (profissionalId: string, inicio: number) => p.remarcar(r.valor.id, { profissionalId, data: pedido.data, inicio });
    expect(await para("rose", 10 * 60)).toMatchObject({ ok: false, motivo: "ocupado" });
    expect(await para("lidi", 10 * 60)).toMatchObject({ ok: false, motivo: "dados" });
    expect((await para("rose", 16 * 60 + 15)).ok).toBe(true);
  });

  it("bloqueio não passa por cima de atendimento e, criado, ocupa o horário", async () => {
    const p = await abrirPagina();
    const b = { profissionalIds: ["rose"], data: pedido.data, motivo: "Folga" };
    expect((await p.criarBloqueio({ ...b, inicio: 14 * 60, fim: 15 * 60 })).ok).toBe(false);
    expect((await p.criarBloqueio({ ...b, inicio: 16 * 60, fim: 15 * 60 })).ok).toBe(false);
    expect((await p.criarBloqueio({ ...b, inicio: 16 * 60, fim: 17 * 60 })).ok).toBe(true);
    expect((await p.criarAgendamento(pedido)).ok).toBe(false);
    expect(await p.criarBloqueio({ ...b, inicio: 16 * 60, fim: 17 * 60 })).toMatchObject({ mensagem: "Esse período já está bloqueado." });
  });

  it("funciona em memória se o localStorage falhar", async () => {
    guarda.falhar = true;
    const p = await abrirPagina();
    expect((await p.criarAgendamento(pedido)).ok).toBe(true);
    expect((await p.carregarAgenda()).agendamentos.some((a) => a.cliente === "Ana Teste")).toBe(true);
  });

  it("dados corrompidos não quebram a página", async () => {
    guarda.dados.set("belos-fios:agenda:v1", "{oops");
    expect((await (await abrirPagina()).carregarAgenda()).agendamentos.length).toBeGreaterThan(11);
  });

  it("dias depois, renova os exemplos e mantém o que foi marcado", async () => {
    await (await abrirPagina()).criarAgendamento({ ...pedido, data: "2027-01-05", inicio: 9 * 60 + 30 });
    vi.setSystemTime(new Date("2027-01-05T10:00:00Z"));
    const { agendamentos } = await (await abrirPagina()).carregarAgenda();
    expect(agendamentos.some((a) => a.cliente === "Ana Teste")).toBe(true);
    const rose = agendamentos.filter((a) => a.profissionalId === "rose" && a.data === "2027-01-05").sort((a, b) => a.inicio - b.inicio);
    expect(rose.length).toBeGreaterThan(1);
    rose.slice(1).forEach((a, i) => expect(a.inicio).toBeGreaterThanOrEqual(rose[i].inicio + rose[i].duracao));
  });

  it("restaurar volta aos exemplos", async () => {
    const p = await abrirPagina();
    await p.criarAgendamento(pedido);
    await p.restaurarDemonstracao();
    expect((await p.carregarAgenda()).agendamentos.every((a) => a.origem === "exemplo")).toBe(true);
  });
});
