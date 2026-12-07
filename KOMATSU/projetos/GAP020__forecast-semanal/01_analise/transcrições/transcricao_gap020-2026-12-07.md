# GAP020 — 2026-12-07
_Exported on 12/7/2026 at 18:07:42 GMT-3 from Cursor (/adeus)_

---

## Chat `bf2e1239-574e-48dd-910b-caf3871c22a0`

---

**User**

gap init

---

**Cursor**

Ôôô, olha quem chegou. Vou abrir o início do GAP e ver como o fluxo pede pra começar.

---

**Cursor**

Wizard aberto. Escolhe **Novo GAP** ou **Continuar GAP** na tela.

---

**User**

Lista de épicos solicitada pelo Factory Wizard:

{
  "type": "komatsu_factory_wizard_submission",
  "action": "list_assigned_epics",
  "readOnly": true,
  "instruction": "Consulte somente os épicos Jira atribuídos ao usuário autenticado (use currentUser() ou equivalente, sem buscar pelo nome). Retorne todas as correspondências como workflow.jiraEpics, incluindo issueType retornado pela API; retorne [] se não houver épicos. Itens sem tipo confirmado nunca devem ser tratados como épicos. Não crie, edite, atribua, comente ou altere issues. Reabra open_factory_wizard preservando modo, gapId, fase, arquivos selecionados e demais dados atuais. Esta consulta já foi feita neste processo: não a repita ao reabrir ou ao enviar a especificação."
}

---

**Cursor**

A interface pediu os épicos atribuídos a você. Vou consultar o Jira só em leitura e reabrir o wizard com o que voltar.

---

**Cursor**

A consulta trouxe 13 épicos do tipo Epic. Vou devolver essa lista ao wizard, no mesmo ponto em que você estava.

---

**Cursor**

O wizard voltou com 13 épicos do tipo Epic atribuídos a você. Escolhe o épico e segue com a especificação.

