import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import { criarServidor } from "../src/servidor.ts";
import { graficoSvg } from "../src/grafico.ts";
import { registroDemo } from "../src/demo.ts";

let servidor: Server;
let base = "";

before(async () => {
  servidor = criarServidor();
  await new Promise<void>((resolve) => servidor.listen(0, "127.0.0.1", resolve));
  const endereco = servidor.address();
  if (typeof endereco === "object" && endereco) base = `http://127.0.0.1:${endereco.port}`;
});

after(() => servidor.close());

test("health responde ok com agente, porta e rótulo de simulação", async () => {
  const r = await fetch(`${base}/api/health`);
  assert.equal(r.status, 200);
  const corpo = (await r.json()) as {
    ok: boolean; status: string; agente: string; nome: string; porta: number; simulacao: boolean;
  };
  assert.equal(corpo.ok, true);
  assert.equal(corpo.status, "ok");
  assert.equal(corpo.agente, "ara937");
  assert.equal(corpo.nome, "Identidade de Agentes");
  assert.equal(corpo.porta, 9370);
  assert.equal(corpo.simulacao, true);
});

test("página é o cartório com livro, carimbos e aviso de simulação", async () => {
  const r = await fetch(`${base}/`);
  const html = await r.text();
  assert.equal(r.status, 200);
  assert.match(html, /Cartório · ARA 937/);
  assert.match(html, /Livro de registro/);
  assert.match(html, /SIMULAÇÃO ROTULADA/);
  assert.match(html, /não prova quem alguém é/);
});

test("demo via API traz os quatro vereditos", async () => {
  const r = await fetch(`${base}/api/demo`);
  const corpo = (await r.json()) as {
    resumo: Record<string, number>;
    resultados: { id: string; veredito: string }[];
  };
  assert.deepEqual(corpo.resumo, { valido: 3, expirado: 1, revogado: 1, adulterado: 1 });
  assert.equal(corpo.resultados[4].id, "AGT-005");
  assert.equal(corpo.resultados[4].veredito, "adulterado");
});

test("verificar via POST: livro inteiro, credencial avulsa e erros", async () => {
  const livro = await fetch(`${base}/api/verificar`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ registro: registroDemo() }),
  });
  assert.equal(livro.status, 200);
  const corpoLivro = (await livro.json()) as { total: number };
  assert.equal(corpoLivro.total, 6);

  const registro = registroDemo();
  const integra = registro.credenciaisApresentadas![0];
  const avulsa = await fetch(`${base}/api/verificar`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ credencial: integra }),
  });
  const corpoAvulsa = (await avulsa.json()) as { resultados: { veredito: string }[] };
  assert.equal(corpoAvulsa.resultados[0].veredito, "valido");

  const adulterada = await fetch(`${base}/api/verificar`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ credencial: { ...integra, nome: "Aurora Impostora" } }),
  });
  const corpoAdulterada = (await adulterada.json()) as { resultados: { veredito: string }[] };
  assert.equal(corpoAdulterada.resultados[0].veredito, "adulterado");

  const vazio = await fetch(`${base}/api/verificar`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({}),
  });
  assert.equal(vazio.status, 400);

  const nada = await fetch(`${base}/nada`);
  assert.equal(nada.status, 404);
});

test("grafico determinístico com carimbos e aviso", () => {
  const a = graficoSvg();
  assert.equal(a, graficoSvg());
  assert.match(a, /<svg/);
  assert.match(a, /REGISTRADO/);
  assert.match(a, /REVOGADO/);
  assert.match(a, /ADULTERADO/);
  assert.match(a, /SIMULAÇÃO/);
});
