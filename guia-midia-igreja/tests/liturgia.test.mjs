import { test } from "node:test";
import assert from "node:assert/strict";
import { pascoa, primeiroDomingoAdvento, diaLiturgico, d, iso, ANO_LITURGICO_CICLO } from "../lib/liturgia.ts";
import { recomendar } from "../lib/camera.ts";

const dia = (s) => {
  const [y, m, n] = s.split("-").map(Number);
  return diaLiturgico(d(y, m, n));
};

test("Páscoa (computus gregoriano)", () => {
  assert.equal(iso(pascoa(2024)), "2024-03-31");
  assert.equal(iso(pascoa(2025)), "2025-04-20");
  assert.equal(iso(pascoa(2026)), "2026-04-05");
  assert.equal(iso(pascoa(2027)), "2027-03-28");
  assert.equal(iso(pascoa(2038)), "2038-04-25");
});

test("1º domingo do Advento", () => {
  assert.equal(iso(primeiroDomingoAdvento(2025)), "2025-11-30");
  assert.equal(iso(primeiroDomingoAdvento(2026)), "2026-11-29");
});

test("tempos e domingos", () => {
  assert.equal(dia("2026-02-18").principal.nome, "Quarta-feira de Cinzas");
  assert.equal(dia("2026-01-18").principal.nome, "2º Domingo do Tempo Comum");
  assert.equal(dia("2026-06-14").principal.nome, "11º Domingo do Tempo Comum");
  assert.equal(dia("2026-12-13").principal.cor, "rosa"); // Gaudete
  assert.equal(dia("2026-03-15").principal.cor, "rosa"); // Laetare
  assert.equal(dia("2026-04-03").principal.cor, "vermelho"); // Sexta-feira Santa
  assert.equal(dia("2026-12-05").tempo, "Advento");
});

test("solenidades e transferências do Brasil", () => {
  assert.equal(dia("2026-01-04").principal.nome, "Epifania do Senhor");
  assert.equal(dia("2026-01-11").principal.nome, "Batismo do Senhor");
  assert.equal(dia("2026-05-17").principal.nome, "Ascensão do Senhor");
  assert.equal(dia("2026-05-24").principal.nome, "Domingo de Pentecostes");
  assert.match(dia("2026-06-04").principal.nome, /Corpus Christi/);
  assert.match(dia("2026-07-05").principal.nome, /São Pedro e São Paulo/);
  assert.match(dia("2026-08-16").principal.nome, /Assunção/);
  assert.match(dia("2026-10-12").principal.nome, /Aparecida/);
  assert.equal(dia("2026-11-01").principal.nome, "Todos os Santos");
  assert.match(dia("2026-11-02").principal.nome, /fiéis defuntos/);
  assert.match(dia("2026-11-22").principal.nome, /Rei do Universo/);
  assert.match(dia("2026-12-08").principal.nome, /Imaculada/);
  assert.match(dia("2026-12-27").principal.nome, /Sagrada Família/);
});

test("precedência", () => {
  // memória obrigatória em dia de semana comum
  assert.equal(dia("2026-12-03").principal.nome, "São Francisco Xavier");
  // memória no domingo é omitida (Santo André, festa, cai no 1º domingo do Advento de 2026)
  assert.equal(dia("2026-11-29").principal.nome, "1º Domingo do Advento");
  // festa do Senhor substitui domingo do Tempo Comum (Transfiguração 06/08/2028 é domingo)
  assert.match(dia("2028-08-06").principal.nome, /Transfiguração/);
  // memória na Quaresma vira comemoração
  const q = dia("2026-03-07");
  assert.equal(q.principal.grau, "Féria");
  assert.equal(q.outras[0]?.grau, "Comemoração");
  // Imaculada em domingo do Advento passa para segunda (2024)
  assert.match(dia("2024-12-09").principal.nome, /Imaculada/);
  // São José na Semana Santa é antecipado (2035)
  assert.match(dia("2035-03-17").principal.nome, /São José/);
});

test("ciclo dominical", () => {
  assert.equal(ANO_LITURGICO_CICLO(d(2026, 6, 1)), "A");
  assert.equal(ANO_LITURGICO_CICLO(d(2026, 12, 5)), "B");
  assert.equal(ANO_LITURGICO_CICLO(d(2025, 6, 1)), "C");
});

test("um ano inteiro sem falhas", () => {
  for (let i = 0; i < 366 * 3; i++) {
    const x = new Date(Date.UTC(2025, 0, 1) + i * 86400000);
    const r = diaLiturgico(x);
    assert.ok(r.principal.nome.length > 3, iso(x));
  }
});

test("configurador de câmera", () => {
  const r = recomendar("basico", "igreja-pouca-luz", "movimento");
  assert.ok(r.evite.some((e) => e.includes("Flash")));
  assert.ok(r.ajustes.some((a) => a.rotulo === "ISO" && a.valor.includes("800")));
  const v = recomendar("iphone", "igreja-iluminada", "video");
  assert.ok(v.ajustes.some((a) => a.valor === "1/60 s"));
});
