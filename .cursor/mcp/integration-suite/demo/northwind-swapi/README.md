# Demo — Northwind + SWAPI

iFlow de propósito ruim, **real**: importa, faz deploy e funciona. Busca clientes na Northwind
(`https://services.odata.org/V4/Northwind/Northwind.svc`) e enriquece com um personagem da SWAPI
(`https://swapi.dev/api/people/1`). Não há credencial real neste diretório.

O `bundle/` é o export do tenant DEV (`ZZ_DEMO_CURADORIA` / `northwind-swapi`), baixado com
`get_iflow`. Não edite à mão: altere no tenant e reexporte.

## Fluxo

Sender HTTPS `POST /http/northwind-swapi` (CSRF desligado) → Set Header (Groovy) → Read Request
(Groovy) → Request Reply HTTP GET Northwind → Enrich (Groovy, chama a SWAPI) → End.

Resposta: `{"customer": {...}, "character": {...}}`. Payload vazio cai em `FAILED` no Read Request,
sem tratamento.

## O que o bundle viola

- Sem Exception Subprocess.
- HTTP para a Northwind sem `httpRequestTimeout`, e o Groovy da SWAPI sem `setConnectTimeout`/`setReadTimeout`.
- `set-header.groovy` só grava header e property (deveria ser Content Modifier).
- URL, host e senha literais no Groovy e no `.iflw`.
- `messageLogFactory` com attachment do body.
- `getBody(String)`.
- `enrich.groovy` e `enrich-copy.groovy` são o mesmo script.

## Roteiro

1. No `mcp.json`, deixe `CPI_WRITE_ENABLED=true`. Em produção, `CPI_ENV=production`.
2. `review_iflow` com `bundlePath` apontando para `demo/northwind-swapi/bundle` (ou `iflowId=northwind-swapi`).
3. O agente propõe a correção. Se o cliente suportar elicitation, confirme no formulário e informe seu nome. Se não suportar, a tool devolve `approval_token`: chame de novo com esse token e `approved_by`. No Cursor, deixe o auto-run desligado para as tools de escrita.
4. `update_iflow` aplica a correção só depois da aprovação. `deploy_iflow` em produção ainda pede `allowProduction: true`.
5. `run_iflow_test_cases` com o conteúdo de `test-cases.json`. O endpoint precisa ser o path (`/http/...`), sem CSRF. Fora de produção essa tool não pede o gate de escrita; em produção pede `allowProduction: true`.
6. `get_audit_log` filtrando `artifact` = `northwind-swapi`.

A SWAPI pública oscila. A revisão local não depende dela. POST com CSRF não é suportado por `send_http_message`.

## Limitação conhecida

`run_iflow_test_cases` não consegue avaliar o caso de erro: o cliente de runtime do MCP lança exceção
em HTTP ≥ 500 antes de julgar o caso, então a execução com os dois casos aborta. Rode o caso de sucesso
sozinho e confira o caso inválido com `send_http_message` (retorna `HTTP 500`) e `get_messages`
(`Status: FAILED` em `read-request.groovy`).
