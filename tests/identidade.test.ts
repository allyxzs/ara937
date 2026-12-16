import { test } from "node:test";
import assert from "node:assert/strict";
import {
  assinaturaSimulada,
  emitirCredencial,
  formaCanonica,
  impressaoDigital,
  verificarCredencial,
  verificarRegistro,
} from "../src/identidade.ts";
import { IDENTIDADES_DEMO, registroDemo, resultadoDemo } from "../src/demo.ts";

test("impressão digital é estável, hex SHA-256 e sensível a qualquer campo", () => {
  const a = emitirCredencial(IDENTIDADES_DEMO[0]);
  const b = emitirCredencial({ ...IDENTIDADES_DEMO[0] });
  assert.equal(a.impressaoDigital, b.impressaoDigital);
  assert.match(a.impressaoDigital, /^[0-9a-f]{64}$/);
  assert.equal(a.impressaoDigital, impressaoDigital(a));
  const outra = emitirCredencial({ ...IDENTIDADES_DEMO[0], papel: "diretora" });
  assert.notEqual(a.impressaoDigital, outra.impressaoDigital);
  assert.match(formaCanonica(a), /^ara937-identidade\/v1\nid=AGT-001\n/);
});

test("assinatura simulada confere com a impressão e muda com ela", () => {
  const c = emitirCredencial(IDENTIDADES_DEMO[0]);
  assert.equal(c.assinatura, assinaturaSimulada(c.impressaoDigital));
  assert.match(c.assinatura, /^[0-9a-f]{64}$/);
  assert.notEqual(assinaturaSimulada("0".repeat(64)), c.assinatura);
});

test("demo: um carimbo de cada, resumo e revogações fixos", () => {
  const r = resultadoDemo();
  assert.equal(r.simulacao, true);
  assert.match(r.aviso, /SIMULAÇÃO/);
  assert.match(r.aviso, /não prova quem alguém é/);
  assert.equal(r.dataReferencia, "2026-12-16");
  assert.deepEqual(r.resumo, { valido: 3, expirado: 1, revogado: 1, adulterado: 1 });
  assert.deepEqual(
    r.resultados.map((i) => i.veredito),
    ["valido", "valido", "revogado", "expirado", "adulterado", "valido"],
  );
  assert.deepEqual(r.revogacoes, ["AGT-003"]);
  assert.deepEqual(resultadoDemo(), r); // determinístico
});

test("credencial íntegra e vigente é válida", () => {
  const registro = registroDemo();
  const r = verificarCredencial(registro, emitirCredencial(IDENTIDADES_DEMO[1]));
  assert.equal(r.veredito, "valido");
  assert.equal(r.assinaturaConfere, true);
});

test("adulteração de campo é detectada mesmo mantendo impressão e assinatura", () => {
  const registro = registroDemo();
  const c = emitirCredencial(IDENTIDADES_DEMO[0]);
  const r = verificarCredencial(registro, { ...c, papel: "administradora" });
  assert.equal(r.veredito, "adulterado");
  assert.ok(r.motivos.some((m) => m.includes("impressão digital não bate")));
  assert.ok(r.motivos.some((m) => m.includes("'papel' difere do livro")));
});

test("assinatura trocada e id fora do livro são adulteração", () => {
  const registro = registroDemo();
  const c = emitirCredencial(IDENTIDADES_DEMO[0]);
  const semAssinatura = verificarCredencial(registro, { ...c, assinatura: "f".repeat(64) });
  assert.equal(semAssinatura.veredito, "adulterado");
  assert.equal(semAssinatura.assinaturaConfere, false);
  const desconhecida = verificarCredencial(registro, {
    ...emitirCredencial({ ...IDENTIDADES_DEMO[0], id: "AGT-999" }),
  });
  assert.equal(desconhecida.veredito, "adulterado");
  assert.equal(desconhecida.estado, "desconhecido");
});

test("revogado vence expirado; expirado vence válido", () => {
  const registro = registroDemo();
  const cora = verificarCredencial(registro, emitirCredencial(IDENTIDADES_DEMO[2]));
  assert.equal(cora.veredito, "revogado");
  const dario = verificarCredencial(registro, emitirCredencial(IDENTIDADES_DEMO[3]));
  assert.equal(dario.veredito, "expirado");
  // Revogação só pela lista, com estado ainda "ativo" no livro:
  const soLista = verificarRegistro({
    dataReferencia: "2026-12-16",
    identidades: [{ ...IDENTIDADES_DEMO[0], validade: "2020-01-01" }],
    revogacoes: ["AGT-001"],
  });
  assert.equal(soLista.resultados[0].veredito, "revogado");
  assert.deepEqual(soLista.revogacoes, ["AGT-001"]);
});

test("sem credenciais apresentadas, emite uma por identidade do livro", () => {
  const r = verificarRegistro({
    dataReferencia: "2026-12-16",
    identidades: IDENTIDADES_DEMO,
  });
  assert.equal(r.total, 6);
  assert.deepEqual(r.resumo, { valido: 4, expirado: 1, revogado: 1, adulterado: 0 });
});

test("livro inválido é erro: duplicada, estado, data e campos faltando", () => {
  assert.throws(
    () =>
      verificarRegistro({
        dataReferencia: "2026-12-16",
        identidades: [IDENTIDADES_DEMO[0], IDENTIDADES_DEMO[0]],
      }),
    /duplicada/,
  );
  assert.throws(
    () =>
      verificarRegistro({
        dataReferencia: "2026-12-16",
        identidades: [{ ...IDENTIDADES_DEMO[0], estado: "sumido" }],
      }),
    /estado inválido/,
  );
  assert.throws(
    () =>
      verificarRegistro({
        dataReferencia: "16/12/2026",
        identidades: IDENTIDADES_DEMO,
      }),
    /AAAA-MM-DD/,
  );
  assert.throws(
    () =>
      verificarRegistro({
        dataReferencia: "2026-12-16",
        identidades: [{ ...IDENTIDADES_DEMO[0], validade: "2027-02-30" }],
      }),
    /não é uma data real/,
  );
  assert.throws(() => verificarRegistro({ dataReferencia: "2026-12-16", identidades: [] }), /identidades/);
  assert.throws(() => verificarCredencial(registroDemo(), { id: "AGT-001" }), /obrigatório/);
});
