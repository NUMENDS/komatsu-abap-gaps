# Integration Suite

MCP local (`@numends/mcp-integration-suite`) da capability **Cloud Integration**. Roda por STDIO. As tools operam o tenant ao vivo (OAuth2 ou basic auth) e leem exemplos locais.

O diagrama PNG do iFlow de origem não entrou: dependia de browser headless, fora da stack do monorepo. `get_docs` e `search_docs` leem um snapshot markdown em `resources/docs` (não versionado).

## Instalação local

```bash
cd mcps/integration-suite
yarn install
yarn build
```

No `~/.cursor/mcp.json`, aponte para o `dist/index.js` absoluto:

```json
{
  "mcpServers": {
    "cpi": {
      "command": "node",
      "args": ["/caminho/absoluto/numen-mcps/mcps/integration-suite/dist/index.js"],
      "env": {
        "CPI_BASE_URL": "https://<tenant>.it-cpi.cfapps.eu10.hana.ondemand.com",
        "CPI_TOKEN_URL": "https://<tenant>.authentication.eu10.hana.ondemand.com/oauth/token",
        "CPI_CLIENT_ID": "<clientid plano api>",
        "CPI_CLIENT_SECRET": "<secret plano api>",
        "CPI_ENV": "development",
        "CPI_RUNTIME_BASE_URL": "https://<tenant>-rt.it-cpi.cfapps.eu10.hana.ondemand.com",
        "CPI_RUNTIME_CLIENT_ID": "<clientid plano integration-flow>",
        "CPI_RUNTIME_CLIENT_SECRET": "<secret plano integration-flow>"
      }
    }
  }
}
```

`CPI_RUNTIME_*` só é obrigatório para `send_http_message`. Cada variável `CPI_*` aceita o alias `IS_*`. `CPI_BASE_URL` pode incluir ou não o sufixo `/api/v1`.

Mutação com `CPI_ENV=production` exige `allowProduction: true` na chamada. O mesmo vale para `send_http_message` e `run_iflow_test_cases`.

## Tools

| Tool | O que faz |
|------|-----------|
| `list_packages` / `get_package` / `create_package` | Pacotes |
| `list_iflows` / `get_iflow` / `create_empty_iflow` / `update_iflow` | Conteúdo do iFlow (bundle) |
| `get_iflow_configurations` / `get_iflow_endpoints` / `deploy_iflow` / `get_deploy_error` | Parâmetros, endpoints e deploy |
| `list_message_mappings` / `get_message_mapping` / `create_empty_mapping` / `update_message_mapping` / `deploy_message_mapping` | Message mapping standalone |
| `create_mapping_test_iflow` | Recria o iFlow `if_echo_mapping` |
| `get_messages` / `count_messages` | Message Processing Log |
| `send_http_message` | POST/GET no endpoint runtime. Em produção exige `allowProduction: true` |
| `review_iflow` | Revisão estática do bundle (id ou pasta/zip local) |
| `run_iflow_test_cases` | Casos HTTP + confirmação no MPL. Em produção exige `allowProduction: true` |
| `get_audit_log` | Lê o JSONL local de auditoria |
| `discover_packages` | Catálogo local do Discover |
| `list_iflow_examples` / `get_iflow_example` | Exemplos de iFlow |
| `list_mapping_examples` / `get_mapping_example` | Exemplos de mapping |
| `get_docs` / `search_docs` | Snapshot em `resources/docs` |

Nomes antigos do servidor de origem (`packages`, `get-iflow`, `send-http-message`, …) viraram snake_case. O comportamento de cada uma foi mantido.

## Governança e segurança

Escrita desligada por padrão. `CPI_WRITE_ENABLED=true` (alias `IS_WRITE_ENABLED`) libera as tools que criam, atualizam ou fazem deploy. Com a variável ausente ou falsa, a chamada é recusada e entra no audit log.

Aprovação humana configurável. `CPI_APPROVAL_REQUIRED` (alias `IS_APPROVAL_REQUIRED`) vem ligada por padrão e só desliga com `false` ou `0`. Desligada, as tools de escrita executam direto, sem elicitation e sem token, mas continuam passando por `CPI_WRITE_ENABLED` e pelo guard de produção, e o audit grava `approval_mode` `disabled` sem `approved_by`. Em `CPI_ENV=production` a aprovação é sempre exigida: a variável é ignorada e o servidor avisa no stderr na inicialização.

Aprovação em duas etapas. O SDK (`@modelcontextprotocol/sdk` 1.32) pede a confirmação ao usuário com `elicitInput` (formulário: resumo da mudança e o nome de quem aprova) quando o cliente anuncia elicitation, inclusive o formato vazio do protocolo 2025-06-18, que o SDK trata como form. O texto traz a linha de tenant e ambiente, a ação em uma frase e, por arquivo, o nome com a contagem de linhas adicionadas e removidas (sem o diff completo, até ~1.500 caracteres). A mudança só roda se a pessoa aceitar. O audit grava `approval_mode` `elicitation`.

Se o cliente não suportar elicitation, a primeira chamada devolve o resumo e um `approval_token` de uso único, válido por 10 minutos. A resposta tem `summary` com o diff completo (JSON, lido pelo agente) e `overview` com o resumo curto. A segunda chamada precisa desse token e de `approved_by`. O audit grava `approval_mode` `token`. Nesse modo o nome vem de quem chama a tool: a trava humana é a confirmação de ferramenta do cliente. No Cursor, deixe o auto-run desligado para as tools de escrita.

Deploy e chamada HTTP (`send_http_message`, `run_iflow_test_cases`) em `CPI_ENV=production` continuam exigindo `allowProduction: true`. A recusa também vai para o audit.

Auditoria em JSONL: data, tool, tenant, artefato, `approved_by`, resultado (`refused`, `proposed`, `executed`, `failed`) e `approval_mode` quando houve aprovação. `failed` registra a execução aprovada que lançou erro, com o motivo passando pela máscara de segredos. Caminho padrão `~/.numen/mcp-integration-suite/audit.jsonl`, ou `CPI_AUDIT_LOG_PATH`. `get_audit_log` filtra por `from`, `to` e `artifact`. O arquivo não guarda senha, token de API nem o corpo dos arquivos.

`get_iflow_configurations` e a revisão mascaram valor de parâmetro cujo nome contém password, secret, token, credential ou termina em key. O valor aparece como `***`. A regra de credencial literal do `review_iflow` mostra só a localização e `***`.

O cenário da demo está em `demo/northwind-swapi`.
