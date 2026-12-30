# tools

| # | Cenário | Resultado esperado |
|---|---------|--------------------|
| 1 | OData quote, unwrap, snippet | Strings escapadas e envelope `d` aberto |
| 2 | Filtro MPL e bump de versão | Cláusulas OData; `1.2.3` vira `1.2.4` |
| 3 | URL de endpoint REST/AS2/SOAP | Prefixo de protocolo; protocolo desconhecido vira string vazia |
| 4 | Guarda de produção e escrita | Produção bloqueia sem `allowProduction`; dev com escrita ligada passa; escrita desligada bloqueia |
| 5 | Cliente: token, CSRF, 401, 403, basic, deploy, MPL | HTTP fake, sem vazar secret na mensagem de auth |
| 6 | Workspace zip | Round-trip e rejeição de `../` |
| 7 | Catálogo local | Exemplos e Discover; sem snapshot a busca falha, com snapshot devolve texto |
| 8 | Runtime HTTP | Token cacheado; 401/503 tratados; `throwOnServerError: false` devolve o 500 com status, corpo e header do MPL; sem a flag continua lançando |
| 9 | Handlers | Leitura delega ao client; mutação em prod volta `isError`; deploy em prod só executa com token |
| 10 | Gate de aprovação | Escrita off recusa; elicitation aceita ou recusa; token de uso único; HTTP em prod exige `allowProduction`; execução aprovada que lança erro grava `failed` com motivo mascarado; resumo começa por host e ambiente (ou `⚠ PRODUÇÃO — <host>`) |
| 11 | Audit log | Filtro por dia e artefato |
| 12 | Segredos | Parâmetro `Password` e texto `password =` viram `***` |
| 13 | `review_iflow` | Ver `review-iflow/scenarios-overview.md` |
| 14 | `run_iflow_test_cases` | MPL correlacionado por `SAP_MessageProcessingLogID` ou polling por `LogStart` sem reutilizar MPL; duração por `LogEnd - LogStart` (OData e ISO); MPL ausente vira "não encontrado" e só falha se `exception` era esperada; caso ok e caso de exceção; prod sem confirmação recusa; sucesso + caso que devolve 500 avaliados juntos (o 500 passa com `exception: true` e todos os envios usam `throwOnServerError: false`); chamada que lança falha só o próprio caso e o seguinte continua sendo julgado |
| 15 | Resumo da mudança | Contagem de linhas por arquivo no `overview`; diff completo só no `full`; remoção de valor mascarado marca "credencial fixa removida" |
| 16 | Layout do iFlow | `layoutIflow` reorganiza só o diagrama; a seta do sender sai na altura do Start; exception subprocess e local process deixam 30 px de título; `format_iflow_layout` recusa com escrita off e o resumo conta caixas e setas; `autoLayout` avisa que o layout será reorganizado |
