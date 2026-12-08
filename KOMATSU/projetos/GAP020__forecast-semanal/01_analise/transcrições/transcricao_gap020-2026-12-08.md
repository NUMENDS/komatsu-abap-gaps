# GAP020 — 2026-12-08
_Exported on 12/8/2026 at 18:02:31 GMT-3 from Cursor (/adeus)_

---

## Chat `bf2e1239-574e-48dd-910b-caf3871c22a0`

---

**User**

Vamos continuar o desenvolvimento. Me liste quais são as etapas que devemos desenvolver

---

**Cursor**

Vou olhar o plano do GAP020 e o que já está feito para te listar só o que ainda falta desenvolver.

---

**Cursor**

O mapeamento deste chat já aponta para o GAP020. Atualizo a data e te devolvo a ordem que ainda falta.

---

**Cursor**

As três SM30 já estão ativas no `KOMATSU_DS4_100`. O que falta, na ordem do plano aprovado:

1. **Custom fields** no centro do produto: Revisão (CHAR 4), Rese (CHAR 1) e Recof (CHAR 1). O nome técnico nasce no app de custom fields.
2. **Classe de mensagens** `ZMMM_FORECAST_SEM`, com M-01 (sem dados) e M-02 (arquivo gerado).
3. **Programa** `ZMMR_FORECAST_SEMANAL`: tela de seleção e ALV das 43 colunas.
4. **Arquivo** SpreadsheetML XML 2003, um `.xls` por fornecedor, gravado com `OPEN DATASET` no diretório da `ZMMT_GAP020_AMB`.
5. **Transação** `ZMM_FORECAST_SEMANAL`.
6. **Testes unitários** de semana, De/Para, SM30 vazia e vigência do IPI. O cenário funcional no mandante 110 só entra quando houver massa.

Ficou de fora do código, mas ainda pendente: os textos em inglês de `ZMME_DIR_PATH` e `ZMME_FORECAST_WKS`.

---

**User**

Vamos prosseguir com a classe de mensagem

---

**Cursor**

A classe de mensagens é o próximo objeto. Vou pegar o texto de M-01 e M-02 na spec e o padrão do workbook antes de criar no SAP.

---

**Cursor**

A classe de mensagens não entra pelo criador comum de objetos. Vou gravar um gerador que cria `ZMMM_FORECAST_SEM` com os textos da especificação.

---

**User**

Vamos prosseguir com a classe de mensagem

---

**Cursor**

A criação falhou sem detalhe. Vou ler a exceção para ver o motivo real.

---

**Cursor**

A exceção traz os findings. Vou ler o conteúdo deles.

---

**Cursor**

O pacote foi recusado na criação. Vou pegar o texto completo da mensagem.

---

**Cursor**

A API de geração recusa o pacote porque a versão de linguagem não é ABAP Cloud. Vou criar a classe pelo registro clássico, no mesmo pacote e na mesma request.

---

**Cursor**