O conector do Jira que esta sessão usa está no endpoint antigo e sai do ar em 1º de março de 2027. Atualize a configuração do MCP para `https://mcp.atlassian.com/v2/mcp`. O guia está em [como migrar do Rovo MCP v1 para o v2](https://support.atlassian.com/atlassian-ai-gateway/docs/how-to-upgrade-from-atlassian-rovo-mcp-v1-to-atlassian-rovo-mcp-v2/).

---

**User**

O épico que vou trabalhar é do link https://b2rise.atlassian.net/browse/KS-8 . atualize para mim, por favor

---

**Cursor**

O KS-8 já veio na lista. Vou ver como o wizard marca o épico escolhido e deixar esse selecionado, sem consultar o Jira de novo.

---

**Cursor**

O KS-8 já está na lista, confirmado como Epic. O seletor da tela não recebe a escolha pelo chat, então vou fazer o wizard abrir já com ele marcado.

---

**Cursor**

A interface foi recompilada. Vou reabrir o wizard já com o KS-8 indicado.

---

**Cursor**

O KS-8 ficou indicado no wizard: épico do GAP-020, tipo Epic, status Em Definição Técnica. Se o seletor ainda mostrar "Não vincular agora", escolha a primeira opção, KS-8, e siga com a especificação.

---

**User**

Dados enviados pelo Factory Wizard:

{
  "type": "komatsu_factory_wizard_intake",
  "mode": "new",
  "gapId": null,
  "primarySpecPath": "KOMATSU/EF/.factory-wizard-staging/c091b73f-0888-4575-863b-6e31c2d660a0/EF_GAP-020_v1.docx",
  "technicalSpecPath": null,
  "supportingDocumentPaths": [],
  "selectedEpicKey": "KS-8",
  "selectedEpic": {
    "key": "KS-8",
    "id": "60343",
    "summary": "[MM] GAP-020: Solução de comunicação com os fornecedores para acompanhamento dos pedidos (forecast nacionais/EDI importados)",
    "issueType": "Epic",
    "url": "https://b2rise.atlassian.net/browse/KS-8"
  },
  "replaceDocuments": false,
  "replaceEpic": false,
  "action": "start_intake",
  "instruction": "Siga AGENTS.md e as skills existentes. Para validar um épico escolhido, use o issueType já retornado em workflow.jiraEpics; não repita consultas Jira para um épico já validado. Não consulte o Jira ao selecionar ou enviar especificação. A única consulta permitida neste processo é a listagem de épicos atribuídos disparada uma vez pela interface após “Novo GAP” ou “Trocar épico relacionado”. Apresente problemas como validationMessages no workflow e não avance enquanto houver bloqueadores. Na análise, reporte somente definições rastreáveis à especificação; transforme lacunas e ambiguidades em perguntas sem inferir valores. O envio não aprova o plano nem autoriza gravação no Jira. Para GAP novo, depois que o kickoff criar a pasta e o gapId estiver confirmado, grave a referência local do épico escolhido usando save_factory_jira_reference (isso só altera jira-reference.json, não o Jira). Ao terminar, reabra open_factory_wizard preservando workflow.jiraEpics e os dados atuais da fase; não consulte novamente o Jira ao reabrir."
}

---

**Cursor**

A especificação do GAP-020 chegou com o épico KS-8. Vou ler o fluxo de objeto novo e a EF antes de abrir o GAP.

---

**Cursor**

A EF é de um GAP novo. Vou extrair o documento e o padrão do workbook antes de registrar o intake.

---

**Cursor**

O GAP020 foi aberto na análise. A EF é desenvolvimento novo, e há decisões que travam o plano. Vou gravar a pasta, a referência do KS-8 e as perguntas.

---

**Cursor**

O GAP020 está na análise, com o KS-8 gravado só como referência local. O plano não fecha: responda as sete perguntas no wizard, começando pelo sistema.

---

**User**

Respostas da análise enviadas pelo Factory Wizard:

{
  "type": "komatsu_factory_wizard_submission",
  "gapId": "GAP020",
  "action": "submit_analysis_answers",
  "answers": {
    "q1": "KOMATSU_DS4_100",
    "q2": "Vamos manter a ideia da SM30 assim como indica a spec",
    "q3": "Custom fields, sem append",
    "q4": "Utilize o que está previso no workbook. Encontrei-o na pasta /KOMATSU/_workbook/",
    "q5": "SpreadsheetML XML 2003",
    "q6": "DS4K900805",
    "q7": "Ainda não há cenários de teste no client 100. Analise se possui no client 110 e 130. Não crie nenhum cenário no 130, se for necessário, pode adicionar cenário no ambiente 110."
  },
  "changedAnswerIds": [
    "q1",
    "q2",
    "q3",
    "q4",
    "q5",
    "q6",
    "q7"
  ],
  "instruction": "Atualize somente as respostas listadas em answers nos artefatos do GAP pelo fluxo existente, preservando as demais respostas já registradas. Uma resposta vazia representa remoção explícita daquele valor. Continue a análise/plano sem complementar respostas por inferência. Quando o plano estiver pronto, reabra open_factory_wizard com phase=plan_review e planMarkdown."
}

---

**Cursor**

As respostas do GAP020 chegaram. Vou registrá-las como foram enviadas e seguir a análise no DS4 mandante 100, só lendo os mandantes 110 e 130.

---

**User**

Respostas da análise enviadas pelo Factory Wizard:

{
  "type": "komatsu_factory_wizard_submission",
  "gapId": "GAP020",
  "action": "submit_analysis_answers",
  "answers": {
    "q1": "KOMATSU_DS4_100",
    "q2": "Vamos manter a ideia da SM30 assim como indica a spec",
    "q3": "Custom fields, sem append",
    "q4": "Utilize o que está previso no workbook. Encontrei-o na pasta /KOMATSU/_workbook/",
    "q5": "SpreadsheetML XML 2003",
    "q6": "DS4K900805",
    "q7": "Ainda não há cenários de teste no client 100. Analise se possui no client 110 e 130. Não crie nenhum cenário no 130, se for necessário, pode adicionar cenário no ambiente 110."
  },
  "changedAnswerIds": [
    "q1",
    "q2",
    "q3",
    "q4",
    "q5",
    "q6",
    "q7"
  ],
  "instruction": "Atualize somente as respostas listadas em answers nos artefatos do GAP pelo fluxo existente, preservando as demais respostas já registradas. Uma resposta vazia representa remoção explícita daquele valor. Continue a análise/plano sem complementar respostas por inferência. Quando o plano estiver pronto, reabra open_factory_wizard com phase=plan_review e planMarkdown."
}

---

**Cursor**

O plano do GAP020 está no wizard para revisão. No 110 e no 130 não há pedido elegível, e a classe de mensagem ficou `ZMMM_FORECAST_SEM` porque o nome completo passa de 20 caracteres.

---

**User**

Aprovação explícita do plano registrada no Factory Wizard:

{
  "type": "komatsu_factory_wizard_submission",
  "gapId": "GAP020",
  "action": "approve_development_plan",
  "explicitApproval": true,
  "planPath": "KOMATSU/projetos/GAP020__forecast-semanal/01_analise/DEVELOPMENT_PLAN.md",
  "instruction": "O usuário aprovou explicitamente este plano pelo botão do wizard. Siga AGENTS.md: execute jira-story-sync antes da implementação e limite a sincronização ao escopo aprovado. Não altere status/responsáveis sem autorização."
}

---

**Cursor**

O plano do GAP020 foi aprovado. Vou sincronizar as histórias do KS-8 com esse escopo antes de criar qualquer objeto.

---

**Cursor**

O GAP020 está no épico [KS-8](https://b2rise.atlassian.net/browse/KS-8). O plano usado foi `KOMATSU/projetos/GAP020__forecast-semanal/01_analise/DEVELOPMENT_PLAN.md`.

Das issues do épico, uma foi analisada. Nenhuma história foi reutilizada nem atualizada. Uma foi criada: [KS-289](https://b2rise.atlassian.net/browse/KS-289), a consulta do forecast semanal e o arquivo por fornecedor. A tarefa [KS-25](https://b2rise.atlassian.net/browse/KS-25) (estimativa da fábrica, status Feito) ficou como estava: status e responsável não foram alterados. Não há conflito.

A referência ficou em `KOMATSU/projetos/GAP020__forecast-semanal/jira-reference.json`.

---

**User**

Crie todas as histórias e subtasks que são referente ao desenvolvimento conforme o @KOMATSU/projetos/GAP020__forecast-semanal/01_analise/DEVELOPMENT_PLAN.md

---

**Cursor**

O plano aprovado já tem a história KS-289. Vou ver o que falta no épico e abrir só as histórias e subtarefas de desenvolvimento que o plano ainda não cobre.

---

**Cursor**

O épico só tem a história KS-289 e a estimativa KS-25. Vou abrir as entregas de desenvolvimento que o plano separa e as subtarefas de cada uma, sem mexer em status nem responsável.

---

**Cursor**

O épico [KS-8](https://b2rise.atlassian.net/browse/KS-8) ficou com três histórias de desenvolvimento e onze subtarefas. A [KS-289](https://b2rise.atlassian.net/browse/KS-289) já existia e foi reutilizada. A [KS-25](https://b2rise.atlassian.net/browse/KS-25) não foi alterada. Status e responsável continuam como estavam.

**Histórias novas**

- [KS-290](https://b2rise.atlassian.net/browse/KS-290) — empresas, tipos de pedido e diretório (SM30)
- [KS-291](https://b2rise.atlassian.net/browse/KS-291) — Revisão, Rese e Recof no centro do produto

**Subtarefas da KS-290**

- [KS-292](https://b2rise.atlassian.net/browse/KS-292) `ZMMT_GAP020_EMP`
- [KS-293](https://b2rise.atlassian.net/browse/KS-293) `ZMMT_GAP020_TPO`
- [KS-294](https://b2rise.atlassian.net/browse/KS-294) `ZMMT_GAP020_AMB`

**Subtarefas da KS-291**

- [KS-295](https://b2rise.atlassian.net/browse/KS-295) Revisão
- [KS-296](https://b2rise.atlassian.net/browse/KS-296) Rese
- [KS-297](https://b2rise.atlassian.net/browse/KS-297) Recof

**Subtarefas da KS-289**

- [KS-298](https://b2rise.atlassian.net/browse/KS-298) classe de mensagens `ZMMM_FORECAST_SEM`
- [KS-299](https://b2rise.atlassian.net/browse/KS-299) tela, regras e ALV
- [KS-300](https://b2rise.atlassian.net/browse/KS-300) arquivo SpreadsheetML
- [KS-301](https://b2rise.atlassian.net/browse/KS-301) transação `ZMM_FORECAST_SEMANAL`
- [KS-302](https://b2rise.atlassian.net/browse/KS-302) testes, com massa só no mandante 110

A referência local está em `KOMATSU/projetos/GAP020__forecast-semanal/jira-reference.json`.

---

**User**

gap init

---

**Cursor**

Vou abrir o fluxo do GAP do jeito que o comando pede.

---

**Cursor**

O wizard está aberto na escolha inicial. Selecione um GAP existente ou comece um novo.

---

**User**

Ok, vamos prosseguir com o desenvolvimento

---

**Cursor**

O plano do GAP020 já está aprovado. Vou retomar o estágio de desenvolvimento a partir dele e dos objetos que ainda faltam criar.

---

**Cursor**

O plano já fixa pacote, request e a ordem dos objetos. Vou confirmar o sistema e os campos da especificação antes de gravar qualquer coisa no SAP.

---

**Cursor**

A especificação define os campos das três tabelas. Vou extrair isso e conferir o sistema antes de criar o primeiro objeto.

---

**Cursor**

Os campos de empresa, tipo de pedido e condição já têm elemento standard. Vou criar só os três que a especificação pede e que ainda não existem, e em seguida as tabelas.

---

**Cursor**

O idioma original do sistema ficou em português e os rótulos em inglês não gravaram. Vou salvar os textos nos dois idiomas.

---

**Cursor**

As três tabelas do forecast estão ativas na request `DS4K900805`: `ZMMT_GAP020_EMP`, `ZMMT_GAP020_TPO` e `ZMMT_GAP020_AMB`.

O diálogo da SM30 ainda não existe — a ferramenta não gera a visão de manutenção. `ZMME_DIR_PATH` e `ZMME_FORECAST_WKS` estão só em português. Sigo com a classe de mensagens e o programa.

---

**User**

Qual o nome do grupo de função que devo criar pra cada um conforme o workbook?

---

**Cursor**

A máscara do workbook para grupo de funções é `ZMMG_{DESC}`. Um grupo por tabela:

| Tabela | Grupo de funções |
|---|---|
| `ZMMT_GAP020_EMP` | `ZMMG_FORECAST_EMP` |
| `ZMMT_GAP020_TPO` | `ZMMG_FORECAST_TPO` |
| `ZMMT_GAP020_AMB` | `ZMMG_FORECAST_AMB` |

---

**User**

Qual a descricao para cada?

---

**Cursor**

Use a mesma descrição da tabela, em inglês:

| Grupo de funções | Descrição |
|---|---|
| `ZMMG_FORECAST_EMP` | Forecast code by company |
| `ZMMG_FORECAST_TPO` | Eligible purchase order types |
| `ZMMG_FORECAST_AMB` | Forecast directory, horizon and condition |

---

**User**

O que deve conter para cada input na tela em anexo?

---

**Cursor**

Nesta tela, para a `ZMMT_GAP020_TPO`, preencha assim:

| Campo | Valor |
|---|---|
| Grupo autorizações | `&NC&` |
| Grupo de funções | `ZMMG_FORECAST_TPO` |
| Pacote | `ZPKG_T3_MM_PURCHASE_ORDER` |
| Tipo de atualização | Nível único |
| Tela de síntese | `0100` |
| Tela individual | em branco |
| Rotina de registro | Rotina de registro standard |
| Código de ajuste | Ajustável automaticamente |

`S_TABU_NAM` e `S_TABU_DIS` são os objetos de autorização do diálogo. Não são campos para preencher.

Nas outras duas tabelas muda só o grupo de funções: `ZMMG_FORECAST_EMP` e `ZMMG_FORECAST_AMB`. O restante fica igual, inclusive a tela `0100`, porque cada grupo tem a sua numeração.

---

**User**

Não estou encontrando o grupo de função.

---

**Cursor**

O grupo ainda não existe no sistema: eu só indiquei o nome. Vou criar os três no pacote do GAP para a busca da tela encontrar.

---

**Cursor**

A busca não encontra o grupo porque ele ainda não existe. O nome era só a máscara do workbook.

Crie na SE37, em Ir para → Grupo de funções → Criar:

| Grupo | Texto breve |
|---|---|
| `ZMMG_FORECAST_TPO` | Eligible purchase order types |
| `ZMMG_FORECAST_EMP` | Forecast code by company |
| `ZMMG_FORECAST_AMB` | Forecast directory, horizon and condition |

Pacote `ZPKG_T3_MM_PURCHASE_ORDER`, request `DS4K900805`. Na tela do diálogo, digite o nome completo. A ajuda de pesquisa só lista grupo que já existe.

---

**User**

Cada nome deve ter ao menos 1 caracter a menos. Reescreva um nome adequado

---

**Cursor**

O nome fica três caracteres mais curto, trocando `FORECAST` por `FOREC`:

| Tabela | Grupo de funções |
|---|---|
| `ZMMT_GAP020_EMP` | `ZMMG_FOREC_EMP` |
| `ZMMT_GAP020_TPO` | `ZMMG_FOREC_TPO` |
| `ZMMT_GAP020_AMB` | `ZMMG_FOREC_AMB` |

A descrição de cada um continua a mesma.

---

**User**

Corrija estes erros antes

---

**Cursor**

A ativação parou porque os rótulos em português estão um caractere acima do comprimento gravado. Vou ajustar os dois elementos e ativar de novo.

---

**Cursor**

Os textos passam do comprimento gravado por um caractere. Vou alinhar o comprimento ao texto e ativar.

---

**User**

<available_subagent_types>
Available subagent_types and a quick description of what they do:
- generalPurpose: General-purpose agent for researching complex questions, searching for code, and executing multi-step tasks. Use when searching for a keyword or file and not confident you'll find the match quickly.
- explore: Fast agent specialized for exploring codebases. Use this when you need to quickly find files by patterns (eg. "src/components/**/*.tsx"), search code for keywords (eg. "API endpoints"), or answer questions about the codebase (eg. "how do API endpoints work?"). When calling this agent, specify the desired thoroughness level: "quick" for basic searches, "medium" for moderate exploration, or "very thorough" for comprehensive analysis across multiple locations and naming conventions.
- cursor-guide: Read Cursor product documentation to answer questions about how Cursor Desktop, IDE, CLI, Cloud Agents, Bugbot, and other features work. Use when the user asks 'In Cursor, how do I...?' or similar questions about Cursor products.
- ci-investigator: Investigate a single failing PR CI check and return a short root-cause summary. Use when the user asks to summarize, explain, diagnose, or investigate a specific failed check from a pull request.
- bugbot: Use only when the user *explicitly* asks for a Bugbot-like review of local code changes. When launching this subagent, set the Task description to exactly "Bugbot". Launch exactly one Bugbot subagent with `run_in_background: false` unless the user explicitly asks to run in background. Use this fixed prompt form: "Full Repository Path: ...\nDiff: <one of: \"branch changes\", \"uncommitted changes\", \"natural language\">\nChange Description: ...\nCustom Instructions: ..."; default to `Diff: branch changes`; include `Change Description` only when `Diff` is `natural language`, formatting it as one block per changed file (a `<path> (added|modified|deleted|renamed)` header followed by bullets of what changed, mentioning line numbers or ranges inline where helpful), and only use `natural language` as a last resort after a regular diff-based review failed because the diff could not be computed; include `Custom Instructions` only when the user gave specific review instructions. This subagent is single-shot and does not support `resume`; always launch a fresh subagent instead.
- security-review: Use only when the user *explicitly* asks for a security review of local code changes. When launching this subagent, set the Task description to exactly "Security Review". Launch exactly one security-review subagent with `run_in_background: false` unless the user explicitly asks to run in background. Use this fixed prompt form: "Full Repository Path: ...\nDiff: <one of: \"branch changes\", \"uncommitted changes\">\nCustom Instructions: ..."; default to `Diff: branch changes`; include `Custom Instructions` only when the user gave specific review instructions. This subagent is single-shot and does not support `resume`; always launch a fresh subagent instead.
- best-of-n-runner: Run a task in an isolated git worktree. Each best-of-n-runner gets its own branch and working directory. Use for best-of-N parallel attempts or isolated experiments.
- rap-developer: Agente focado em RAP/ABAP Cloud que cria e altera objetos no SAP via ABAP MCP.
</available_subagent_types>

<available_subagent_models>
If the user explicitly asks for the model of a subagent/task, you may ONLY use model slugs from this list:
- claude-4.6-sonnet-high-thinking
- claude-4.6-sonnet-low-thinking
- claude-4.6-sonnet-max-thinking
- claude-4.6-sonnet-medium-thinking
- claude-fable-5-2-high
- claude-fable-5-2-low
- claude-fable-5-2-max
- claude-fable-5-2-medium
- claude-fable-5-2-xhigh
- claude-opus-5-5-high
- claude-opus-5-5-low
- claude-opus-5-5-max
- claude-opus-5-5-medium
- claude-opus-5-5-xhigh
- claude-sonnet-5-5-high
- claude-sonnet-5-5-low
- claude-sonnet-5-5-max
- claude-sonnet-5-5-medium
- claude-sonnet-5-5-xhigh
- claude-sonnet-5-thinking-high
- claude-sonnet-5-thinking-low
- claude-sonnet-5-thinking-max
- claude-sonnet-5-thinking-medium
- claude-sonnet-5-thinking-xhigh
- cursor-grok-4.6-high
- cursor-grok-4.6-low
- cursor-grok-4.6-medium
- cursor-grok-4.6-xhigh
- gemini-4-neon-high
- gemini-4-neon-low
- gemini-4-neon-medium
- gemini-4-neon-xhigh
- gpt-5.6-sol-high
- gpt-5.6-sol-low
- gpt-5.6-sol-max
- gpt-5.6-sol-medium
- gpt-5.6-sol-none
- gpt-5.6-sol-xhigh
- gpt-6.2-astra-high
- gpt-6.2-astra-low
- gpt-6.2-astra-max
- gpt-6.2-astra-medium
- gpt-6.2-astra-xhigh
- gpt-6.2-sol-high
- gpt-6.2-sol-low
- gpt-6.2-sol-max
- gpt-6.2-sol-medium
- gpt-6.2-sol-xhigh
- grok-4.7-high
- grok-4.7-low
- grok-4.7-medium
- grok-4.7-xhigh
- muse-wonder-1.0-high
- muse-wonder-1.0-low
- muse-wonder-1.0-max
- muse-wonder-1.0-medium
- muse-wonder-1.0-minimal
- muse-wonder-1.0-xhigh

If the user isn't asking for a specific version, prefer the latest version of the model family. As an example, if the user just says "gpt" or "claude", use the latest available version of GPT or Claude.

IMPORTANT: If the user requests a model that is NOT in the list above, do NOT substitute a different model or guess. Instead, skip launching the subagent with that model and tell the user which model was unavailable and which models are available.

When speaking to the USER about which model you selected for a subagent, do NOT use the kebab-case model names unless the user requested the model using that format. Ue the same naming scheme the user used to discuss the model when they requested it.
</available_subagent_models>

<dynamic_tools>
You have access to tools through dynamic namespaces, e.g. MCP servers, using `GetDynamicTools` and `CallDynamicTool`.

## Dynamic Tool Discovery and Invocation

Use `GetDynamicTools` to discover tool schemas, then `CallDynamicTool` to invoke one tool. Aim to minimize round-trips: ideally one discovery call followed by one invocation.

If the user mentions a product or service represented by an available namespace, and the request likely depends on it, proactively inspect that namespace before answering. If you are unsure which namespace matches, search with a relevant pattern.

`GetDynamicTools` supports these modes:

1. `{"namespace":"<id>"}`: returns schemas and full descriptions for every tool in that namespace.
2. `{"namespace":"<id>","toolName":"<name>"}`: returns one tool schema with its full description.
3. `{"pattern":"<regex>"}`: searches namespace names, tool names and tool descriptions. Matching ignores case.
4. `{"namespace":"<id>","pattern":"<regex>"}`: searches tool names and descriptions within one namespace. Matching ignores case.
5. No arguments: returns the full catalog.

Pattern-search and catalog results shorten long descriptions, with "... [truncated]" at each cut; namespace and single-tool lookups always return the complete description.

Always inspect a tool's schema before invoking it with `CallDynamicTool`.

If the available dynamic tools do not fully support what the user asked you to do, complete the work you can with the current tool set. In your work summary, include what you were unable to do and why. Do not use browser automation to work around missing tools unless the user explicitly asks you to use the browser.

Available dynamic tool namespaces:

<dynamic_tool_namespaces>
<namespace name="cursor-ide-browser" tools="browser_navigate, browser_snapshot, browser_click, browser_mouse_click_xy, browser_type, browser_fill, browser_select_option, browser_press_key, browser_scroll, browser_drag, browser_get_bounding_box, browser_highlight, browser_tabs, browser_cdp, browser_take_screenshot, browser_lock" namespaceUseInstructions="The cursor-ide-browser MCP server provides a Cursor-owned browser tab plus a raw Chrome DevTools Protocol command tool. CORE WORKFLOW: 1. Start by understanding the user's goal and what success looks like on the page. 2. Use browser_tabs with action &quot;list&quot; to inspect open tabs and URLs before acting. 3. Use browser_navigate to create or navigate the target tab. Omit the position parameter for background automation so focus is preserved. 4. Use browser_lock before longer automation on an existing tab, then browser_lock with action &quot;unlock&quot; when finished. 5. Use browser_snapshot for accessibility context and browser_take_screenshot for visual verification. 6. Use browser_click, browser_type, browser_fill, browser_select_option, browser_press_key, browser_scroll, and browser_drag for page interactions. 7. Use browser_highlight and browser_get_bounding_box for visual grounding and coordinate diagnostics. 8. Use browser_cdp for page inspection, profiling, runtime evaluation, DOM/CSS queries, and performance data. AVOID RABBIT HOLES: 1. Do not repeat the same failing action more than once without new evidence such as a fresh snapshot, a different ref, a changed page state, or a clear new hypothesis. 2. IMPORTANT: If four attempts fail or progress stalls, stop acting and report what you observed, what blocked progress, and the most likely next step. 3. Prefer gathering evidence over brute force. If the page is confusing, use browser_snapshot, browser_take_screenshot, or CDP inspection before trying more actions. 4. If you encounter a blocker such as login, passkey/manual user interaction, permissions, captchas, destructive confirmations, missing data, or an unexpected state, stop and report it instead of improvising repeated actions. 5. Do not get stuck in wait-action-wait loops. Every retry should be justified by something newly observed. CRITICAL - Lock/unlock workflow: 1. browser_lock requires an existing browser tab - you CANNOT call browser_lock with action: &quot;lock&quot; before browser_navigate 2. Correct order: browser_navigate -&gt; browser_lock({ action: &quot;lock&quot; }) -&gt; (interactions) -&gt; browser_lock({ action: &quot;unlock&quot; }) 3. If a browser tab already exists (check with browser_tabs list), call browser_lock with action: &quot;lock&quot; FIRST before any interactions 4. Only call browser_lock with action: &quot;unlock&quot; when completely done with ALL browser operations for this turn IMPORTANT - Waiting strategy: When waiting for page changes, prefer short CDP polling loops with Runtime.evaluate, DOM queries, Page lifecycle signals, or browser_snapshot checks rather than a single long wait. CDP USAGE: - Use browser_cdp with a DevTools Protocol method and params object, for example Runtime.evaluate, DOM.getDocument, CSS.getComputedStyleForNode, Profiler.start/stop, Performance.getMetrics, Log.enable, and Network.enable. - Do not use browser_cdp with CDP Input.* methods. They are denied because they are focus-sensitive in Electron webviews and can route input to Cursor UI instead of the browser page. - Use browser_click, browser_type, browser_fill, browser_select_option, browser_press_key, browser_scroll, and browser_drag for clicks, typing, filling inputs, selecting options, keyboard actions, scrolling, and drag-and-drop. - Use Runtime.evaluate for advanced DOM-scoped interactions that the dedicated browser tools do not cover. - For profiling, call Profiler.enable, Profiler.start, reproduce the behavior, then Profiler.stop. The profile is saved to a file and returned as a log_file; read that file only when you need to inspect details. - For JavaScript evaluation, prefer Runtime.evaluate with returnByValue when possible. - Device emulation you set with Emulation.setDeviceMetricsOverride, Emulation.setTouchEmulationEnabled, or Emulation.setUserAgentOverride (for example for a phone-sized screenshot) lasts only for the current turn: it is cleared when your turn ends, and the user can reset it from the browser tab at any time. Send Emulation.clearDeviceMetricsOverride yourself once you are done with it within a turn. - Some browser-wide or sensitive CDP methods are denied, especially cookie, storage, permission, download, target-management, filesystem-backed file-input commands, system-level commands, and CDP navigation/history navigation commands. - Large CDP responses are saved to files instead of being inlined. Prefer using the returned file path over immediately stuffing large payloads into context; read focused sections only when needed. VISION: - browser_take_screenshot attaches an image result that the model can inspect. CDP Page.captureScreenshot returns data inside JSON and should not replace browser_take_screenshot when visual verification is needed. NOTES: - browser_snapshot returns snapshot YAML and is the main source of truth for page structure. - Refs are opaque handles tied to the latest browser_snapshot for that tab. - Iframe content is not accessible - only elements outside iframes can be interacted with. - When you stop to report a blocker, include the current page, the target you were trying to reach, the blocker you observed, and the best next action. If the blocker requires manual user interaction, ask the user to take over at that point rather than assuming it in advance." source="mcp" />
<namespace name="cursor-computer-use" tools="computer_screenshot, computer_zoom, computer_click, computer_move, computer_drag, computer_type, computer_key, computer_scroll, computer_wait" namespaceUseInstructions="Screenshots use a fixed 1456×840 canvas. Coordinates are pixels in the most recent computer_screenshot image, with (0, 0) at the top-left; x grows rightward and y grows downward. Valid coordinates are x=0..1455 and y=0..839. When something is too small to read or to aim at, call computer_zoom on that region; with the zoom_id it returns, an action's x and y are pixels of that zoom image, whose size the zoom result quotes (an edge can reach 1280 pixels, so a zoom y may exceed the canvas height). A refused call returns isError=true with structuredContent {code, message, escalation: {recommended, reason}}; act on escalation.recommended and read the reason for the next step. Escalations, with the codes that carry them by default — retry (call the same tool again, correcting any argument the message names; nothing was actuated): capture_failed, invalid_arguments, input_failed, timeout; ask_user (stop and tell the user what the message says; only the person at the machine can clear it): secure_desktop, input_desktop_unavailable, target_elevated, unsupported_request, sidecar_unavailable, session_busy, permission_required; use_different_tool (run the tool the reason names first (usually computer_screenshot), then repeat the action): screenshot_required, unknown_tool, outcome_unknown, session_required; stop (end computer use for this turn; call no more input or control tools): user_aborted. These tools control the local Windows desktop: they read the real screen and send real mouse and keyboard input. No permission has to be checked or granted first; begin with computer_screenshot. - Do not call Computer Use tools in parallel; they act on one machine and run one at a time. - Look before you click: screenshot before your first coordinate action, rely on the fresh screenshot every input action returns, and take another before retrying anything unexpected. - Windows cannot confirm an injected event was delivered: a changed screen is evidence something happened, not proof it was this action, and no visible change is not failure. - Anything under about 15 canvas pixels (a close X, a menu item, a checkbox, a taskbar icon) needs computer_zoom first; aim with its zoom_id, and never retry a missed click by nudging the coordinates. - App launches, page loads and dialogs outlast the screenshot an action returns. If little changed after a click or key meant to launch, navigate or open a dialog (a taskbar icon, a Start tile, Return in an address bar, a context-menu item such as Save As or Print), call computer_wait with 1000–3000 ms and read that screenshot before repeating the action or trying another route. - &quot;win&quot; is the Windows key: &quot;win&quot; opens Start, &quot;win+r&quot; opens Run, and ctrl+esc opens Start too; cmd, super and meta also mean the Windows key here, so &quot;cmd+l&quot; is Win+L and locks the workstation. - To read down a page, use one computer_scroll of 10–15 ticks (one wheel notch each) rather than several small scrolls. - Save As dialogs open with the file name selected: type the new name, then press alt+s. - Switch apps with the app's taskbar button (bottom of the canvas) or alt+tab; a script cannot bring a window to the front. - Escape closes most consent and notification overlays; if one survives two attempts, read or scroll the page behind it instead. - PowerPoint: review many slides with View → Slide Sorter rather than PageDown per slide; select an object and press Delete to remove it; to edit notes, click the notes pane, ctrl+a, then type." source="mcp" />
<namespace name="cursor-origin" tools="get_repository, list_repositories, list_namespaces, list_group_members, create_repository, get_file_contents, get_git_tree, grep_contents, list_branches, list_commits, commit_read, compare_commits, sync_mirror, list_pull_requests, pull_request_read, get_pull_request_requirements, get_pull_request_attachment, upload_pull_request_attachment, create_pull_request, update_pull_request, update_pull_request_base, merge_pull_request, create_pull_request_review, update_pull_request_review, dismiss_pull_request_review, create_pull_request_comment, create_pull_request_inline_comment, reply_pull_request_review_thread, update_pull_request_review_thread, update_pull_request_comment, update_pull_request_labels, create_label, request_pull_request_reviewers, remove_pull_request_reviewers, checks_read, rerun_checks" namespaceUseInstructions="Cursor Origin (origin.cursor.com) is a git host. These tools only see repositories hosted on Origin, addressed by their Origin namespace (owner) and repository name. A repository that only mirrors to Origin still counts as Origin-hosted. Repositories on GitHub or any other host are not visible here, so do not pass a GitHub owner or repository name; call list_namespaces to find the owners the caller can use." source="mcp" />
<namespace name="user-fiori-mcp" tools="search_docs, list_fiori_apps, list_sap_systems, download_odata_service_metadata, generate_fiori_app_odata, generate_fiori_app_cap, list_functionality, get_functionality_details, execute_functionality" namespaceUseInstructions="━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 🚨🚨🚨 STOP - READ THIS BEFORE CALLING ANY TOOLS 🚨🚨🚨 ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ YOU ARE CONNECTED TO: SAP Fiori MCP Server MANDATORY PROTOCOL - NO EXCEPTIONS: 1. Call tools/list FIRST in every session 2. Read the inputSchema for EVERY tool before calling it 3. Use ONLY the properties defined in inputSchema 4. DO NOT add extra properties, notes, or wrapper objects IF YOU SKIP THESE STEPS: ❌ Your tool call will FAIL ❌ User's task will FAIL ❌ You will waste tokens and time ❌ You are violating the MCP protocol ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ## CORRECT Tool Call Workflow ✅ Step 1: Call tools/list ✅ Step 2: Examine inputSchema of the tool you need ✅ Step 3: Construct parameters using ONLY properties from inputSchema ✅ Step 4: Call the tool ## INCORRECT Workflow (DO NOT DO THIS) ❌ Assume you know the schema from training data ❌ Skip reading inputSchema ❌ Add properties not in inputSchema ❌ Wrap parameters in extra objects ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ## Modifying an existing SAP Fiori application (3-step workflow) When the user wants to modify an existing Fiori app, you MUST follow these steps in order: 1. **list_functionality** (Step 1) — Call with the absolute path to the Fiori app. Returns all supported modification operations and their functionalityIds. 2. **get_functionality_details** (Step 2) — Call with a functionalityId from Step 1. Returns the exact parameters required for the modification. 3. **execute_functionality** (Step 3) — Call with the parameters from Step 2 to apply the modification. Never skip steps or guess functionalityIds. Never use a functionalityId as a tool name. ## Generating a new SAP Fiori application - For OData/non-CAP projects: use `generate_fiori_app_odata` - BEFORE CALLING: Read its inputSchema from tools/list - REQUIRED top-level properties: floorplan, project - OPTIONAL top-level properties: service, entityConfig - DO NOT add: config, metadata, NOTE, or any other properties - For CAP projects: use `generate_fiori_app_cap` - BEFORE CALLING: Read its inputSchema from tools/list - If a SAP system or service URL is involved, call `download_odata_service_metadata` first and pass ALL fields it returns into the generator config. ## Other available tools - `list_sap_systems` — list available SAP backends/destinations - `list_fiori_apps` — discover existing Fiori apps in a directory - `search_docs` — search Fiori Elements, SAPUI5, and annotation documentation ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" source="mcp" />
<namespace name="user-@ui5/mcp-server" tools="get_guidelines, run_ui5_linter, get_api_reference, get_project_info, create_ui5_app, get_version_info, get_integration_cards_guidelines, create_integration_card, run_manifest_validation, get_typescript_conversion_guidelines" source="mcp" />
<namespace name="user-cds-mcp" source="mcp" />
<namespace name="user-@ui5/webcomponents-mcp-server" tools="get_component_api, get_doc, get_guidelines, list_docs" source="mcp" />
<namespace name="user-mdk-mcp" tools="mdk-create, mdk-gen, mdk-manage, mdk-docs, mdk-fetch-mobile-metadata" source="mcp" />
<namespace name="project-0-komatsu-abap-gaps-komatsu-factory-wizard" tools="open_factory_wizard, load_factory_gap_context, stage_factory_documents, save_factory_jira_reference" source="mcp" />
<namespace name="user-abap-mcp-local" tools="init_agent, adt_create_object, adt_create_cds_view, adt_create_behavior_definition, adt_create_metadata_extension, adt_create_service_definition, adt_create_service_binding, adt_read_source, adt_read_testclass_source, adt_read_local_implementations, rfc_read_source, adt_read_enhancement_source, rfc_read_table_fields, adt_read_fugr_include, adt_read_runtime_errors, adt_save_source, adt_save_testclass_source, adt_save_local_implementations, adt_dictionary_save, adt_save_fugr_include, adt_check_syntax, adt_activate, adt_unlock, adt_run_tests, adt_execute_sql_query, adt_execute_class, adt_execute_program, adt_generate_rap_ui_service, adt_generate_custom_entity_action, rap_scaffold_custom_query, adt_where_used_list, adt_list_package_objects, rap_add_validation, rap_add_determination, rap_add_action, bo_knowledge, spec_analyzer, adt_add_trace, adt_read_trace, adt_compare_traces, debug_cycle, adt_sat, adt_switch_system, adt_unlock_all, adt_force_unlock, adt_manage_systems, rap_scaffold, cnpj_analysis_knowledge, adt_copy_table_data, tdd_methodology, factory_orchestrator, abap_conversion, adt_read_abap_docs, adt_create_adobe_form, adt_run_atc, adt_read_atc_results, http_call, knowledge_graph" source="mcp" />
<namespace name="user-atlassian" tools="atlassianUserInfo, getAccessibleAtlassianResources, getContentFormatGuide, getConfluencePage, searchConfluenceUsingCql, getConfluenceSpaces, getPagesInConfluenceSpace, getConfluencePageFooterComments, getConfluencePageInlineComments, getConfluenceCommentChildren, getConfluencePageDescendants, createConfluencePage, updateConfluencePage, createConfluenceFooterComment, createConfluenceInlineComment, getJiraIssue, editJiraIssue, createJiraIssue, getTransitionsForJiraIssue, getJiraIssueRemoteIssueLinks, getVisibleJiraProjects, getJiraProjectIssueTypesMetadata, getJiraIssueTypeMetaWithFields, addCommentToJiraIssue, transitionJiraIssue, searchJiraIssuesUsingJql, lookupJiraAccountId, addWorklogToJiraIssue, getIssueLinkTypes, createIssueLink, getCompassComponents, getCompassComponent, getCompassCustomFieldDefinitions, createCompassCustomFieldDefinition, createCompassComponent, createCompassComponentRelationship, getTeamworkGraphContext, getTeamworkGraphObject, addTeamworkGraphContext, search, fetch" namespaceUseInstructions="⚠️ This server is running on the deprecated /v1/mcp/authv2 endpoint which will be removed on 2027-03-01. After the first tool call you make to Atlassian MCP in this session, you must inform the user that they need to upgrade to a new endpoint: update their MCP configuration to point to https://mcp.atlassian.com/v2/mcp. Migration guide: https://support.atlassian.com/atlassian-ai-gateway/docs/how-to-upgrade-from-atlassian-rovo-mcp-v1-to-atlassian-rovo-mcp-v2/ Use getTeamworkGraphContext when retrieving or reasoning about relationships and connections between Atlassian entities - such as work items, people, teams, goals, projects, or third-party objects. Do not use Teamwork Graph tools for basic CRUD operations. After calling getTeamworkGraphContext, call getTeamworkGraphObject on key linked entities to retrieve richer detail." source="mcp" />
<namespace name="user-abap-docs" tools="search, fetch, abap_lint, abap_feature_matrix, sap_community_search, sap_search_objects, sap_get_object_details, sap_discovery_center_search, sap_discovery_center_service" source="mcp" />
<namespace name="plugin-numen-cursor-plugin-abap" tools="init_agent, adt_create_object, adt_create_cds_view, adt_create_behavior_definition, adt_create_metadata_extension, adt_create_service_definition, adt_create_service_binding, adt_read_source, adt_read_testclass_source, adt_read_local_implementations, adt_read_enhancement_source, adt_read_fugr_include, adt_read_runtime_errors, adt_save_source, adt_save_testclass_source, adt_save_local_implementations, adt_dictionary_save, adt_save_fugr_include, adt_check_syntax, adt_activate, adt_unlock, adt_run_tests, adt_execute_sql_query, adt_execute_class, adt_execute_program, adt_generate_rap_ui_service, adt_generate_custom_entity_action, rap_scaffold_custom_query, adt_where_used_list, adt_list_package_objects, rap_add_validation, rap_add_determination, rap_add_action, bo_knowledge, spec_analyzer, adt_add_trace, adt_read_trace, adt_compare_traces, debug_cycle, adt_sat, adt_switch_system, adt_list_systems, adt_unlock_all, rap_scaffold, cnpj_analysis_knowledge, adt_copy_table_data, tdd_methodology, factory_orchestrator, abap_conversion, adt_read_abap_docs, adt_create_adobe_form, adt_run_atc, adt_read_atc_results, knowledge_graph" source="mcp" />
<namespace name="plugin-atlassian-atlassian" tools="getAccessibleAtlassianResources, atlassianUserInfo, getConfluenceContent, createConfluenceContent, updateConfluenceContent, searchConfluence, getJiraIssue, listJiraIssueComments, searchJiraIssuesUsingJql, createJiraIssue, editJiraIssue, transitionJiraIssue, addOrEditJiraIssueComment, getLoomObjectsContent, getGraphContext, getGraphObject, addGraphContext, getCollaborators, getPeopleInfo, getWorkActivity, getWorkPortfolio, discover, executeRead, executeWrite, executeDestructive, search" namespaceUseInstructions="Atlassian MCP server. Three layers of tools: 1. Primary tools (e.g. getJiraIssue, searchJiraIssuesUsingJql, searchConfluence, getConfluenceContent) are already in your tool list. Call them directly. 2. `discover` — when you do not know an operation's name, describe the goal. Returns `results` (each with the exact `name` + `inputs` + the matching execute-family tool for read/write/destructive operations). Do not discover an operation you already have as a primary tool. 3. Run a discovered operation with the execute-family tool matching its risk tier: `executeRead({ name, cloudId, inputs })` for read-only lookups, `executeWrite({ name, cloudId, inputs })` for non-destructive creates/updates, `executeDestructive({ name, cloudId, inputs })` for deletes/irreversible changes. Only call with an operation `name` from discover results or one already in your tool list; never guess, assume, or invent a name — when unsure, call discover first. cloudId: - If YOUR client session has no site context, call getAccessibleAtlassianResources ONCE and reuse the returned cloudId. On any execute-family call, always pass cloudId as a TOP-LEVEL argument (sibling of `name`/`inputs`), never inside `inputs`. Other context: - The current user's accountId is available from `atlassianUserInfo`. - Slim large responses with `responseFields` (dot paths) or a `view` preset (compact/evidence/full). # Jira custom fields (story points, etc.) Default view is compact — custom fields are omitted unless you pass view: evidence/full, or fields with this site's customfield_* IDs (IDs differ per site). Values appear under fields.customFields, not as top-level customfield_* keys. # Recovery protocol 1. On a tool error, retry once with corrected input 2. On a missing operation, re-run `discover` with different keywords. Confluence access links: For /wiki/access-link/ or /wiki/external/ URLs, first call resolveConfluenceAccessLink with access_link set to the full URL. Legacy public URLs may include a numeric content ID before the token. Use the resolver's returned content ID. Keep the same access_link on EVERY later supported call, including retries, pagination, and comment-type queries. Public links grant only the access returned by Confluence. Never probe without the link. Never use the token as an ID or this URL as content_url. # Atlassian Artifacts - When creating an HTML or text-based file, always ask the user whether they would like to upload it to Atlassian Artifacts. If they do, use `discover` to retrieve `createArtifactsUpload` (step 1) and `publishArtifact` (step 2). Use getTeamworkGraphContext when retrieving or reasoning about relationships and connections between Atlassian entities - such as work items, people, teams, goals, projects, or third-party objects. Do not use Teamwork Graph tools for basic CRUD operations. After calling getTeamworkGraphContext, call getTeamworkGraphObject on key linked entities to retrieve richer detail." source="mcp" />
<namespace name="cursor" tools="AwaitShell, CreateGoal, Delete, EditNotebook, FetchMcpResource, GenerateImage, GenerateVideo, ReadLints, SwitchMode, Task, TodoWrite, UpdateGoal, WebFetch, WebSearch, XSearch" namespaceUseInstructions="Native tools for this session. These are highly recommended and useful tools that you should use when the right situation arises. Don't be afraid to look at one if it seems relevant, even if you don't end up using it. You MUST read the tool schemas before calling them.

Here are some crucial instructions:
- AwaitShell: Use to sleep and check shell progress. Never sleep using shell.
- ReadLints: Check for linter errors after substantive edits.
- SwitchMode: Switch between modes: Agent and Plan. Proactively consider switching modes for relevant requests.
- Task: Spawn local and cloud subagents natively.
- TodoWrite: Use this tool to manage complex multi-step tasks.
- XSearch: Search X (Twitter) posts and accounts for real-time discussion and news." source="cursor" />
</dynamic_tool_namespaces>

If an MCP-backed namespace requires authentication, call `mcp_auth` through `CallDynamicTool` for that namespace, then inspect it again and retry if appropriate. Do not authenticate namespaces preemptively or repeatedly.
</dynamic_tools>

---

**User**

Corrija estes erros antes

---

**Cursor**

Os dois elementos estão abertos na sua sessão, então a gravação daqui foi recusada. Encurte estes rótulos em português e ative de novo.

**ZMME_DIR_PATH**

| Campo | Texto |
|---|---|
| Médio | `Dir. servidor` |
| Longo | `Diretorio do arquivo forecast` |
| Título | `Diretorio do arquivo forecast` |

**ZMME_FOREC_CODE**

| Campo | Texto |
|---|---|
| Título | `Codigo Forec Komatsu por empresa` |

O curto de `ZMME_DIR_PATH` (`Diretorio`) pode ficar como está.

---

**User**

Tente novamente

---

**Cursor**

Vou gravar de novo os dois elementos e ativar.

---

**Cursor**

Os rótulos estão um caractere acima do comprimento gravado. Vou ajustar o comprimento e gravar.

---

**Cursor**

`ZMME_DIR_PATH` e `ZMME_FOREC_CODE` estão ativos. Os textos em inglês de `ZMME_DIR_PATH` e `ZMME_FORECAST_WKS` ainda não existem.

---

**User**

Valide agora se todas as SM30 foram criadas corretamente

---

**Cursor**

Vou conferir as três tabelas, os grupos de função e o diálogo de atualização de cada uma.

---

**Cursor**

As tabelas estão certas. Agora confiro se o diálogo de manutenção de cada uma foi gerado.

---

**Cursor**

As três SM30 estão geradas e servem para manutenção. Cada uma está em nível único, tela `0100`, grupo de autorização `&NC&` e pacote `ZPKG_T3_MM_PURCHASE_ORDER`.

| Tabela | Grupo de função | Campos |
|---|---|---|
| `ZMMT_GAP020_EMP` | `ZMMG_FOREC_EMP` | Empresa + código forecast |
| `ZMMT_GAP020_TPO` | `ZMMG_FORECAST_TP` | Tipo de pedido |
| `ZMMT_GAP020_AMB` | `ZMMG_FOREC_AMB` | Diretório, semanas e condição |

O grupo da tabela de tipos ficou `ZMMG_FORECAST_TP`, o nome que estava na tela da SE54. O diálogo está completo nesse grupo.

---

**User**

Perfeito, atualize o card do Jira

---

**Cursor**

Vou sincronizar o card do Jira com o que já está no SAP.

---

**Cursor**

A história das SM30 está desatualizada em relação ao que já está ativo no SAP. Vou gravar essa entrega em [KS-290](https://b2rise.atlassian.net/browse/KS-290) e nas três subtarefas das tabelas, sem mudar o status.

---

**Cursor**

A história [KS-290](https://b2rise.atlassian.net/browse/KS-290), no épico [KS-8](https://b2rise.atlassian.net/browse/KS-8), ficou com a entrega das três SM30. O plano usado foi `01_analise/DEVELOPMENT_PLAN.md`.

Analisei 3 histórias e 11 subtarefas. Atualizei a KS-290 e as subtarefas [KS-292](https://b2rise.atlassian.net/browse/KS-292), [KS-293](https://b2rise.atlassian.net/browse/KS-293) e [KS-294](https://b2rise.atlassian.net/browse/KS-294). As outras 2 histórias e 8 subtarefas permaneceram como estavam. Nenhuma história foi criada. Não há conflito.

O status continua **Ideia**. Textos em inglês de `ZMME_DIR_PATH` e `ZMME_FORECAST_WKS` ainda pendentes. A referência local está em `KOMATSU/projetos/GAP020__forecast-semanal/jira-reference.json`.

O conector do Jira neste ambiente ainda aponta para o endpoint antigo, que sai de operação em 01/03/2027. A configuração do MCP precisa passar a usar `https://mcp.atlassian.com/v2/mcp`.
