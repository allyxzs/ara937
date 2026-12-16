# ARA 937 — Identidade de Agentes

![demo do cartório](assets/demo.gif)

<p align="center"><img src="assets/logo.svg" width="120" alt="logo ARA 937 — livro de registro com carimbo e selo"></p>

> **Quem é cada agente, provado e verificável — no livro do cartório local.**
> Registro de identidades fictícias, impressão digital SHA-256, assinatura
> simulada, verificação com carimbo e lista de revogação. Sem rede, sem nuvem.

> ⚠ **SIMULAÇÃO ROTULADA:** a "assinatura" é um brinquedo — HMAC-SHA256 com
> uma chave de demonstração fixa e **pública** (está no código-fonte, qualquer
> pessoa pode forjá-la). Isto **não é criptografia real de identidade, não
> prova quem alguém é** e não deve ser usado para autenticar pessoas, agentes
> ou documentos. Serve para estudar, nesta máquina, o fluxo completo
> registro → credencial → verificação → revogação.

## O que faz

- **Livro de registro local** (JSON): cada identidade fictícia tem `id`,
  `nome`, `papel`, `emissor`, `validade` e `estado` (`ativo`/`revogado`),
  mais uma lista de `revogacoes` e a `dataReferencia` fixa da conferência.
- **Impressão digital**: SHA-256 (stdlib `node:crypto`) da forma canônica dos
  campos (`ara937-identidade/v1` + um campo por linha). Mudar qualquer campo
  muda a impressão.
- **Assinatura simulada**: HMAC-SHA256 da impressão com a chave pública de
  brinquedo `chave-de-brinquedo-ara937-publica-nao-e-segredo` — rotulada como
  simulação na CLI, na página, na API e aqui.
- **Verificação de credencial apresentada**: confere impressão recalculada,
  assinatura simulada, divergência contra o livro, revogação (estado ou
  lista) e validade contra a data de referência. Veredito com carimbo:
  **REGISTRADO** (válido), **EXPIRADO**, **REVOGADO** ou **ADULTERADO**,
  sempre com os motivos por extenso. Prioridade:
  adulterado > revogado > expirado > válido.
- **Cartório web** em `127.0.0.1:9370`: livro encadernado em couro verde,
  páginas pautadas com margem vermelha, fichas de identidade, carimbos e
  selo dourado. Dá para alterar um campo da ficha e ver o carimbo virar
  ADULTERADO na hora.

## Exemplo conferido (saída real da demo)

O livro da demonstração tem seis agentes fictícios: três íntegros, uma
revogada, um expirado e uma credencial adulterada de propósito (papel
trocado depois da emissão, impressão antiga mantida).

```text
ARA 937 — Identidade de Agentes (cartório de registro)
SIMULAÇÃO: assinatura de brinquedo com chave pública de demonstração — não é criptografia real de identidade e não prova quem alguém é.

data_referencia: 2026-12-16
resumo: valido=3 expirado=1 revogado=1 adulterado=1 total=6

[AGT-001] Aurora (fictícia) — pesquisadora (Cartório ARA (fictício))
    veredito: VALIDO · carimbo: REGISTRADO · validade: 2027-06-30 · estado: ativo
    impressao: b2c0451ce0f342c6…
    motivo: impressão, assinatura simulada, validade e estado conferem com o livro
[AGT-002] Bento (fictício) — arquivista (Cartório ARA (fictício))
    veredito: VALIDO · carimbo: REGISTRADO · validade: 2027-01-15 · estado: ativo
    impressao: 967acd289fe1216c…
    motivo: impressão, assinatura simulada, validade e estado conferem com o livro
[AGT-003] Cora (fictícia) — mensageira (Cartório ARA (fictício))
    veredito: REVOGADO · carimbo: REVOGADO · validade: 2027-03-01 · estado: revogado
    impressao: 09b7b92394e9f984…
    motivo: identidade consta como revogada no livro/lista de revogação
[AGT-004] Dario (fictício) — vigia (Cartório ARA (fictício))
    veredito: EXPIRADO · carimbo: EXPIRADO · validade: 2026-01-31 · estado: ativo
    impressao: 90ad800931f43850…
    motivo: validade 2026-01-31 anterior à data de referência 2026-12-16
[AGT-005] Elisa (fictícia) — administradora (Cartório ARA (fictício))
    veredito: ADULTERADO · carimbo: ADULTERADO · validade: 2027-09-09 · estado: ativo
    impressao: 729264205b0a9702…
    motivo: impressão digital não bate com os campos apresentados
    motivo: campo 'papel' difere do livro: apresentado "administradora", registrado "cartógrafa"
[AGT-006] Fábio (fictício) — tradutor (Cartório ARA (fictício))
    veredito: VALIDO · carimbo: REGISTRADO · validade: 2027-12-01 · estado: ativo
    impressao: f1eb043c5f316649…
    motivo: impressão, assinatura simulada, validade e estado conferem com o livro

revogacoes: AGT-003
```