O parâmetro `object_name` não existe nessa função. Vou passar o nome da classe no parâmetro certo.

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
<namespace name="user-abap-mcp-local" tools="init_agent, adt_create_object, adt_create_cds_view, adt_create_behavior_definition, adt_create_metadata_extension, adt_create_service_definition, adt_create_service_binding, adt_read_source, adt_read_testclass_source, adt_read_local_implementations, rfc_read_source, adt_read_enhancement_source, rfc_read_table_fields, adt_read_fugr_include, adt_read_runtime_errors, adt_save_source, adt_save_testclass_source, adt_save_local_implementations, adt_dictionary_save, adt_save_fugr_include, adt_check_syntax, adt_activate, adt_unlock, adt_run_tests, adt_execute_sql_query, adt_execute_class, adt_execute_program, adt_generate_rap_ui_service, adt_generate_custom_entity_action, rap_scaffold_custom_query, adt_where_used_list, adt_list_package_objects, rap_add_validation, rap_add_determination, rap_add_action, bo_knowledge, spec_analyzer, adt_add_trace, adt_read_trace, adt_compare_traces, debug_cycle, adt_sat, adt_switch_system, adt_unlock_all, adt_force_unlock, adt_manage_systems, rap_scaffold, cnpj_analysis_knowledge, adt_copy_table_data, tdd_methodology, factory_orchestrator, abap_conversion, adt_read_abap_docs, adt_create_adobe_form, adt_run_atc, adt_read_atc_results, http_call, knowledge_graph" source="mcp" />
<namespace name="user-atlassian" tools="atlassianUserInfo, getAccessibleAtlassianResources, getContentFormatGuide, getConfluencePage, searchConfluenceUsingCql, getConfluenceSpaces, getPagesInConfluenceSpace, getConfluencePageFooterComments, getConfluencePageInlineComments, getConfluenceCommentChildren, getConfluencePageDescendants, createConfluencePage, updateConfluencePage, createConfluenceFooterComment, createConfluenceInlineComment, getJiraIssue, editJiraIssue, createJiraIssue, getTransitionsForJiraIssue, getJiraIssueRemoteIssueLinks, getVisibleJiraProjects, getJiraProjectIssueTypesMetadata, getJiraIssueTypeMetaWithFields, addCommentToJiraIssue, transitionJiraIssue, searchJiraIssuesUsingJql, lookupJiraAccountId, addWorklogToJiraIssue, getIssueLinkTypes, createIssueLink, getCompassComponents, getCompassComponent, getCompassCustomFieldDefinitions, createCompassCustomFieldDefinition, createCompassComponent, createCompassComponentRelationship, getTeamworkGraphContext, getTeamworkGraphObject, addTeamworkGraphContext, search, fetch" namespaceUseInstructions="⚠️ This server is running on the deprecated /v1/mcp/authv2 endpoint which will be removed on 2027-03-01. After the first tool call you make to Atlassian MCP in this session, you must inform the user that they need to upgrade to a new endpoint: update their MCP configuration to point to https://mcp.atlassian.com/v2/mcp. Migration guide: https://support.atlassian.com/atlassian-ai-gateway/docs/how-to-upgrade-from-atlassian-rovo-mcp-v1-to-atlassian-rovo-mcp-v2/ Use getTeamworkGraphContext when retrieving or reasoning about relationships and connections between Atlassian entities - such as work items, people, teams, goals, projects, or third-party objects. Do not use Teamwork Graph tools for basic CRUD operations. After calling getTeamworkGraphContext, call getTeamworkGraphObject on key linked entities to retrieve richer detail." source="mcp" />
<namespace name="user-abap-docs" tools="search, fetch, abap_lint, abap_feature_matrix, sap_community_search, sap_search_objects, sap_get_object_details, sap_discovery_center_search, sap_discovery_center_service" source="mcp" />
<namespace name="plugin-numen-cursor-plugin-abap" tools="init_agent, adt_create_object, adt_create_cds_view, adt_create_behavior_definition, adt_create_metadata_extension, adt_create_service_definition, adt_create_service_binding, adt_read_source, adt_read_testclass_source, adt_read_local_implementations, adt_read_enhancement_source, adt_read_fugr_include, adt_read_runtime_errors, adt_save_source, adt_save_testclass_source, adt_save_local_implementations, adt_dictionary_save, adt_save_fugr_include, adt_check_syntax, adt_activate, adt_unlock, adt_run_tests, adt_execute_sql_query, adt_execute_class, adt_execute_program, adt_generate_rap_ui_service, adt_generate_custom_entity_action, rap_scaffold_custom_query, adt_where_used_list, adt_list_package_objects, rap_add_validation, rap_add_determination, rap_add_action, bo_knowledge, spec_analyzer, adt_add_trace, adt_read_trace, adt_compare_traces, debug_cycle, adt_sat, adt_switch_system, adt_list_systems, adt_unlock_all, rap_scaffold, cnpj_analysis_knowledge, adt_copy_table_data, tdd_methodology, factory_orchestrator, abap_conversion, adt_read_abap_docs, adt_create_adobe_form, adt_run_atc, adt_read_atc_results, knowledge_graph" source="mcp" />
<namespace name="plugin-atlassian-atlassian" tools="getAccessibleAtlassianResources, atlassianUserInfo, getConfluenceContent, createConfluenceContent, updateConfluenceContent, searchConfluence, getJiraIssue, listJiraIssueComments, searchJiraIssuesUsingJql, createJiraIssue, editJiraIssue, transitionJiraIssue, addOrEditJiraIssueComment, getLoomObjectsContent, getGraphContext, getGraphObject, addGraphContext, getCollaborators, getPeopleInfo, getWorkActivity, getWorkPortfolio, discover, executeRead, executeWrite, executeDestructive, search" namespaceUseInstructions="Atlassian MCP server. Three layers of tools: 1. Primary tools (e.g. getJiraIssue, searchJiraIssuesUsingJql, searchConfluence, getConfluenceContent) are already in your tool list. Call them directly. 2. `discover` — when you do not know an operation's name, describe the goal. Returns `results` (each with the exact `name` + `inputs` + the matching execute-family tool for read/write/destructive operations). Do not discover an operation you already have as a primary tool. 3. Run a discovered operation with the execute-family tool matching its risk tier: `executeRead({ name, cloudId, inputs })` for read-only lookups, `executeWrite({ name, cloudId, inputs })` for non-destructive creates/updates, `executeDestructive({ name, cloudId, inputs })` for deletes/irreversible changes. Only call with an operation `name` from discover results or one already in your tool list; never guess, assume, or invent a name — when unsure, call discover first. cloudId: - If YOUR client session has no site context, call getAccessibleAtlassianResources ONCE and reuse the returned cloudId. On any execute-family call, always pass cloudId as a TOP-LEVEL argument (sibling of `name`/`inputs`), never inside `inputs`. Other context: - The current user's accountId is available from `atlassianUserInfo`. - Slim large responses with `responseFields` (dot paths) or a `view` preset (compact/evidence/full). # Jira custom fields (story points, etc.) Default view is compact — custom fields are omitted unless you pass view: evidence/full, or fields with this site's customfield_* IDs (IDs differ per site). Values appear under fields.customFields, not as top-level customfield_* keys. # Recovery protocol 1. On a tool error, retry once with corrected input 2. On a missing operation, re-run `discover` with different keywords. Confluence access links: For /wiki/access-link/ or /wiki/external/ URLs, first call resolveConfluenceAccessLink with access_link set to the full URL. Legacy public URLs may include a numeric content ID before the token. Use the resolver's returned content ID. Keep the same access_link on EVERY later supported call, including retries, pagination, and comment-type queries. Public links grant only the access returned by Confluence. Never probe without the link. Never use the token as an ID or this URL as content_url. # Atlassian Artifacts - When creating an HTML or text-based file, always ask the user whether they would like to upload it to Atlassian Artifacts. If they do, use `discover` to retrieve `createArtifactsUpload` (step 1) and `publishArtifact` (step 2). Use getTeamworkGraphContext when retrieving or reasoning about relationships and connections between Atlassian entities - such as work items, people, teams, goals, projects, or third-party objects. Do not use Teamwork Graph tools for basic CRUD operations. After calling getTeamworkGraphContext, call getTeamworkGraphObject on key linked entities to retrieve richer detail." source="mcp" />
<namespace name="project-0-komatsu-abap-gaps-komatsu-factory-wizard" tools="open_factory_wizard, wait_factory_wizard_message, save_factory_jira_reference" source="mcp" />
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

Vamos prosseguir com a classe de mensagem

---

**Cursor**

O número da request foi passado com o tipo errado. Vou corrigir e gravar de novo.

---

**Cursor**

O catálogo já existe. A request recusou o nome porque a função espera o tipo junto com o nome. Vou ajustar a chamada e gravar os textos.

---

**Cursor**

O programa caiu ao montar a mensagem com o identificador vazio. Vou tirar isso e gravar os textos.

---

**Cursor**

A classe `ZMMM_FORECAST_SEM` está na request `DS4K900805` (tarefa `DS4K900806`), com as mensagens 001 e 002 em inglês e português. O texto curto cabe em 73 caracteres, então a 002 em português ficou: "Os dados foram exibidos, mas o arquivo não foi gravado no diretório."

