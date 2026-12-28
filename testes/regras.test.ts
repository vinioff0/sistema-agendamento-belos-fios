import { describe, expect, it } from "vitest";
import {
  atribuirProfissional,
  diasDaJanela,
  horariosLivres,
  profissionaisPara,
  proximoDiaComVaga,
  verificarHorario,
} from "@/lib/regras";
import { gerarExemplos } from "@/lib/exemplos";
import { gerarIcs } from "@/lib/ics";
import { celularValido, mascararTelefone } from "@/lib/formato";
import { agoraNoSalao, paraMinutos } from "@/lib/tempo";
import type { Agenda, Agendamento, Bloqueio, Status } from "@/lib/tipos";

const TERCA = "2026-12-29";
const SEGUNDA = "2026-12-28";
const ontem = { data: SEGUNDA, minutos: 600 };

function atendimento(inicio: string, duracao: number, status: Status = "confirmado", profissionalId = "daiane"): Agendamento {
  return {
    id: `${profissionalId}-${inicio}`, cliente: "Teste", telefone: "", servicoIds: ["escova"],
    profissionalId, data: TERCA, inicio: paraMinutos(inicio), duracao, valor: 0,
    status, origem: "manual", novo: false,
  };
}
function bloqueio(inicio: string, fim: string, profissionalId = "daiane"): Bloqueio {
  return { id: `b-${profissionalId}-${inicio}`, profissionalId, data: TERCA, inicio: paraMinutos(inicio), fim: paraMinutos(fim), motivo: "Almoço", origem: "manual" };
}
function agenda(agendamentos: Agendamento[] = [], bloqueios: Bloqueio[] = []): Agenda {
  return { geradaEm: SEGUNDA, agendamentos, bloqueios };
}
const pedir = (a: Agenda, inicio: string, duracao: number, extra = {}, agora = ontem, ignorar?: string) =>
  verificarHorario(a, { profissionalId: "daiane", data: TERCA, inicio: paraMinutos(inicio), duracao, ...extra }, agora, ignorar);

describe("sobreposição", () => {
  const a = agenda([atendimento("10:00", 60)]);
  it.each([
    ["mesmo horário", "10:00", 60],
    ["começa durante", "10:45", 60],
    ["termina durante", "09:30", 45],
    ["envolve por inteiro", "09:30", 120],
    ["fica dentro", "10:15", 15],
  ])("recusa: %s", (_, inicio, duracao) => {
    expect(pedir(a, inicio, duracao)).toBe("ocupado");
  });
  it("aceita encostado antes e depois", () => {
    expect(pedir(a, "09:00", 60)).toBeNull();
    expect(pedir(a, "11:00", 60)).toBeNull();
  });
  it("não atrapalha outra profissional nem outro dia", () => {
    expect(pedir(a, "10:00", 60, { profissionalId: "rose" })).toBeNull();
    expect(pedir(a, "10:00", 60, { data: "2026-12-30" })).toBeNull();
  });
  it("ao remarcar, ignora o próprio atendimento", () => {
    expect(pedir(a, "10:15", 60, {}, ontem, "daiane-10:00")).toBeNull();
  });
});

describe("expediente", () => {
  it("aceita terminar às 19h em ponto e recusa passar disso", () => {
    expect(pedir(agenda(), "18:00", 60)).toBeNull();
    expect(pedir(agenda(), "18:15", 60)).toBe("fora-do-horario");
    expect(pedir(agenda(), "08:45", 60)).toBe("fora-do-horario");
  });
  it("o último horário oferecido respeita a duração", () => {
    const ultimo = (d: number) => horariosLivres(agenda(), ["rose"], d, TERCA, ontem).at(-1)?.inicio;
    expect(ultimo(45)).toBe(paraMinutos("18:15"));
    expect(ultimo(120)).toBe(paraMinutos("17:00"));
  });
  it("só oferece de 15 em 15 minutos", () => {
    const lista = horariosLivres(agenda(), ["rose"], 60, TERCA, ontem);
    expect(lista).toHaveLength(37);
    expect(lista.every((h) => h.inicio % 15 === 0)).toBe(true);
    expect(pedir(agenda(), "10:10", 60)).toBe("dados");
  });
});

describe("bloqueio e cancelamento", () => {
  it("bloqueio conta como ocupado", () => {
    const a = agenda([], [bloqueio("12:00", "13:00")]);
    expect(pedir(a, "12:30", 45)).toBe("ocupado");
    expect(pedir(a, "11:30", 45)).toBe("ocupado");
    expect(pedir(a, "13:00", 45)).toBeNull();
  });
  it("cancelamento libera o horário", () => {
    expect(pedir(agenda([atendimento("10:00", 60, "cancelado")]), "10:00", 60)).toBeNull();
    for (const s of ["pendente", "confirmado", "concluido"] as const)
      expect(pedir(agenda([atendimento("10:00", 60, s)]), "10:00", 60)).toBe("ocupado");
  });
});

