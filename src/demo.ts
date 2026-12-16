import {
  emitirCredencial,
  verificarRegistro,
  type Identidade,
  type Registro,
  type ResultadoRegistro,
} from "./identidade.ts";

// Livro fictício da demonstração: agentes inventados, emissor inventado,
// data de referência fixa. Determinístico e offline. A credencial da
// Elisa foi adulterada de propósito (papel trocado depois da emissão)
// para o cartório carimbar ADULTERADO.
export const DATA_REFERENCIA_DEMO = "2026-12-16";

export const IDENTIDADES_DEMO: Identidade[] = [
  { id: "AGT-001", nome: "Aurora (fictícia)", papel: "pesquisadora", emissor: "Cartório ARA (fictício)", validade: "2027-06-30", estado: "ativo" },
  { id: "AGT-002", nome: "Bento (fictício)", papel: "arquivista", emissor: "Cartório ARA (fictício)", validade: "2027-01-15", estado: "ativo" },
  { id: "AGT-003", nome: "Cora (fictícia)", papel: "mensageira", emissor: "Cartório ARA (fictício)", validade: "2027-03-01", estado: "revogado" },
  { id: "AGT-004", nome: "Dario (fictício)", papel: "vigia", emissor: "Cartório ARA (fictício)", validade: "2026-01-31", estado: "ativo" },
  { id: "AGT-005", nome: "Elisa (fictícia)", papel: "cartógrafa", emissor: "Cartório ARA (fictício)", validade: "2027-09-09", estado: "ativo" },
  { id: "AGT-006", nome: "Fábio (fictício)", papel: "tradutor", emissor: "Cartório ARA (fictício)", validade: "2027-12-01", estado: "ativo" },
];

export function registroDemo(): Registro {
  const credenciais = IDENTIDADES_DEMO.map((i) => emitirCredencial(i));
  // Adulteração proposital da demo: papel trocado, impressão e
  // assinatura antigas mantidas — o cartório tem de perceber.
  credenciais[4] = { ...credenciais[4], papel: "administradora" };
  return {
    dataReferencia: DATA_REFERENCIA_DEMO,
    identidades: IDENTIDADES_DEMO,
    revogacoes: ["AGT-003"],
    credenciaisApresentadas: credenciais,
  };
}

export function resultadoDemo(): ResultadoRegistro {
  return verificarRegistro(registroDemo());
}

const CARIMBO: Record<string, string> = {
  valido: "REGISTRADO",
  expirado: "EXPIRADO",
  revogado: "REVOGADO",
  adulterado: "ADULTERADO",
};

export function imprimirResultado(r: ResultadoRegistro): void {
  console.log("ARA 937 — Identidade de Agentes (cartório de registro)");
  console.log(r.aviso);
  console.log();
  console.log(`data_referencia: ${r.dataReferencia}`);
  console.log(
    `resumo: valido=${r.resumo.valido} expirado=${r.resumo.expirado} ` +
      `revogado=${r.resumo.revogado} adulterado=${r.resumo.adulterado} total=${r.total}`,
  );
  console.log();
  for (const item of r.resultados) {
    console.log(`[${item.id}] ${item.nome} — ${item.papel} (${item.emissor})`);
    console.log(
      `    veredito: ${item.veredito.toUpperCase()} · carimbo: ${CARIMBO[item.veredito]} · ` +
        `validade: ${item.validade} · estado: ${item.estado}`,
    );
    console.log(`    impressao: ${item.impressaoDigital.slice(0, 16)}…`);
    for (const motivo of item.motivos) console.log(`    motivo: ${motivo}`);
  }
  console.log();
  console.log(`revogacoes: ${r.revogacoes.length ? r.revogacoes.join(", ") : "nenhuma"}`);
}