---

**User**

Quais campos devo inserir para criar os custom fields na tabela MARC como aponta a sepc

---

**Cursor**

Vou conferir na especificação o que os campos de centro do material precisam ter para preencher essa tela.

---

**Cursor**

A tela que está aberta é o contexto **Suprimento: documento de compras**. Esse contexto grava no documento de compra, não na visão de centro do material. Volte e escolha o contexto de **centro do produto** (mestre de produtos / planta). É o que estende a `MARC`. O nome técnico desse contexto é `PRODUCTPLANT`.

Crie três campos com **Criar e processar**. O prefixo `ZZ1_` já vem na tela. Digite só o identificador.

| Campo | Etiqueta | Identificador | Tooltip | Tipo |
|---|---|---|---|---|
| Revisão | Revisão | `REVISAO` | Revisão do material no centro | Texto, comprimento 4 |
| Rese | Rese | `RESE` | Rese do material no centro | Lista de códigos |
| Recof | Recof | `RECOF` | Recof do material no centro | Lista de códigos |

Na lista de códigos de Rese e de Recof, cadastre só estes valores. O relatório converte `S` em Sim e `N` em Não. Vazio continua em branco.

| Código | Descrição |
|---|---|
| S | Sim |
| N | Não |

Depois de criar, habilite cada campo na visão de centro do mestre de materiais e publique na request `DS4K900805`. O app completa o nome técnico (`ZZ1_REVISAO_…`). Me passe os três nomes publicados para o programa ler esses campos.

---

**User**

O contexto é o última opção?

---

**Cursor**

Sim. Selecione a última linha: **PRODUCT_PLANT**, descrição **Dados mestre: centro de produto**, sufixo **PLT**. Esse é o contexto da visão de centro do material.

---

**User**

Vamos alterar para campos em inglês mais descritivos. O campo revisão já foi criado como MATERIAL_REVIEW. Reencaminhe para mim os outros que estão faltando

---

**Cursor**

O padrão ficou `MATERIAL_REVIEW`. Vou buscar na especificação o que Rese e Recof significam para nomear os dois que faltam no mesmo estilo.

---

**Cursor**

Faltam dois campos, no mesmo contexto **PRODUCT_PLANT**. O identificador cabe em 22 caracteres por causa do prefixo `ZZ1_` e do sufixo `_PLT`.

| Etiqueta | Identificador | Tooltip | Tipo |
|---|---|---|---|
| Special regime | `MATERIAL_SPEC_REGIME` | Special regime of the material at the plant | Lista de códigos |
| RECOF regime | `MATERIAL_RECOF_REGIME` | RECOF customs regime of the material at the plant | Lista de códigos |

Nos dois, cadastre só estes códigos. O relatório continua lendo `S` e `N` e imprime Sim e Não.

| Código | Descrição |
|---|---|
| S | Yes |
| N | No |

A especificação não expande a sigla Rese. O nome acima trata como regime especial, o par do Recof. Recof é o regime aduaneiro. Se Rese for outra coisa, me avise antes de publicar.

---

**User**

Confirme se está correto

---

**Cursor**

O formulário está correto para o campo Rese. Pode criar.

O contexto **Master Data: Product Plant (PRODUCT_PLANT)** grava na visão de centro. O identificador `MAT_SPEC_REGIME`, o tipo lista de códigos com comprimento 1 e os valores `S` = Yes e `N` = No batem com a especificação: o relatório lê `S` e `N` e imprime Sim e Não.

A etiqueta `MAT_SPEC_REGIME` é o texto que aparece no mestre de materiais. Se quiser um rótulo legível, troque só a etiqueta para `Special regime` e deixe o identificador como está.

---

**User**

Abrevie o toltip para caber no input

---

**Cursor**

Use `Spec. regime at plant` no Rese. São 22 caracteres.

No Recof, use `RECOF regime at plant`.

---

**User**

Valide se está correto

---

**Cursor**

Está correto. O contexto é **Master Data: Product Plant**, o identificador `MAT_RECOF_REGIME`, o tooltip `RECOF regime at plant` e a lista `S` = Yes e `N` = No, com comprimento 1. Pode criar.

---

**User**

Com os custom fields criados, o que precisamos fazer agora para habilitar o uso?

---

**Cursor**

Cada campo está criado e ainda não publicado. Abra os três no contexto **Master Data: Product Plant** e faça o mesmo em cada um.

1. Na aba **UIs and Reports**, habilite as telas em que a Engenharia grava o centro do material: **Create Material**, **Change Material**, **Display Material** e, se aparecer, **Manage Product Master Data**.
2. Salve.
3. Clique em **Publish** e use a request `DS4K900805`. Espere o status ficar **Published**.

Quando os três estiverem publicados, me passe o nome técnico de cada um. O app completa com o sufixo `_PLT`, no formato `ZZ1_MATERIAL_REVIEW_PLT`. O programa do forecast lê esses nomes.

---

**User**

Vamos fazer o seguinte. Eu vou encaminhando a tela e você irá me guiando:

---

**Cursor**

O campo `ZZ1_MATERIAL_REVIEW` já está publicado. Nesta lista, deixe tudo desabilitado: são MRP, estoque morto e BOM, e o forecast não usa isso.

Clique na subaba **SAP GUI (1)** e me mande a tela. É nela que a Engenharia grava o campo na visão de centro do material.

---

**Cursor**

Clique em **Enable Usage** na linha `RFM_PRODUCT_PLANT_GUI`. É a tela de criar, alterar e exibir o centro do produto, onde a Engenharia grava o campo.

Ainda não publique. Depois de habilitar, abra a subaba **CDS Views**, busque `I_ProductPlant` e me mande a tela. O programa do forecast lê o campo por essa view.

---

**Cursor**

Habilite só a linha **I_PRODUCTPLANT**, descrição **Product Plant**. As outras views são planejamento, custo e comércio exterior.