describe("dias", () => {
  it("fecha domingo e segunda", () => {
    expect(pedir(agenda(), "10:00", 60, { data: "2027-01-03" })).toBe("fechado");
    expect(pedir(agenda(), "10:00", 60, { data: "2027-01-04" })).toBe("fechado");
    expect(horariosLivres(agenda(), ["rose"], 60, "2027-01-03", ontem)).toEqual([]);
  });
  it("abre de terça a sábado", () => {
    for (const data of ["2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02"])
      expect(pedir(agenda(), "10:00", 60, { data })).toBeNull();
  });
  it("hoje exige 1 hora de antecedência; dia passado não entra", () => {
    const agora = { data: TERCA, minutos: paraMinutos("10:05") };
    expect(pedir(agenda(), "11:00", 60, {}, agora)).toBe("antecedencia");
    expect(pedir(agenda(), "11:15", 60, {}, agora)).toBeNull();
    expect(pedir(agenda(), "11:05", 60, {}, agora)).toBe("dados");
    expect(pedir(agenda(), "11:00", 60, {}, { data: TERCA, minutos: 600 })).toBeNull();
    expect(pedir(agenda(), "15:00", 60, {}, { data: "2026-12-30", minutos: 540 })).toBe("antecedencia");
  });
  it("dia lotado aponta o próximo com vaga", () => {
    const a = agenda([], [bloqueio("09:00", "19:00")]);
    expect(horariosLivres(a, ["daiane"], 60, TERCA, ontem)).toEqual([]);
    expect(proximoDiaComVaga(a, ["daiane"], 60, TERCA, ontem)).toBe("2026-12-30");
    expect(proximoDiaComVaga(a, ["daiane", "rose"], 60, TERCA, ontem)).toBe(TERCA);
  });
  it("a janela tem 30 dias a partir de hoje", () => {
    const dias = diasDaJanela(SEGUNDA);
    expect(dias).toHaveLength(30);
    expect([dias[0], dias.at(-1)]).toEqual([SEGUNDA, "2027-01-26"]);
  });
  it("usa o fuso do salão, não o do aparelho", () => {
    expect(agoraNoSalao(new Date("2026-12-30T01:30:00Z"))).toEqual({ data: TERCA, minutos: 22 * 60 + 30 });
    expect(agoraNoSalao(new Date("2026-12-30T03:00:00Z"))).toEqual({ data: "2026-12-30", minutos: 0 });
  });
});

describe("profissional", () => {
  it("só lista quem faz todos os serviços", () => {
    expect(profissionaisPara(["escova"]).map((p) => p.id)).toEqual(["daiane", "rose"]);
    expect(profissionaisPara(["escova", "corte-feminino"]).map((p) => p.id)).toEqual(["daiane"]);
    expect(profissionaisPara(["escova", "manicure"])).toEqual([]);
  });
  it("sem preferência: oferece só quem está livre e escolhe a menos ocupada", () => {
    const a = agenda([atendimento("10:00", 60), atendimento("14:00", 45, "confirmado", "rose")]);
    const as = (h: string) => horariosLivres(a, ["daiane", "rose"], 45, TERCA, ontem).find((x) => x.inicio === paraMinutos(h))?.profissionalIds;
    expect(as("10:00")).toEqual(["rose"]);
    expect(as("16:00")).toEqual(["daiane", "rose"]);
    expect(atribuirProfissional(a, ["daiane", "rose"], TERCA)).toBe("rose");
    expect(atribuirProfissional(a, [], TERCA)).toBeNull();
  });
});

describe("exemplos", () => {
  it.each(["2026-12-27", "2026-12-28", "2026-12-29", "2027-01-02"])("em %s: 12 a 15 atendimentos, sem conflito e em dia aberto", (data) => {
    const e = gerarExemplos({ data, minutos: 0 });
    expect(e.agendamentos.length).toBeGreaterThanOrEqual(12);
    expect(e.agendamentos.length).toBeLessThanOrEqual(15);
    for (const a of e.agendamentos) {
      const vespera = { data: "2026-01-01", minutos: 0 };
      expect(verificarHorario(e, a, vespera, a.id)).toBeNull();
      expect(profissionaisPara(a.servicoIds).map((p) => p.id)).toContain(a.profissionalId);
      expect(a.telefone).toMatch(/^\(48\) 90000-00\d\d$/);
    }
  });
});

describe("dados da cliente e calendário", () => {
  it("aplica a máscara, inclusive em número colado com +55", () => {
    expect(mascararTelefone("48900000001")).toBe("(48) 90000-0001");
    expect(mascararTelefone("+55 48 90000-0001")).toBe("(48) 90000-0001");
    expect(celularValido("(48) 90000-0001")).toBe(true);
    expect(celularValido("(48) 3242-0040")).toBe(false);
  });
  it("gera .ics em UTC com linhas de até 75 bytes", () => {
    const ics = gerarIcs(atendimento("18:00", 45), new Date("2026-12-28T12:00:00Z"));
    expect(ics).toContain("DTSTART:20261229T210000Z");
    expect(ics).toContain("DTEND:20261229T214500Z");
    expect(ics.split("\r\n").every((l) => Buffer.byteLength(l) <= 75)).toBe(true);
  });
});
