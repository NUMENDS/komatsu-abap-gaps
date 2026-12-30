# review_iflow

Os testes da regra `layout` leem `demo/northwind-swapi`. Os demais não.

| # | Arquivo | Cenário | Resultado esperado |
|---|---------|---------|--------------------|
| 1 | rules/exception-subprocess.test.ts | iFlow sem Exception Subprocess; subprocesso sem log; subprocesso com `log.error` | Bloqueante nos dois primeiros; o terceiro passa |
| 2 | rules/external-timeout.test.ts | HTTP no `.iflw` e `new URL` no Groovy, com e sem timeout | Bloqueante sem timeout; passa com timeout explícito |
| 3 | rules/trivial-groovy.test.ts | Script que só seta header/property; o mesmo script com `new URL` | Sugestão só no script trivial |
| 4 | rules/externalized-config.test.ts | Senha literal, senha que é uma URL, URL pública e `{{Password}}`; trecho real do export do tenant (`targetNamespace` e `accessControlAllowCredentials=false`); `servicePassword` literal junto de `accessControlAllowOrigins`; `token`/`apiKey`/`Secret` com `true`, `42` e vazio; `xmlns:custom` | O literal não aparece; achar `***`; URL pública visível; parâmetro externalizado sem achado de credencial; só o `targetNamespace`/`accessControlAllowCredentials` ignorados, sem varrer a propriedade seguinte; valor booleano, numérico e vazio sem achado; URL em atributo de namespace ignorada e URL em texto de elemento mantida |
| 5 | rules/payload-log.test.ts | `messageLogFactory` ativo e o mesmo texto comentado | Bloqueante só no ativo |
| 6 | rules/body-as-string.test.ts | `getBody(String)`, `getBody(java.lang.String.class)`, `getBody(InputStream)` | Alerta nas duas leituras em String; stream passa |
| 7 | rules/duplicate-script.test.ts | Dois Groovy iguais e dois diferentes | Alerta só no par igual |
| 8 | review-iflow.test.ts | Pasta local, id baixado, argumentos inválidos | Relatório com nota; erro quando falta o caminho ou vêm os dois |
| 9 | rules/layout.test.ts | Bundle da demo antes e depois do layout | Sugestão para seta que cruza passo; 20 achados no total; depois do layout a regra não acha nada |