Se `RFM_PRODUCT_PLANT_GUI` ainda estiver desabilitada, habilite ela também. Depois clique em **Save** e em **Publish**, na request `DS4K900805`.

---

**User**

Campo salvo e publicado, mas não solicitou nenhuma request

---

**Cursor**

A publicação grava na request que o app já tem aberta, sem perguntar de novo. Vou conferir em qual request o campo caiu.

---

**Cursor**

A segunda publicação não pede request de novo. O campo `ZZ1_MATERIAL_REVIEW` já estava publicado, então o app gravou a habilitação da tela e da view na mesma request aberta da primeira publicação.

Abra a `DS4K900805` no SE09 e confira a tarefa `DS4K900806`. O objeto do campo deve estar lá. Se estiver em outra request modificável do seu usuário, me diga o número antes de seguir com os outros dois campos.

---

**User**

Veja se o campo foi configurado corretamente

---

**Cursor**

Vou conferir no sistema se o campo está publicado, habilitado na view e na request.

---

**Cursor**

O cliente do SAP caiu. Vou subir de novo e conferir o campo.

---

**Cursor**

O campo está publicado e utilizável neste sistema. O nome técnico é `ZZ1_MATERIAL_REVIEW_PLT`, texto de 4 caracteres, na visão de centro do produto.

Ele não entrou na request `DS4K900805`. Os objetos ficaram no pacote local `TEST_YY_KEY_USER_LOCAL`, por isso a publicação não pediu request. Assim ele não segue para os outros ambientes.

Antes de criar Rese e Recof, aponte a extensibilidade de key user para um pacote transportável ligado à `DS4K900805`. Se publicar os outros dois agora, eles caem no mesmo pacote local.

---

**User**

É possível adicionar eles em algum catálogo de objetos depois?

---

**Cursor**

Sim. O campo já está no catálogo de objetos. O que falta é o pacote transportável e a request, e isso se faz depois, sem recriar o campo.

No app **Configure Software Packages**, registre um pacote transportável para a extensibilidade de key user e associe a request `DS4K900805`. O **Adaptation Transport Organizer** passa o `ZZ1_MATERIAL_REVIEW` desse pacote local para essa request.

Faça isso antes de publicar Rese e Recof. Aí os três seguem juntos na `DS4K900805`. Se publicar os outros dois antes, eles também podem ser atribuídos depois pelo mesmo caminho.

---

**User**

Ok, vou continuar e depois eu faço isso. 

Devo utilizar o I_ProductPlant e RFM_PRODUCT_PLANT_GUI para os demais campos também?

---

**Cursor**

Sim. Nos dois campos que faltam, habilite só `I_PRODUCTPLANT` e `RFM_PRODUCT_PLANT_GUI`, salve e publique. O relatório lê os três pela mesma view, e a Engenharia grava os três na mesma tela de centro do produto.

---

**User**

Verifique se todos eles foram configurados corretamente

---

**Cursor**

Vou conferir os três campos no centro do produto: nome, tamanho e pacote.

---

**User**

Verifique se todos eles foram configurados corretamente

---

**Cursor**

Os três campos estão publicados na visão de centro do produto e na tela de material, com o tamanho certo.

| Campo | Nome técnico | Tamanho | Valores |
|---|---|---|---|
| Revisão | `ZZ1_MATERIAL_REVIEW_PLT` | 4 | texto |
| Rese | `ZZ1_MAT_SPEC_REGIME_PLT` | 1 | S e N |
| Recof | `ZZ1_MAT_RECOF_REGIME_PLT` | 1 | S e N |

Os três continuam no pacote local `TEST_YY_KEY_USER_LOCAL`, sem request. A atribuição à `DS4K900805` fica para quando você configurar o pacote transportável.

---

**User**

O que falta é somente atribuir a um pacote e request?

---

**Cursor**

Sim. Para os três campos, o que falta é só isso: um pacote transportável do key user e a request `DS4K900805` no Adaptation Transport Organizer.

Eles já estão publicados e usáveis neste sistema. O relatório, o arquivo e a transação são o próximo passo do GAP, fora desses campos.

---

**User**

Me ajude a fazer esta configuração, por favor

---

**Cursor**

Vou conferir o pacote local e a request no sistema para te passar o caminho certo, sem mexer no registro à mão.

---

**Cursor**

O pacote do GAP serve. `ZPKG_T3_MM_PURCHASE_ORDER` está no componente `HOME`, com camada de transporte `ZDS4`. Os campos estão no pacote local `TEST_YY_KEY_USER_LOCAL`, componente `LOCAL`, e por isso não saem em request.

Abre o app **Configurar pacotes de software** no Launchpad do DS4, mandante 100. Na linha do componente **HOME**, adiciona o pacote `ZPKG_T3_MM_PURCHASE_ORDER` e salva.

Se o HOME já tiver outro pacote listado, para nessa tela e me manda o print antes de incluir. O próximo app, **Registrar extensões para transporte**, é onde os três campos entram na `DS4K900805`.

---

**User**

O que deve ser feito agora?

---

**Cursor**

O pacote `ZPKG_T3_MM_PURCHASE_ORDER` já está registrado. Desliga o interruptor **Automatic Request Handling** dessa linha.

Com ele ligado e a coluna **Transport Request** vazia, o sistema abre uma request nova. Desligado, o próximo app deixa escolher a `DS4K900805`.

Em seguida abre **Register Extensions for Transport** e me manda a tela.

---

**User**

Os dois interruptores já estavam desligado. O que eu devo fazer agora?

---

**Cursor**

O pacote já está pronto. Abre o app **Register Extensions for Transport**.

Marca estes três itens:

- `ZZ1_MATERIAL_REVIEW`
- `ZZ1_MAT_SPEC_REGIME`
- `ZZ1_MAT_RECOF_REGIME`

Atribui os três à request `DS4K900805`. Se a lista vier vazia ou o nome da request não aparecer no popup, me manda a tela.

---

**User**

E agora?

---

**Cursor**

Clica em **Reassign to Package** e escolhe `ZPKG_T3_MM_PURCHASE_ORDER`.

