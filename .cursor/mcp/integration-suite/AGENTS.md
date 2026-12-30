# AGENTS.md — integration-suite

MCP de operações da capability Cloud Integration do SAP Integration Suite. Transporte STDIO. HTTP só de saída, isolado no `cpi-client` (OData) e no `runtime-http-client` (sender `/http`). Zip e disco ficam no `bundle-workspace`. Tools não chamam `fetch` nem `fs`.

Padrões globais: [`../../AGENTS.md`](../../AGENTS.md).

## Credenciais

- Design time: `CPI_BASE_URL`, `CPI_TOKEN_URL`, `CPI_CLIENT_ID`, `CPI_CLIENT_SECRET`. Aliases `IS_*`. Basic auth opcional com `CPI_USER` e `CPI_PASSWORD` quando OAuth não está completo.
- Runtime (`send_http_message`): `CPI_RUNTIME_CLIENT_ID` e `CPI_RUNTIME_CLIENT_SECRET`. Host opcional `CPI_RUNTIME_BASE_URL` (default = `CPI_BASE_URL`).
- `CPI_ENV=production` bloqueia tool mutante, `send_http_message` e `run_iflow_test_cases` sem `allowProduction: true`.
- `CPI_WRITE_ENABLED` padrão falso. Tools de escrita passam por `assertMutationAllowed` e só executam depois de elicitation no cliente, ou de `approval_token` + `approved_by` quando o cliente não anuncia elicitation.
- `CPI_APPROVAL_REQUIRED` padrão verdadeiro; desliga só com `false` ou `0`. Desligada, a escrita executa direto e audita `approval_mode` `disabled`. Em `CPI_ENV=production` a aprovação é sempre exigida (variável ignorada, aviso no stderr).
- Audit JSONL em `CPI_AUDIT_LOG_PATH` (padrão `~/.numen/mcp-integration-suite/audit.jsonl`). Não gravar segredo nesse arquivo.

## Don'ts

- Não logar client secret nem password.
- Não baixar o bundle por outro caminho que não o `cpi-client`.
- Não colocar Puppeteer de volta: diagrama PNG ficou de fora do port.