![print do cartório](assets/print.png)

![página do livro de registro](assets/grafico.svg)

## Como rodar

Requer Node 22+ (type stripping nativo). Zero dependências, sem build.

```sh
./bin/ara937 demo                            # livro fictício da demonstração
./bin/ara937 verificar exemplo/registro.json # confere um livro seu (JSON)
./bin/ara937 grafico assets/grafico.svg      # página do livro em SVG
./bin/ara937 serve                           # cartório em http://127.0.0.1:9370
./bin/ara937 --help
make test                                    # testes (node --test)
make check                                   # testes + gráfico (diff) + demo + exemplo
```

### Formato do livro

Veja `exemplo/registro.json` (o mesmo livro da demo, com as impressões e
assinaturas simuladas reais):

```json
{
  "dataReferencia": "2026-12-16",
  "identidades": [
    {"id": "AGT-001", "nome": "Aurora (fictícia)", "papel": "pesquisadora",
     "emissor": "Cartório ARA (fictício)", "validade": "2027-06-30", "estado": "ativo"}
  ],
  "revogacoes": ["AGT-003"],
  "credenciaisApresentadas": [
    {"id": "AGT-001", "nome": "Aurora (fictícia)", "papel": "pesquisadora",
     "emissor": "Cartório ARA (fictício)", "validade": "2027-06-30",
     "impressaoDigital": "<sha256 hex>", "assinatura": "<hmac hex>"}
  ]
}
```

Sem `credenciaisApresentadas`, uma credencial é emitida na hora para cada
identidade do livro e conferida em seguida.

## API JSON (só 127.0.0.1:9370)

| Rota | Descrição |
|---|---|
| `GET /` | cartório web (livro, fichas e carimbos) |
| `GET /api/health` | `{"ok":true,"status":"ok","agente":"ara937","nome":"Identidade de Agentes","porta":9370,"simulacao":true,...}` |
| `GET /api/demo` | resultado completo da demonstração (resumo, revogações, fichas) |
| `POST /api/verificar` | `{"registro": {...}}` confere um livro inteiro; `{"credencial": {...}}` confere uma ficha contra o livro da demonstração |

Toda resposta carrega `"simulacao": true` e o aviso de que a assinatura é
de brinquedo e não prova identidade real.

## Testes

`node --test tests/*.test.ts` — 14 testes: impressão estável e sensível a
campo, assinatura simulada, os quatro vereditos (válido, expirado, revogado,
adulterado por campo/assinatura/id desconhecido), prioridade revogado >
expirado, emissão automática, livro inválido (duplicada, estado, datas),
servidor (health, página, demo, POST, 400/404) e gráfico determinístico.

## Privacidade

Tudo roda nesta máquina: servidor só em `127.0.0.1`, sem rede externa, sem
CDN, sem telemetria, zero dependências — só a biblioteca padrão do Node
(`node:crypto` para SHA-256/HMAC). As identidades da demo e do exemplo são
fictícias e rotuladas como tal; nenhum dado sai do seu computador.

## Ressalva honesta

A assinatura é **simulada de propósito**: a chave é pública e fixa, então
qualquer pessoa pode produzir uma credencial que "confere". O valor da
ferramenta é didático e organizacional — o fluxo de registro, impressão
canônica, verificação com motivos e revogação —, não probatório. Para
identidade de verdade, use criptografia assimétrica com chaves privadas
guardadas de verdade (ex.: Ed25519) e uma autoridade em quem você confie;
este cartório de brinquedo não substitui nada disso.

## Licença

MIT — Copyright (c) 2026 allyxzs. Veja `LICENSE`.