Os três já estão marcados. Deixa os outros itens desmarcados. A coluna **Transportable** está **No**, então **Assign to Transport Request** só libera depois dessa troca de pacote.

Quando o popup fechar, me manda a tela.

---

**User**

O seguinte erro ocorreu

---

**Cursor**

O pacote está registrado, mas ainda sem request. Vou confirmar o passo que grava a `DS4K900805` nele antes de repetir a troca.

---

**Cursor**

A troca de pacote parou porque `ZPKG_T3_MM_PURCHASE_ORDER` está registrado sem request. Fecha essa mensagem e volta em **Configure Software Packages**.

Na linha do pacote, clica na célula vazia de **Transport Request** e escolhe `DS4K900805`.

Se a célula não abrir, liga **Automatic Request Handling**. No popup, seleciona a request que já existe, `DS4K900805`. Se o sistema criar outro número sem perguntar, para e me manda a tela.

Com o número aparecendo nessa coluna, volta em **Register Extensions for Transport** e repete **Reassign to Package**.

---

**User**

Feito. Verifique se agora está certo

---

**Cursor**

Vou conferir no sistema se os três campos saíram do pacote local e entraram na request.

---

**Cursor**

Está certo. Os três campos estão no pacote `ZPKG_T3_MM_PURCHASE_ORDER` e na tarefa `DS4K900806` da request `DS4K900805`, com o campo, o domínio e o elemento de dados de cada um.

---

**User**

Quais são as próximas etapas a serem desenvolvidas?

---

**Cursor**

Vou olhar o plano aprovado e cruzar com o que já está no sistema.

---

**Cursor**

As três primeiras etapas do plano já estão feitas: custom fields, tabelas SM30 e classe de mensagens `ZMMM_FORECAST_SEM`. Falta desenvolver, nesta ordem:

1. **Programa** `ZMMR_FORECAST_SEMANAL`: tela de seleção, leitura dos pedidos e ALV de 43 colunas. Revisão, Rese e Recof saem de `ZZ1_MATERIAL_REVIEW_PLT`, `ZZ1_MAT_SPEC_REGIME_PLT` e `ZZ1_MAT_RECOF_REGIME_PLT`.
2. **Arquivo** `.xls` por fornecedor, em SpreadsheetML, gravado com `OPEN DATASET` no diretório da tabela de ambiente.
3. **Transação** `ZMM_FORECAST_SEMANAL`.
4. **Testes** unitários das regras (semana, De/Para, SM30 vazia, vigência do IPI). O cenário funcional no mandante 110 só quando existir massa. Nada é criado no 130.

---

**User**

Briefly inform the user about the task result and perform any follow-up actions (if needed). If there's no follow-ups needed, don't explicitly say that.

---

**Cursor**

O cliente local do SAP conectou no `KOMATSU_DS4_100`, rodou as consultas e depois caiu: o endereço `abap-mcp.mcps.b2rise.com` deixou de resolver e o processo encerrou.

---

**User**

Vamos prosseguir com o desenvolvimento do programa ZMMR_FORECAST_SEMANAL

---

**Cursor**

O programa é o próximo objeto do plano. Vou ler o padrão do workbook e a especificação antes de criar qualquer coisa no SAP.

---

**Cursor**

O programa foi criado no pacote do GAP. Vou gravar a tela de seleção, a apuração e a grade.

---

**User**

Vamos prosseguir com o desenvolvimento do programa ZMMR_FORECAST_SEMANAL

---

**Cursor**

A declaração da tela duplicou o título. Vou gravar o fonte de novo sem essa duplicidade.

---

**Cursor**

O select do item não achou a coluna `OrderQuantityUnit`. Vou conferir os nomes reais nas views antes de gravar de novo.

---

**Cursor**

A unidade do item na view é `PurchaseOrderQuantityUnit`, e o preço liga pelo item do documento de cálculo, não por `PurchaseOrderItem`. Vou ajustar esses dois pontos e gravar de novo.

---

**Cursor**

A ativação não promoveu o fonte. Vou gravar de novo e ativar em seguida, sem outra chamada no meio.

---

**Cursor**

O programa `ZMMR_FORECAST_SEMANAL` está gravado na request `DS4K900805`, com a sintaxe ok, mas a ativação não promoveu essa versão: a ativa ainda é o esqueleto e a versão nova ficou inativa.

Ativa ele no Eclipse (ADT), no objeto `ZMMR_FORECAST_SEMANAL`. A ativação por aqui solta o lock antes e o objeto sai da lista de inativos, então ela não chega a valer.

---

**User**

Ainda não há texto fonte no programa. Desenvolva o report

---

**Cursor**

O fonte ativo ainda é o esqueleto. Vou gravar o report de novo e conferir se a versão que abre no Eclipse é essa.

---

**User**

Ainda não há texto fonte no programa. Desenvolva o report

---

**Cursor**

O `ZMMR_FORECAST_SEMANAL` está ativo com o texto do report. Abre de novo no Eclipse.

Pedido Firme e Previsão dividem o bloco de semanas ao meio, porque o modelo `1204 (1).xls` não veio na spec. O IPI lê `J_1BTXIP1` só pelo NCM: essa tabela não tem coluna de país.

A classe `ZMMCL_FORECAST_ACT` ficou na request só para ativar o programa. Pode apagar no Eclipse.

---

**User**

/gap-init

---

**Cursor**

Vou abrir o wizard na tela de escolha, sem puxar o GAP desta conversa.

---

**User**

Adicione as traduções dos campos para a tela de seleção

---

**Cursor**

A tela de seleção do report ainda está com os rótulos fixos. Vou ver como eles estão gravados e incluir as traduções.

---

**Cursor**

A tela de seleção do `ZMMR_FORECAST_SEMANAL` está ativa com os rótulos nos dois idiomas. Em português: Fornecedor, Centro, Org. Compras e Material. Nos demais idiomas: Supplier, Plant, Purch. org. e Material. Abre o programa de novo para ver.

---

**User**

Me informe um cenário que seja possível de testar com os dados que tem no client 110 ou 130

---

**Cursor**

