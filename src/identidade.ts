// ARA 937 — Identidade de Agentes: registro local de identidades
// FICTÍCIAS, com impressão digital SHA-256 dos campos e "assinatura"
// SIMULADA (HMAC com chave de demonstração fixa e pública).
//
// ⚠ SIMULAÇÃO ROTULADA: a chave abaixo é um brinquedo documentado,
// conhecida por qualquer pessoa que leia este código. Isto NÃO é
// criptografia real de identidade, NÃO prova quem alguém é e NÃO
// deve ser usado para autenticar pessoas, agentes ou documentos.
// Serve para estudar o fluxo registro → credencial → verificação →
// revogação sem sair desta máquina.
import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const AVISO_SIMULACAO =
  "SIMULAÇÃO: assinatura de brinquedo com chave pública de demonstração — " +
  "não é criptografia real de identidade e não prova quem alguém é.";

// Chave de demonstração FIXA e PÚBLICA de propósito: qualquer pessoa
// pode forjar a "assinatura". É um brinquedo didático, não um segredo.
export const CHAVE_DEMONSTRACAO = "chave-de-brinquedo-ara937-publica-nao-e-segredo";

export type Estado = "ativo" | "revogado";
export type Veredito = "valido" | "expirado" | "revogado" | "adulterado";

export interface Identidade {
  id: string;
  nome: string;
  papel: string;
  emissor: string;
  validade: string; // AAAA-MM-DD
  estado: Estado;
}

export interface Credencial {
  id: string;
  nome: string;
  papel: string;
  emissor: string;
  validade: string;
  impressaoDigital: string;
  assinatura: string;
}

export interface Registro {
  dataReferencia: string; // AAAA-MM-DD, fixa para determinismo
  identidades: Identidade[];
  revogacoes?: string[];
  credenciaisApresentadas?: Credencial[];
}

export interface ResultadoCredencial {
  id: string;
  nome: string;
  papel: string;
  emissor: string;
  validade: string;
  estado: Estado | "desconhecido";
  veredito: Veredito;
  motivos: string[];
  impressaoDigital: string;
  assinaturaConfere: boolean;
  credencial: Credencial;
}

export interface ResultadoRegistro {
  agente: "ara937";
  simulacao: true;
  aviso: string;
  dataReferencia: string;
  total: number;
  resumo: Record<Veredito, number>;
  revogacoes: string[];
  resultados: ResultadoCredencial[];
}

const DATA_RE = /^\d{4}-\d{2}-\d{2}$/;

function exigirTexto(valor: unknown, campo: string): string {
  if (typeof valor !== "string" || valor.trim() === "") {
    throw new Error(`campo '${campo}' obrigatório (texto não vazio)`);
  }
  return valor;
}

function exigirData(valor: unknown, campo: string): string {
  const texto = exigirTexto(valor, campo);
  if (!DATA_RE.test(texto)) throw new Error(`campo '${campo}' deve ser AAAA-MM-DD: ${texto}`);
  const [ano, mes, dia] = texto.split("-").map(Number);
  const d = new Date(Date.UTC(ano, mes - 1, dia));
  if (d.getUTCFullYear() !== ano || d.getUTCMonth() !== mes - 1 || d.getUTCDate() !== dia) {
    throw new Error(`campo '${campo}' não é uma data real: ${texto}`);
  }
  return texto;
}

// Forma canônica dos campos de identidade (o estado ativo/revogado é
// estado do livro, não da credencial, e fica fora da impressão).
export function formaCanonica(c: Omit<Credencial, "impressaoDigital" | "assinatura">): string {
  return [
    "ara937-identidade/v1",
    `id=${c.id}`,
    `nome=${c.nome}`,
    `papel=${c.papel}`,
    `emissor=${c.emissor}`,
    `validade=${c.validade}`,
  ].join("\n");
}

// Impressão digital: SHA-256 (stdlib) da forma canônica, em hex.
export function impressaoDigital(c: Omit<Credencial, "impressaoDigital" | "assinatura">): string {
  return createHash("sha256").update(formaCanonica(c), "utf-8").digest("hex");
}

// "Assinatura" SIMULADA: HMAC-SHA256 com a chave pública de brinquedo.
export function assinaturaSimulada(impressao: string): string {
  return createHmac("sha256", CHAVE_DEMONSTRACAO)
    .update(`ara937-assinatura-simulada/v1\n${impressao}`, "utf-8")
    .digest("hex");
}

export function emitirCredencial(identidade: Identidade): Credencial {
  const base = {
    id: identidade.id,
    nome: identidade.nome,
    papel: identidade.papel,
    emissor: identidade.emissor,
    validade: identidade.validade,
  };
  const impressao = impressaoDigital(base);
  return { ...base, impressaoDigital: impressao, assinatura: assinaturaSimulada(impressao) };
}

