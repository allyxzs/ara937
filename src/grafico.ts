import { resultadoDemo } from "./demo.ts";

function escapar(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

const COR_CARIMBO: Record<string, string> = {
  valido: "#1e6b3a",
  expirado: "#9a6a00",
  revogado: "#a31621",
  adulterado: "#5b1a6e",
};
const TEXTO_CARIMBO: Record<string, string> = {
  valido: "REGISTRADO",
  expirado: "EXPIRADO",
  revogado: "REVOGADO",
  adulterado: "ADULTERADO",
};

// Gráfico SVG determinístico: página pautada do livro de registro,
// uma linha por identidade e o carimbo do veredito ao lado.
export function graficoSvg(): string {
  const r = resultadoDemo();
  const largura = 860;
  const topo = 104;
  const alturaLinha = 54;
  const altura = topo + r.resultados.length * alturaLinha + 56;
  const linhas: string[] = [];
  linhas.push(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${largura}" height="${altura}" viewBox="0 0 ${largura} ${altura}">`,
    `<rect width="100%" height="100%" fill="#173d2c"/>`,
    `<rect x="14" y="14" width="${largura - 28}" height="${altura - 28}" fill="#f7efda" stroke="#c9a227" stroke-width="2"/>`,
    `<line x1="64" y1="14" x2="64" y2="${altura - 14}" stroke="#c0392b" stroke-width="1.5" opacity="0.55"/>`,
    `<text x="84" y="48" font-family="Georgia,serif" font-size="22" fill="#2c2114">ARA 937 · Livro de Registro de Agentes</text>`,
    `<text x="84" y="72" font-family="monospace" font-size="12" fill="#6b5836">data de referência ${r.dataReferencia} · válido ${r.resumo.valido} · expirado ${r.resumo.expirado} · revogado ${r.resumo.revogado} · adulterado ${r.resumo.adulterado} · identidades fictícias</text>`,
    `<text x="84" y="90" font-family="monospace" font-size="11" fill="#a31621">SIMULAÇÃO: assinatura de brinquedo — não prova identidade real</text>`,
  );
  r.resultados.forEach((item, i) => {
    const y = topo + i * alturaLinha;
    const cor = COR_CARIMBO[item.veredito];
    linhas.push(
      `<line x1="30" y1="${y + 42}" x2="${largura - 30}" y2="${y + 42}" stroke="#d8c9a3" stroke-width="1"/>`,
      `<text x="84" y="${y + 20}" font-family="Georgia,serif" font-size="15" fill="#2c2114">${escapar(item.id)} · ${escapar(item.nome)} — ${escapar(item.papel)}</text>`,
      `<text x="84" y="${y + 38}" font-family="monospace" font-size="11.5" fill="#6b5836">validade ${item.validade} · estado ${item.estado} · impressão ${item.impressaoDigital.slice(0, 16)}…</text>`,
      `<g transform="rotate(-5 ${largura - 130} ${y + 20})">` +
        `<rect x="${largura - 216}" y="${y + 2}" width="172" height="36" fill="none" stroke="${cor}" stroke-width="2.5" rx="4"/>` +
        `<text x="${largura - 130}" y="${y + 26}" font-family="monospace" font-size="16" font-weight="bold" letter-spacing="2" fill="${cor}" text-anchor="middle">${TEXTO_CARIMBO[item.veredito]}</text></g>`,
    );
  });
  linhas.push(
    `<circle cx="${largura - 66}" cy="${altura - 62}" r="30" fill="none" stroke="#c9a227" stroke-width="2.5"/>`,
    `<circle cx="${largura - 66}" cy="${altura - 62}" r="23" fill="none" stroke="#c9a227" stroke-width="1"/>`,
    `<text x="${largura - 66}" y="${altura - 58}" font-family="Georgia,serif" font-size="11" fill="#8a6d1c" text-anchor="middle">ARA 937</text>`,
    `<text x="84" y="${altura - 30}" font-family="monospace" font-size="11" fill="#6b5836">revogações: ${r.revogacoes.join(", ") || "nenhuma"} · impressão = SHA-256 canônico · assinatura simulada (HMAC, chave pública)</text>`,
    `</svg>`,
  );
  return linhas.join("\n") + "\n";
}
