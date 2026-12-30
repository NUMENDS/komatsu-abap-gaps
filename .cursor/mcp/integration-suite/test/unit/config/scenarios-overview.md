# tenant-config

| # | Cenário | Resultado esperado |
|---|---------|--------------------|
| 1 | OAuth com `CPI_BASE_URL` terminando em `/api/v1/` | Base sem sufixo, env `development` |
| 2 | Aliases `IS_*`, runtime e `production` | Credencial runtime lida |
| 3 | Só `CPI_USER` / `CPI_PASSWORD` | Basic auth aceito |
| 4 | Sem base URL | `ConfigError` |
| 5 | OAuth incompleto | `ConfigError` |
| 6 | `CPI_ENV` inválido | `ConfigError` |
| 7 | Runtime pedido sem `CPI_RUNTIME_*` | `ConfigError` |
| 8 | Sem `CPI_WRITE_ENABLED` | `writeEnabled` falso e caminho padrão do audit |
| 9 | `IS_WRITE_ENABLED` e `IS_AUDIT_LOG_PATH` | Escrita ligada e caminho informado |