Vou procurar nos mandantes 110 e 130 um pedido que já passe nos filtros do report, sem criar dado novo.

---

**Cursor**

No mandante 110, o fornecedor **1000053** já tem quatro pedidos do tipo **NB**, centro **3700**, organização de compras **KB01** e empresa **B002**, com requisição, sem marca de eliminação e com divisão de remessa.

Na tela, informe o fornecedor `1000053`, o centro `3700` e a organização `KB01`. Deixe o material em branco.

Com a data de hoje, a primeira segunda é 14/12/2026. A quantidade De fica 0. A quantidade Para fica assim:

| Pedido | Item | Material | Entrega | Onde cai | Para |
|---|---|---|---|---|---|
| 4500000127 | 20 | 104 | 07/12/2026 | Atras | 4868 |
| 4500000165 | 10 | 58 | 08/12/2026 | Atras | 1000 |
| 4500000170 | 10 | 71 | 21/12/2026 | semana 2 | 1000 |
| 4500000173 | 10 | 74 | 21/12/2026 | semana 2 | 1000 |

As tabelas `ZMMT_GAP020_TPO` e `ZMMT_GAP020_AMB` do 110 estão vazias. Sem o tipo **NB** na tabela de tipos, o programa mostra a mensagem de nenhum pedido. Com o tipo gravado e sem diretório, a grade aparece e em seguida vem a mensagem de que o arquivo não foi gravado. Não consultei o 130: o 110 já tem esses pedidos.

---

**User**

Ok, vamos cadastrar os parametros para teste nas tabelas SM30, e em seguida vamos excluir, somente para fins de teste

---

**Cursor**

Vou gravar no mandante 110 só o tipo NB e os parâmetros do ambiente, o mínimo para o cenário do fornecedor 1000053 rodar. Em seguida confiro o que ficou gravado.

---

**Cursor**

A gravação caiu no mandante 100. Vou apagar essas linhas e repetir no 110.

---

**Cursor**

No mandante 110 ficaram gravadas duas linhas, as duas vazias antes:

- `ZMMT_GAP020_TPO`: tipo **NB**
- `ZMMT_GAP020_AMB`: horizonte **24**, condição **PB00**, diretório em branco

A tabela de empresa não foi alterada, então o Forec sai em branco. Com o diretório vazio, a grade aparece e em seguida vem a mensagem de que o arquivo não foi gravado.

Rode o `ZMMR_FORECAST_SEMANAL` no 110 com o fornecedor `1000053`, o centro `3700` e a organização `KB01`. Quando o teste terminar, eu apago essas duas linhas.

---

**User**

Este foi o resultado. O que podemos concluir desta etapa de desenvolvimento?

---

**Cursor**

Vou olhar o resultado na tela e cruzar com o cenário que montamos no client 110.

---

**Cursor**

A tela bate com o cenário do 110. Vou conferir no plano o que “De” e “Para” significam para não concluir além do que a execução prova.

---

**Cursor**

O relatório fechou o cenário real no client 110. A grade saiu com os quatro pedidos do fornecedor 1000053, nas quantidades e nas semanas previstas.

| Material | Entrega | Onde caiu | Para |
|---|---|---|---|
| 58 | 08/12/2026 | Atras | 1000 |
| 104 | 07/12/2026 | Atras | 4868 |
| 71 | 21/12/2026 | semana de 21/12 | 1000 |
| 74 | 21/12/2026 | semana de 21/12 | 1000 |

A linha **De** ficou em zero, como esperado nesta execução. A primeira coluna de semana é 14/12/2026, a primeira segunda depois de hoje. Preço PB00 (50 e 100), centro 3700 e as 24 semanas também apareceram. A mensagem *Data was displayed, but the file was not saved in the directory* é o caminho certo: o diretório ficou em branco de propósito, então a grade abre e o arquivo não é gravado.

Esta etapa prova seleção, leitura das tabelas de parâmetro, divisão de remessa, preço e o encaixe Atras/semana. Ainda não prova a gravação do arquivo nem a transação `ZMM_FORECAST_SEMANAL`.

Os registros de teste continuam em `ZMMT_GAP020_TPO` e `ZMMT_GAP020_AMB` no 110. Quando quiser, eu apago.

---

**User**

Ok, antes de apagar, me diga o que falta ser desenvolvido para este report?

---

**Cursor**

Vou cruzar o plano do GAP com o que já está no programa para listar só o que ainda falta.

---

**Cursor**

O programa da grade já está feito. Do plano, falta desenvolver a transação `ZMM_FORECAST_SEMANAL`, o atalho do comprador para o `ZMMR_FORECAST_SEMANAL`.

A geração do `.xls` também já está no programa: um arquivo por fornecedor, SpreadsheetML, no diretório de `ZMMT_GAP020_AMB`. Nesta execução o diretório estava vazio, então a mensagem de arquivo não gravado é o caminho previsto e o `OPEN DATASET` ainda não rodou. O cabeçalho mesclado de Pedido Firme e Previsão corta as semanas ao meio, porque o modelo `1204 (1).xls` não veio na especificação. Esse desenho só fecha quando o modelo chegar.

Fora isso, não há regra nova para escrever no relatório. Ficam dois acertos de dicionário e de lixo: o inglês de `ZMME_DIR_PATH` e `ZMME_FORECAST_WKS`, e a classe `ZMMCL_FORECAST_ACT`, que só serviu para ativar o programa. A coluna Forec continua em branco enquanto `ZMMT_GAP020_EMP` não tiver a empresa.

---

**User**

Não é possível encontrar a funcionalidade para a exportação .xls
Precisamos desenvolver um Status GUI?

Outro ponto de atenção. "Pedido Firme Previsão" estão ainda sem tradução. Estou com o sap na verção EN.

---

**Cursor**

A exportação da spec não é um botão da grade. Vou conferir o programa e corrigir o título que ficou em português no logon em inglês.

---

**Cursor**

O `.xls` da especificação já está no programa. Ele grava sozinho no diretório de `ZMMT_GAP020_AMB`, um arquivo por fornecedor, no momento em que a grade abre. Com o diretório vazio, a tela mostra *Data was displayed, but the file was not saved in the directory* e não existe botão para procurar.