function iguais(a: string, b: string): boolean {
  const ba = Buffer.from(a, "utf-8");
  const bb = Buffer.from(b, "utf-8");
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

export function validarIdentidade(bruta: unknown): Identidade {
  if (typeof bruta !== "object" || bruta === null) throw new Error("identidade deve ser um objeto");
  const o = bruta as Record<string, unknown>;
  const estado = exigirTexto(o.estado, "estado");
  if (estado !== "ativo" && estado !== "revogado") {
    throw new Error(`estado inválido: ${estado} (use ativo ou revogado)`);
  }
  return {
    id: exigirTexto(o.id, "id"),
    nome: exigirTexto(o.nome, "nome"),
    papel: exigirTexto(o.papel, "papel"),
    emissor: exigirTexto(o.emissor, "emissor"),
    validade: exigirData(o.validade, "validade"),
    estado,
  };
}

export function validarCredencial(bruta: unknown): Credencial {
  if (typeof bruta !== "object" || bruta === null) throw new Error("credencial deve ser um objeto");
  const o = bruta as Record<string, unknown>;
  return {
    id: exigirTexto(o.id, "id"),
    nome: exigirTexto(o.nome, "nome"),
    papel: exigirTexto(o.papel, "papel"),
    emissor: exigirTexto(o.emissor, "emissor"),
    validade: exigirData(o.validade, "validade"),
    impressaoDigital: exigirTexto(o.impressaoDigital, "impressaoDigital"),
    assinatura: exigirTexto(o.assinatura, "assinatura"),
  };
}

export function validarRegistro(bruto: unknown): Registro {
  if (typeof bruto !== "object" || bruto === null) throw new Error("registro deve ser um objeto JSON");
  const o = bruto as Record<string, unknown>;
  const dataReferencia = exigirData(o.dataReferencia, "dataReferencia");
  if (!Array.isArray(o.identidades) || o.identidades.length === 0) {
    throw new Error("campo 'identidades' obrigatório (lista não vazia)");
  }
  const identidades = o.identidades.map(validarIdentidade);
  const vistos = new Set<string>();
  for (const idn of identidades) {
    if (vistos.has(idn.id)) throw new Error(`identidade duplicada no livro: ${idn.id}`);
    vistos.add(idn.id);
  }
  const revogacoes = o.revogacoes === undefined ? [] : o.revogacoes;
  if (!Array.isArray(revogacoes) || revogacoes.some((r) => typeof r !== "string")) {
    throw new Error("campo 'revogacoes' deve ser uma lista de ids (texto)");
  }
  const credenciais =
    o.credenciaisApresentadas === undefined ? undefined : o.credenciaisApresentadas;
  if (credenciais !== undefined && !Array.isArray(credenciais)) {
    throw new Error("campo 'credenciaisApresentadas' deve ser uma lista");
  }
  return {
    dataReferencia,
    identidades,
    revogacoes: [...(revogacoes as string[])],
    credenciaisApresentadas: credenciais?.map(validarCredencial),
  };
}

// Verifica UMA credencial apresentada contra o livro de registro.
// Prioridade do veredito: adulterado > revogado > expirado > valido.
export function verificarCredencial(
  registro: Registro,
  credencialBruta: unknown,
): ResultadoCredencial {
  const credencial = validarCredencial(credencialBruta);
  const noLivro = registro.identidades.find((i) => i.id === credencial.id);
  const revogadas = new Set(registro.revogacoes ?? []);
  const motivos: string[] = [];
  let adulterado = false;

  const impressaoRecalculada = impressaoDigital(credencial);
  if (!iguais(impressaoRecalculada, credencial.impressaoDigital)) {
    adulterado = true;
    motivos.push("impressão digital não bate com os campos apresentados");
  }
  const assinaturaConfere = iguais(
    assinaturaSimulada(credencial.impressaoDigital),
    credencial.assinatura,
  );
  if (!assinaturaConfere) {
    adulterado = true;
    motivos.push("assinatura simulada não confere com a impressão apresentada");
  }
  if (!noLivro) {
    adulterado = true;
    motivos.push(`id ${credencial.id} não consta no livro de registro`);
  } else {
    for (const campo of ["nome", "papel", "emissor", "validade"] as const) {
      if (credencial[campo] !== noLivro[campo]) {
        adulterado = true;
        motivos.push(
          `campo '${campo}' difere do livro: apresentado "${credencial[campo]}", registrado "${noLivro[campo]}"`,
        );
      }
    }
  }

  const revogado = noLivro?.estado === "revogado" || revogadas.has(credencial.id);
  if (revogado) motivos.push("identidade consta como revogada no livro/lista de revogação");
  const expirado = credencial.validade < registro.dataReferencia;
  if (expirado) {
    motivos.push(
      `validade ${credencial.validade} anterior à data de referência ${registro.dataReferencia}`,
    );
  }

  const veredito: Veredito = adulterado
    ? "adulterado"
    : revogado
      ? "revogado"
      : expirado
        ? "expirado"
        : "valido";
  if (veredito === "valido") {
    motivos.push("impressão, assinatura simulada, validade e estado conferem com o livro");
  }

  return {
    id: credencial.id,
    nome: credencial.nome,
    papel: credencial.papel,
    emissor: credencial.emissor,
    validade: credencial.validade,
    estado: noLivro ? noLivro.estado : "desconhecido",
    veredito,
    motivos,
    impressaoDigital: credencial.impressaoDigital,
    assinaturaConfere,
    credencial,
  };
}

// Verifica o livro inteiro: as credenciais apresentadas, ou — se o
// arquivo não trouxer nenhuma — uma credencial emitida na hora para
// cada identidade do livro.
export function verificarRegistro(bruto: unknown): ResultadoRegistro {
  const registro = validarRegistro(bruto);
  const apresentadas =
    registro.credenciaisApresentadas ??
    registro.identidades.map((i) => emitirCredencial(i));
  if (apresentadas.length === 0) throw new Error("nenhuma credencial apresentada para verificar");
  const resultados = apresentadas.map((c) => verificarCredencial(registro, c));
  const resumo: Record<Veredito, number> = { valido: 0, expirado: 0, revogado: 0, adulterado: 0 };
  for (const r of resultados) resumo[r.veredito]++;
  const revogacoes = [
    ...new Set([
      ...(registro.revogacoes ?? []),
      ...registro.identidades.filter((i) => i.estado === "revogado").map((i) => i.id),
    ]),
  ].sort();
  return {
    agente: "ara937",
    simulacao: true,
    aviso: AVISO_SIMULACAO,
    dataReferencia: registro.dataReferencia,
    total: resultados.length,
    resumo,
    revogacoes,
    resultados,
  };
}
