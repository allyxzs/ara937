import { readFileSync, writeFileSync } from "node:fs";
import { verificarRegistro, AVISO_SIMULACAO } from "./identidade.ts";
import { imprimirResultado, resultadoDemo } from "./demo.ts";
import { graficoSvg } from "./grafico.ts";
import { servir, PORTA_PADRAO } from "./servidor.ts";

const VERSAO = "1.0.0";
const AJUDA = `ARA 937 — Identidade de Agentes (cartório de registro)
Quem é cada agente, provado e verificável — no livro local: registro
de identidades fictícias, impressão digital SHA-256, assinatura
SIMULADA, verificação e revogação. Sem rede, sem nuvem.

${AVISO_SIMULACAO}

Uso:
  ./bin/ara937 demo                        livro fictício da demonstração
  ./bin/ara937 verificar exemplo/registro.json
                                           confere um livro (JSON) e carimba
                                           cada credencial apresentada
  ./bin/ara937 grafico [arquivo]           página do livro em SVG (padrão: stdout)
  ./bin/ara937 serve [--porta N]           cartório web em 127.0.0.1:9370
  ./bin/ara937 --version                   versão
  ./bin/ara937 --help                      esta ajuda

Formato do livro (veja exemplo/registro.json):
  {"dataReferencia":"2026-12-16",
   "identidades":[{"id":"AGT-001","nome":"...","papel":"...",
     "emissor":"...","validade":"2027-06-30","estado":"ativo"}],
   "revogacoes":["AGT-003"],
   "credenciaisApresentadas":[{"id":"AGT-001",...,
     "impressaoDigital":"<sha256 hex>","assinatura":"<hmac hex>"}]}
  Sem "credenciaisApresentadas", uma credencial é emitida na hora
  para cada identidade do livro.
`;

function main(args: string[]): number {
  const [comando, ...resto] = args;
  try {
    switch (comando) {
      case undefined:
      case "--help":
      case "-h":
      case "help":
      case "ajuda":
        console.log(AJUDA);
        return 0;
      case "--version":
      case "version":
        console.log(`ara937 ${VERSAO}`);
        return 0;
      case "demo":
        imprimirResultado(resultadoDemo());
        return 0;
      case "verificar": {
        if (!resto[0]) throw new Error("uso: verificar exemplo/registro.json");
        const registro = JSON.parse(readFileSync(resto[0], "utf-8")) as unknown;
        imprimirResultado(verificarRegistro(registro));
        return 0;
      }
      case "grafico": {
        const svg = graficoSvg();
        if (resto[0]) writeFileSync(resto[0], svg);
        else process.stdout.write(svg);
        return 0;
      }
      case "serve": {
        let porta = PORTA_PADRAO;
        for (let i = 0; i < resto.length; i++) {
          if (resto[i] === "--porta" && resto[i + 1]) {
            porta = Number(resto[i + 1]);
            if (!Number.isInteger(porta) || porta <= 0) throw new Error(`porta inválida: ${resto[i + 1]}`);
            i++;
          } else {
            throw new Error(`argumento desconhecido: ${resto[i]}`);
          }
        }
        servir(porta);
        return 0;
      }
      default:
        throw new Error(`comando desconhecido: ${comando} (tente --help)`);
    }
  } catch (e) {
    console.error(`erro: ${e instanceof Error ? e.message : String(e)}`);
    return 1;
  }
}

process.exitCode = main(process.argv.slice(2));