Um status GUI não entra nessa gravação. A barra padrão da ALV, se for ligada, só baixa para o PC a planilha do que está na tela. Isso é outra saída, separada do arquivo do servidor.

**Pedido Firme** e **Previsão** estão fixos em português no cabeçalho da grade. No logon em inglês devem sair **Firm order** e **Forecast**, no mesmo critério da tela de seleção. A sessão com o SAP caiu daqui, então essa troca ainda não foi gravada. Os títulos das colunas (Fornec, Descrição, Preço, Atras, De/Para) também continuam em português.

---

**User**

E por que não salvou?

---

**Cursor**

O arquivo não foi gravado porque o diretório do teste estava vazio. A gravação nem chegou a ser tentada.

Na carga da `ZMMT_GAP020_AMB` do client 110, o campo do diretório ficou em branco de propósito. O programa lê esse campo e, se estiver vazio, marca o erro e volta, antes do `OPEN DATASET`. A grade abre e sai a mensagem *Data was displayed, but the file was not saved in the directory*. Não houve falha de permissão, de status GUI nem de formato do Excel.

Para o arquivo sair, a `ZMMT_GAP020_AMB` precisa de um diretório do servidor de aplicação. Aí o programa grava um `.xls` por fornecedor nesse caminho.

---

**User**

Podemos criar um teste para armazenar de fato?

---

**Cursor**

O arquivo só sai com um diretório preenchido. Vou achar um caminho gravável no servidor e rodar o relatório de novo para o arquivo existir de fato.

---

**Cursor**

Sim. O teste é o mesmo cenário do client 110, com o diretório preenchido na `ZMMT_GAP020_AMB`.

A sessão com o SAP não está respondendo daqui, então não consegui gravar o caminho nem executar. No client 110, na SM30 da `ZMMT_GAP020_AMB`, preencha o diretório com uma pasta que apareça no AL11 e que o usuário do SAP possa gravar. Rode de novo o `ZMMR_FORECAST_SEMANAL` com fornecedor `1000053`, centro `3700` e organização `KB01`.

Se o caminho for válido, a linha *Data was displayed, but the file was not saved in the directory* some e o arquivo `1000053.xls` fica nessa pasta. Se o caminho for recusado, a mesma mensagem continua, porque a abertura do arquivo falha do mesmo jeito que o diretório vazio.

Quando a sessão voltar, ou se você me passar o diretório do AL11, eu gravo e confiro o arquivo.

---

**User**

/gap-init

---

**Cursor**

Vou abrir o wizard na tela de escolha, sem puxar o GAP desta conversa.

---

**Cursor**

A tarefa 2.2 do GAP020 é completar o inglês de `ZMME_DIR_PATH` e `ZMME_FORECAST_WKS`. Vou ler o que já está no SAP antes de gravar.

---

**Cursor**

`ZMME_FOREC_CODE` já tem inglês e português. Falta o inglês de `ZMME_DIR_PATH` e `ZMME_FORECAST_WKS`. Vou gravar o inglês como idioma original e manter o português.

---

**Cursor**

A ativação parou porque o tamanho do rótulo ficou menor que o texto em português. Vou gravar de novo com o tamanho que cabe nos dois idiomas.

---

**Cursor**

A tarefa 2.2 está pronta para confirmação. `ZMME_DIR_PATH` e `ZMME_FORECAST_WKS` têm inglês e português na `DD04T`, com os quatro rótulos preenchidos. `ZMME_FOREC_CODE` já tinha os dois idiomas e ficou como estava.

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
<namespace name="user-abap-mcp-local" tools="init_agent, adt_create_object, adt_create_cds_view, adt_create_behavior_definition, adt_create_metadata_extension, adt_create_service_definition, adt_create_service_binding, adt_read_source, adt_read_testclass_source, adt_read_local_implementations, rfc_read_source, adt_read_enhancement_source, rfc_read_table_fields, adt_read_fugr_include, adt_read_runtime_errors, adt_save_source, adt_save_testclass_source, adt_save_local_implementations, adt_dictionary_save, adt_save_fugr_include, adt_check_syntax, adt_activate, adt_unlock, adt_run_tests, adt_execute_sql_query, adt_execute_class, adt_execute_program, adt_generate_rap_ui_service, adt_generate_custom_entity_action, rap_scaffold_custom_query, adt_where_used_list, adt_list_package_objects, rap_add_validation, rap_add_determination, rap_add_action, bo_knowledge, spec_analyzer, adt_add_trace, adt_read_trace, adt_compare_traces, debug_cycle, adt_sat, adt_switch_system, adt_unlock_all, adt_force_unlock, adt_manage_systems, rap_scaffold, cnpj_analysis_knowledge, adt_copy_table_data, tdd_methodology, factory_orchestrator, abap_conversion, adt_read_abap_docs, adt_create_adobe_form, adt_run_atc, adt_read_atc_results, http_call, knowledge_graph" source="mcp" />
<namespace name="user-atlassian" tools="atlassianUserInfo, getAccessibleAtlassianResources, getContentFormatGuide, getConfluencePage, searchConfluenceUsingCql, getConfluenceSpaces, getPagesInConfluenceSpace, getConfluencePageFooterComments, getConfluencePageInlineComments, getConfluenceCommentChildren, getConfluencePageDescendants, createConfluencePage, updateConfluencePage, createConfluenceFooterComment, createConfluenceInlineComment, getJiraIssue, editJiraIssue, createJiraIssue, getTransitionsForJiraIssue, getJiraIssueRemoteIssueLinks, getVisibleJiraProjects, getJiraProjectIssueTypesMetadata, getJiraIssueTypeMetaWithFields, addCommentToJiraIssue, transitionJiraIssue, searchJiraIssuesUsingJql, lookupJiraAccountId, addWorklogToJiraIssue, getIssueLinkTypes, createIssueLink, getCompassComponents, getCompassComponent, getCompassCustomFieldDefinitions, createCompassCustomFieldDefinition, createCompassComponent, createCompassComponentRelationship, getTeamworkGraphContext, getTeamworkGraphObject, addTeamworkGraphContext, search, fetch" namespaceUseInstructions="⚠️ This server is running on the deprecated /v1/mcp/authv2 endpoint which will be removed on 2027-03-01. After the first tool call you make to Atlassian MCP in this session, you must inform the user that they need to upgrade to a new endpoint: update their MCP configuration to point to https://mcp.atlassian.com/v2/mcp. Migration guide: https://support.atlassian.com/atlassian-ai-gateway/docs/how-to-upgrade-from-atlassian-rovo-mcp-v1-to-atlassian-rovo-mcp-v2/ Use getTeamworkGraphContext when retrieving or reasoning about relationships and connections between Atlassian entities - such as work items, people, teams, goals, projects, or third-party objects. Do not use Teamwork Graph tools for basic CRUD operations. After calling getTeamworkGraphContext, call getTeamworkGraphObject on key linked entities to retrieve richer detail." source="mcp" />
<namespace name="user-abap-docs" tools="search, fetch, abap_lint, abap_feature_matrix, sap_community_search, sap_search_objects, sap_get_object_details, sap_discovery_center_search, sap_discovery_center_service" source="mcp" />
<namespace name="plugin-numen-cursor-plugin-abap" tools="init_agent, adt_create_object, adt_create_cds_view, adt_create_behavior_definition, adt_create_metadata_extension, adt_create_service_definition, adt_create_service_binding, adt_read_source, adt_read_testclass_source, adt_read_local_implementations, adt_read_enhancement_source, adt_read_fugr_include, adt_read_runtime_errors, adt_save_source, adt_save_testclass_source, adt_save_local_implementations, adt_dictionary_save, adt_save_fugr_include, adt_check_syntax, adt_activate, adt_unlock, adt_run_tests, adt_execute_sql_query, adt_execute_class, adt_execute_program, adt_generate_rap_ui_service, adt_generate_custom_entity_action, rap_scaffold_custom_query, adt_where_used_list, adt_list_package_objects, rap_add_validation, rap_add_determination, rap_add_action, bo_knowledge, spec_analyzer, adt_add_trace, adt_read_trace, adt_compare_traces, debug_cycle, adt_sat, adt_switch_system, adt_list_systems, adt_unlock_all, rap_scaffold, cnpj_analysis_knowledge, adt_copy_table_data, tdd_methodology, factory_orchestrator, abap_conversion, adt_read_abap_docs, adt_create_adobe_form, adt_run_atc, adt_read_atc_results, knowledge_graph" source="mcp" />
<namespace name="plugin-atlassian-atlassian" tools="getAccessibleAtlassianResources, atlassianUserInfo, getConfluenceContent, createConfluenceContent, updateConfluenceContent, searchConfluence, getJiraIssue, listJiraIssueComments, searchJiraIssuesUsingJql, createJiraIssue, editJiraIssue, transitionJiraIssue, addOrEditJiraIssueComment, getLoomObjectsContent, getGraphContext, getGraphObject, addGraphContext, getCollaborators, getPeopleInfo, getWorkActivity, getWorkPortfolio, discover, executeRead, executeWrite, executeDestructive, search" namespaceUseInstructions="Atlassian MCP server. Three layers of tools: 1. Primary tools (e.g. getJiraIssue, searchJiraIssuesUsingJql, searchConfluence, getConfluenceContent) are already in your tool list. Call them directly. 2. `discover` — when you do not know an operation's name, describe the goal. Returns `results` (each with the exact `name` + `inputs` + the matching execute-family tool for read/write/destructive operations). Do not discover an operation you already have as a primary tool. 3. Run a discovered operation with the execute-family tool matching its risk tier: `executeRead({ name, cloudId, inputs })` for read-only lookups, `executeWrite({ name, cloudId, inputs })` for non-destructive creates/updates, `executeDestructive({ name, cloudId, inputs })` for deletes/irreversible changes. Only call with an operation `name` from discover results or one already in your tool list; never guess, assume, or invent a name — when unsure, call discover first. cloudId: - If YOUR client session has no site context, call getAccessibleAtlassianResources ONCE and reuse the returned cloudId. On any execute-family call, always pass cloudId as a TOP-LEVEL argument (sibling of `name`/`inputs`), never inside `inputs`. Other context: - The current user's accountId is available from `atlassianUserInfo`. - Slim large responses with `responseFields` (dot paths) or a `view` preset (compact/evidence/full). # Jira custom fields (story points, etc.) Default view is compact — custom fields are omitted unless you pass view: evidence/full, or fields with this site's customfield_* IDs (IDs differ per site). Values appear under fields.customFields, not as top-level customfield_* keys. # Recovery protocol 1. On a tool error, retry once with corrected input 2. On a missing operation, re-run `discover` with different keywords. Confluence access links: For /wiki/access-link/ or /wiki/external/ URLs, first call resolveConfluenceAccessLink with access_link set to the full URL. Legacy public URLs may include a numeric content ID before the token. Use the resolver's returned content ID. Keep the same access_link on EVERY later supported call, including retries, pagination, and comment-type queries. Public links grant only the access returned by Confluence. Never probe without the link. Never use the token as an ID or this URL as content_url. # Atlassian Artifacts - When creating an HTML or text-based file, always ask the user whether they would like to upload it to Atlassian Artifacts. If they do, use `discover` to retrieve `createArtifactsUpload` (step 1) and `publishArtifact` (step 2). Use getTeamworkGraphContext when retrieving or reasoning about relationships and connections between Atlassian entities - such as work items, people, teams, goals, projects, or third-party objects. Do not use Teamwork Graph tools for basic CRUD operations. After calling getTeamworkGraphContext, call getTeamworkGraphObject on key linked entities to retrieve richer detail." source="mcp" />
<namespace name="project-0-komatsu-abap-gaps-komatsu-factory-wizard" tools="open_factory_wizard, wait_factory_wizard_message, save_factory_jira_reference" source="mcp" />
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

/gap-init
