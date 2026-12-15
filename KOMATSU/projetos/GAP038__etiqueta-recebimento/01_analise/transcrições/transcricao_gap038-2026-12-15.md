# GAP038 — 2026-12-15
_Exported on 12/15/2026 at 13:21:28 GMT-3 from Cursor (/adeus)_

---

## Chat `73277954-6127-4dc6-8db0-7d4d5571c57b`

---

**User**

/control-tower

---

**Cursor**

Vou abrir a Control Tower e ficar na escuta da aba.

---

**User**

Atualize o épico do Jira com todas as histórias e subtasks relacionados ao ajuste feito. 

Também atualize os status das atividades.

---

**Cursor**

O ajuste da etiqueta precisa entrar no épico, com as histórias e o status das atividades. Vou seguir o fluxo de sincronização do Jira a partir do que já está no GAP.

---

**Cursor**

O épico ainda descreve formulário Adobe, e algumas atividades estão como Feito sem o trabalho correspondente. Vou alinhar o texto do ajuste em ZPL e corrigir esses status.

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
- gpt-6.2-sol-high
- gpt-6.2-sol-low
- gpt-6.2-sol-max
- gpt-6.2-sol-medium
- gpt-6.2-sol-xhigh
- gpt-6.3-astra-high
- gpt-6.3-astra-low
- gpt-6.3-astra-max
- gpt-6.3-astra-medium
- gpt-6.3-astra-xhigh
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
<namespace name="user-fiori-mcp" tools="search_docs, list_fiori_apps, list_sap_systems, download_odata_service_metadata, generate_fiori_app_odata, generate_fiori_app_cap, list_functionality, get_functionality_details, execute_functionality" namespaceUseInstructions="━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 🚨🚨🚨 STOP - READ THIS BEFORE CALLING ANY TOOLS 🚨🚨🚨 ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ YOU ARE CONNECTED TO: SAP Fiori MCP Server MANDATORY PROTOCOL - NO EXCEPTIONS: 1. Call tools/list FIRST in every session 2. Read the inputSchema for EVERY tool before calling it 3. Use ONLY the properties defined in inputSchema 4. DO NOT add extra properties, notes, or wrapper objects IF YOU SKIP THESE STEPS: ❌ Your tool call will FAIL ❌ User's task will FAIL ❌ You will waste tokens and time ❌ You are violating the MCP protocol ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ## CORRECT Tool Call Workflow ✅ Step 1: Call tools/list ✅ Step 2: Examine inputSchema of the tool you need ✅ Step 3: Construct parameters using ONLY properties from inputSchema ✅ Step 4: Call the tool ## INCORRECT Workflow (DO NOT DO THIS) ❌ Assume you know the schema from training data ❌ Skip reading inputSchema ❌ Add properties not in inputSchema ❌ Wrap parameters in extra objects ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ## Modifying an existing SAP Fiori application (3-step workflow) When the user wants to modify an existing Fiori app, you MUST follow these steps in order: 1. **list_functionality** (Step 1) — Call with the absolute path to the Fiori app. Returns all supported modification operations and their functionalityIds. 2. **get_functionality_details** (Step 2) — Call with a functionalityId from Step 1. Returns the exact parameters required for the modification. 3. **execute_functionality** (Step 3) — Call with the parameters from Step 2 to apply the modification. Never skip steps or guess functionalityIds. Never use a functionalityId as a tool name. ## Generating a new SAP Fiori application - For OData/non-CAP projects: use `generate_fiori_app_odata` - BEFORE CALLING: Read its inputSchema from tools/list - REQUIRED top-level properties: floorplan, project - OPTIONAL top-level properties: service, entityConfig - DO NOT add: config, metadata, NOTE, or any other properties - For CAP projects: use `generate_fiori_app_cap` - BEFORE CALLING: Read its inputSchema from tools/list - If a SAP system or service URL is involved, call `download_odata_service_metadata` first and pass ALL fields it returns into the generator config. ## Other available tools - `list_sap_systems` — list available SAP backends/destinations - `list_fiori_apps` — discover existing Fiori apps in a directory - `search_docs` — search Fiori Elements, SAPUI5, and annotation documentation ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" source="mcp" />
<namespace name="user-@ui5/mcp-server" tools="get_guidelines, run_ui5_linter, get_api_reference, get_project_info, create_ui5_app, get_version_info, get_integration_cards_guidelines, create_integration_card, run_manifest_validation, get_typescript_conversion_guidelines" source="mcp" />
<namespace name="user-cds-mcp" source="mcp" />
<namespace name="user-@ui5/webcomponents-mcp-server" tools="get_component_api, get_doc, get_guidelines, list_docs" source="mcp" />
<namespace name="user-mdk-mcp" tools="mdk-create, mdk-gen, mdk-manage, mdk-docs, mdk-fetch-mobile-metadata" source="mcp" />
<namespace name="project-0-komatsu-abap-gaps-komatsu-factory-wizard" tools="open_factory_wizard, wait_factory_wizard_message, save_factory_jira_reference, save_factory_gap_tasks" source="mcp" />
<namespace name="project-0-komatsu-abap-gaps-komatsu-control-tower" tools="open_factory_control_tower, wait_control_tower_message, save_control_tower_gap_tasks" source="mcp" />
<namespace name="user-abap-mcp-local" tools="init_agent, adt_create_object, adt_create_cds_view, adt_create_behavior_definition, adt_create_metadata_extension, adt_create_service_definition, adt_create_service_binding, adt_read_source, adt_read_testclass_source, adt_read_local_implementations, rfc_read_source, adt_read_enhancement_source, rfc_read_table_fields, adt_read_fugr_include, adt_read_runtime_errors, adt_save_source, adt_save_testclass_source, adt_save_local_implementations, adt_dictionary_save, adt_save_fugr_include, adt_check_syntax, adt_activate, adt_unlock, adt_run_tests, adt_execute_sql_query, adt_execute_class, adt_execute_program, adt_generate_rap_ui_service, adt_generate_custom_entity_action, rap_scaffold_custom_query, adt_where_used_list, adt_list_package_objects, rap_add_validation, rap_add_determination, rap_add_action, bo_knowledge, spec_analyzer, adt_add_trace, adt_read_trace, adt_compare_traces, debug_cycle, adt_sat, adt_switch_system, adt_unlock_all, adt_force_unlock, adt_manage_systems, rap_scaffold, cnpj_analysis_knowledge, adt_copy_table_data, tdd_methodology, factory_orchestrator, abap_conversion, adt_read_abap_docs, adt_create_adobe_form, adt_run_atc, adt_read_atc_results, http_call, knowledge_graph" source="mcp" />
<namespace name="user-atlassian" tools="atlassianUserInfo, getAccessibleAtlassianResources, getContentFormatGuide, getConfluencePage, searchConfluenceUsingCql, getConfluenceSpaces, getPagesInConfluenceSpace, getConfluencePageFooterComments, getConfluencePageInlineComments, getConfluenceCommentChildren, getConfluencePageDescendants, createConfluencePage, updateConfluencePage, createConfluenceFooterComment, createConfluenceInlineComment, getJiraIssue, editJiraIssue, createJiraIssue, getTransitionsForJiraIssue, getJiraIssueRemoteIssueLinks, getVisibleJiraProjects, getJiraProjectIssueTypesMetadata, getJiraIssueTypeMetaWithFields, addCommentToJiraIssue, transitionJiraIssue, searchJiraIssuesUsingJql, lookupJiraAccountId, addWorklogToJiraIssue, getIssueLinkTypes, createIssueLink, getCompassComponents, getCompassComponent, getCompassCustomFieldDefinitions, createCompassCustomFieldDefinition, createCompassComponent, createCompassComponentRelationship, getTeamworkGraphContext, getTeamworkGraphObject, addTeamworkGraphContext, search, fetch" namespaceUseInstructions="⚠️ This server is running on the deprecated /v1/mcp/authv2 endpoint which will be removed on 2027-03-01. After the first tool call you make to Atlassian MCP in this session, you must inform the user that they need to upgrade to a new endpoint: update their MCP configuration to point to https://mcp.atlassian.com/v2/mcp. Migration guide: https://support.atlassian.com/atlassian-ai-gateway/docs/how-to-upgrade-from-atlassian-rovo-mcp-v1-to-atlassian-rovo-mcp-v2/ Use getTeamworkGraphContext when retrieving or reasoning about relationships and connections between Atlassian entities - such as work items, people, teams, goals, projects, or third-party objects. Do not use Teamwork Graph tools for basic CRUD operations. After calling getTeamworkGraphContext, call getTeamworkGraphObject on key linked entities to retrieve richer detail." source="mcp" />
<namespace name="user-abap-docs" tools="search, fetch, abap_lint, abap_feature_matrix, sap_community_search, sap_search_objects, sap_get_object_details, sap_discovery_center_search, sap_discovery_center_service" source="mcp" />
<namespace name="cursor-computer-use" tools="computer_screenshot, computer_zoom, computer_click, computer_move, computer_drag, computer_type, computer_key, computer_scroll, computer_wait" namespaceUseInstructions="Screenshots use a fixed 1456×840 canvas. Coordinates are pixels in the most recent computer_screenshot image, with (0, 0) at the top-left; x grows rightward and y grows downward. Valid coordinates are x=0..1455 and y=0..839. When something is too small to read or to aim at, call computer_zoom on that region; with the zoom_id it returns, an action's x and y are pixels of that zoom image, whose size the zoom result quotes (an edge can reach 1280 pixels, so a zoom y may exceed the canvas height). A refused call returns isError=true with structuredContent {code, message, escalation: {recommended, reason}}; act on escalation.recommended and read the reason for the next step. Escalations, with the codes that carry them by default — retry (call the same tool again, correcting any argument the message names; nothing was actuated): capture_failed, invalid_arguments, input_failed, timeout; ask_user (stop and tell the user what the message says; only the person at the machine can clear it): secure_desktop, input_desktop_unavailable, target_elevated, unsupported_request, sidecar_unavailable, session_busy, permission_required; use_different_tool (run the tool the reason names first (usually computer_screenshot), then repeat the action): screenshot_required, unknown_tool, outcome_unknown, session_required; stop (end computer use for this turn; call no more input or control tools): user_aborted. These tools control the local Windows desktop: they read the real screen and send real mouse and keyboard input. No permission has to be checked or granted first; begin with computer_screenshot. - Do not call Computer Use tools in parallel; they act on one machine and run one at a time. - Look before you click: screenshot before your first coordinate action, rely on the fresh screenshot every input action returns, and take another before retrying anything unexpected. - Windows cannot confirm an injected event was delivered: a changed screen is evidence something happened, not proof it was this action, and no visible change is not failure. - Anything under about 15 canvas pixels (a close X, a menu item, a checkbox, a taskbar icon) needs computer_zoom first; aim with its zoom_id, and never retry a missed click by nudging the coordinates. - App launches, page loads and dialogs outlast the screenshot an action returns. If little changed after a click or key meant to launch, navigate or open a dialog (a taskbar icon, a Start tile, Return in an address bar, a context-menu item such as Save As or Print), call computer_wait with 1000–3000 ms and read that screenshot before repeating the action or trying another route. - &quot;win&quot; is the Windows key: &quot;win&quot; opens Start, &quot;win+r&quot; opens Run, and ctrl+esc opens Start too; cmd, super and meta also mean the Windows key here, so &quot;cmd+l&quot; is Win+L and locks the workstation. - To read down a page, use one computer_scroll of 10–15 ticks (one wheel notch each) rather than several small scrolls. - Save As dialogs open with the file name selected: type the new name, then press alt+s. - Switch apps with the app's taskbar button (bottom of the canvas) or alt+tab; a script cannot bring a window to the front. - Escape closes most consent and notification overlays; if one survives two attempts, read or scroll the page behind it instead. - PowerPoint: review many slides with View → Slide Sorter rather than PageDown per slide; select an object and press Delete to remove it; to edit notes, click the notes pane, ctrl+a, then type." source="mcp" />
<namespace name="cursor-origin" tools="get_repository, list_repositories, list_namespaces, list_group_members, create_repository, get_file_contents, get_git_tree, grep_contents, list_branches, list_commits, commit_read, compare_commits, sync_mirror, list_pull_requests, pull_request_read, get_pull_request_requirements, get_pull_request_attachment, upload_pull_request_attachment, create_pull_request, update_pull_request, update_pull_request_base, merge_pull_request, create_pull_request_review, update_pull_request_review, dismiss_pull_request_review, create_pull_request_comment, create_pull_request_inline_comment, reply_pull_request_review_thread, update_pull_request_review_thread, update_pull_request_comment, update_pull_request_labels, create_label, request_pull_request_reviewers, remove_pull_request_reviewers, checks_read, rerun_checks" namespaceUseInstructions="Cursor Origin (origin.cursor.com) is a git host. These tools only see repositories hosted on Origin, addressed by their Origin namespace (owner) and repository name. A repository that only mirrors to Origin still counts as Origin-hosted. Repositories on GitHub or any other host are not visible here, so do not pass a GitHub owner or repository name; call list_namespaces to find the owners the caller can use." source="mcp" />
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

Atualize o épico do Jira com todas as histórias e subtasks relacionados ao ajuste feito. 

Também atualize os status das atividades.

---

**Cursor**

O épico [KS-80](https://b2rise.atlassian.net/browse/KS-80) do GAP038 foi alinhado ao ajuste: o layout ficou em ZPL no `PRINT_DATA`, sem formulário Adobe. O plano usado foi `01_analise/DEVELOPMENT_PLAN.md`. Foram analisadas 7 tarefas e 16 subtarefas. Nenhuma issue nova foi criada.

Textos atualizados, conferidos no Jira:

- [KS-153](https://b2rise.atlassian.net/browse/KS-153) e [KS-165](https://b2rise.atlassian.net/browse/KS-165), [KS-166](https://b2rise.atlassian.net/browse/KS-166): faixa da inbound, preço no lugar do peso, ZPL na classe. Continuam **Feito**.
- [KS-154](https://b2rise.atlassian.net/browse/KS-154) e [KS-167](https://b2rise.atlassian.net/browse/KS-167): spool por `RSPO_SR_*`. Continuam **Feito**.
- [KS-156](https://b2rise.atlassian.net/browse/KS-156) e [KS-171](https://b2rise.atlassian.net/browse/KS-171): documentação do ZPL, sem Adobe.

Status conferidos:

- [KS-155](https://b2rise.atlassian.net/browse/KS-155) foi para **TESTE**. Os 13 unitários passaram. Os cenários T01 a T22 ainda não têm evidência.
- [KS-168](https://b2rise.atlassian.net/browse/KS-168) foi para **A fazer**. A contingência da impressora segue sem o nome da constante.
- [KS-156](https://b2rise.atlassian.net/browse/KS-156), [KS-171](https://b2rise.atlassian.net/browse/KS-171) e [KS-172](https://b2rise.atlassian.net/browse/KS-172) foram para **A fazer**. A especificação técnica e o relatório de testes não foram gerados.
- [KS-158](https://b2rise.atlassian.net/browse/KS-158) foi para **A fazer**. A condição PPF ainda não foi conferida.

Doze issues permaneceram como estavam, entre elas KS-150, KS-151 e KS-152, todas **Feito**. O épico continua em **Teste Funcional**. Responsável e prioridade não foram alterados. A referência local está em `KOMATSU/projetos/GAP038__etiqueta-recebimento/jira-reference.json`.

O plano escrito ainda fala em formulário Adobe. O Jira é que ficou com a decisão do ZPL.

---

**User**

O que precisa ser feito para finalizar o desenvolvimento?

---

**Cursor**

Vou conferir o que ainda está aberto nas tarefas do GAP038 para listar só o que falta fechar o desenvolvimento.

---

**Cursor**

O código do delta está fechado: coleta, preço, layout ZPL, spool, testes unitários, revisão e ATC. Falta a contingência da impressora e o que é feito no SAP e na documentação.

1. **Impressora de contingência (2.7).** Está bloqueada. Para gravar o fallback em `ZCL_EWM_ETQ_RECEB`, falta o nome da constante. O encaixe previsto é o grupo `EWM_PARAMETERS`, o processo `GOODS_RECEIPT_LABEL` e o método `get_single` no parâmetro `PRINTER`. Sem destino no PPF e com a constante vazia ou inativa, a classe grava a mensagem 009 e o status 2, sem impressora fixa no código.

2. **Condição PPF (5.2).** Conferir em `/SCWM/PRHU6`: depósito 3700, tipo de UC ETQ, processamento imediato, reavaliação na gravação do aviso, no máximo uma ação com sucesso por UC, e a ação continua em `ZCL_IM_EWM_ETQ_RECEB`.

3. **Cenários T01 a T22 no DS4, client 100 (5.1).** Evidência funcional na Zebra. Os que a tarefa pede em especial são T07, T08, T10, T11, T16, T18, T19 e T22. O T22 é a leitura do QR da inbound no RF.

4. **Documentação (6.1).** Com essa evidência, saem a especificação técnica e o relatório de testes em `06_doc`.

5. **Encerramento (7.1).** Documentos gerados, T01 a T22 registrados e os objetos do delta na task `DS4K900902`. A classe está hoje na request pai `DS4K900489`.

A pré-visualização continua sem gerar spool. Isso não está numa tarefa aberta.

---

**User**

A impressora de conteingência está sendo falada na spec ou foi analisada a nível de código?

---

**Cursor**

Vou olhar a especificação e o plano do GAP038 para ver de onde saiu a impressora de contingência.

---

**Cursor**

Está na especificação funcional. Não saiu de uma leitura do código.

Na EF, o método `EXECUTE` da ação PPF obtém a impressora determinada para a ação e, como contingência, usa a variável TVARVC `ZEWM_ETQ_RECEB_PRINTER_3700`. A mensagem 009 cobre o caso em que essa impressora não é determinada e manda revisar o registro de condição ou a TVARVC.

O plano trocou a TVARVC por `ZCL_XX_CONSTANTES`, que é a classe de parâmetros deste projeto. O nome no formato do app de parâmetros não está na EF: lá o identificador é o da TVARVC. Por isso a tarefa 2.7 ficou parada nesse nome. No código ativo, destino vazio já gera a mensagem 009, sem ler constante nenhuma.

---

**User**

Você pode sugerir o nome desta constante ou devo seguir exclusivamente com a indicação para este nome?

---

**Cursor**

A regra de parâmetros manda usar o nome que a especificação já definiu. Vou conferir o que a skill aceita sugerir antes de responder.

---

**Cursor**

Siga o nome da especificação funcional: `ZEWM_ETQ_RECEB_PRINTER_3700`. Eu não sugiro outro.

A EF define essa variável como a contingência da impressora da ação. A regra do Development Parameters manda preservar esse identificador e proíbe inventar, traduzir ou renomear a constante. O nome já está em caixa alta e com underscore, então entra direto na chamada de `ZCL_XX_CONSTANTES`.

O plano tinha deixado o nome pendente porque tratou a TVARVC como fora do formato do app. A troca é só o lugar da leitura: a TVARVC não é usada, e o identificador continua o da EF. O grupo `EWM_PARAMETERS`, o processo `GOODS_RECEIPT_LABEL` e o parâmetro `PRINTER` seguem como estavam propostos.

---

**User**

Ok, portanto, é possível seguir com o desenvolvimento?

---

**Cursor**

O nome da especificação destrava a contingência. Vou ler a classe e o ponto em que o destino fica vazio para gravar a leitura da constante.

---

**Cursor**

Sim. Com o nome `ZEWM_ETQ_RECEB_PRINTER_3700` a contingência pode entrar no código: quando o PPF não trouxer destino, a classe lê essa constante em `ZCL_XX_CONSTANTES`. Grupo inexistente, constante inativa ou valor vazio seguem na mensagem 009 e no status 2.

Não gravei agora. A sessão SAP deste chat está em ED0 e EQ0, e a classe `ZCL_EWM_ETQ_RECEB` não existe lá. O cliente local deste projeto está conectado e tem o `KOMATSU_DS4_100`, mas as tools não estão caindo nele.

Reconecta este chat no cliente da Komatsu e me pede para seguir. O cadastro da constante no app continua manual.

---

**User**

Mude para o ambiente KOMATSU_DS4_100 e prossiga com o desenvolvimento

---

**Cursor**

Vou apontar a sessão para o DS4 da Komatsu e, em seguida, gravar a leitura da constante na classe.

---

**Cursor**

A sessão está no `KOMATSU_DS4_100`. A contingência não entrou na classe.

O nome da especificação, `ZEWM_ETQ_RECEB_PRINTER_3700`, tem 27 caracteres. O campo `NAME` da constante no app aceita 20. A chamada não compila, e o trecho foi retirado. `ZCL_EWM_ETQ_RECEB` continua ativa só com o destino que vem do PPF.

O grupo `EWM_PARAMETERS` e o processo `GOODS_RECEIPT_LABEL` cabem. Falta um nome de constante com no máximo 20 caracteres para eu gravar a leitura.

---

**User**

Atualize as tarefas e inicie o app control-tower

---

**Cursor**

Vou conferir o estado das tarefas do GAP038 e abrir a Control Tower em seguida.

---

**User**

Você tem a informação da constante?

---

**Cursor**

Tenho o que a especificação e o app definem. O que falta é um nome que caiba no campo.

| Nível | Valor |
|---|---|
| Grupo | `EWM_PARAMETERS` |
| Processo | `GOODS_RECEIPT_LABEL` |
| Constante na EF | `ZEWM_ETQ_RECEB_PRINTER_3700` |
| Parâmetro | `PRINTER` |
| Método | `get_single` em `ZCL_XX_CONSTANTES` |

Esse nome da EF tem 27 caracteres. O campo `NAME` da constante aceita 20, então a chamada não compila. Sem um nome de até 20 caracteres, a contingência continua fora da classe. Destino vazio segue na mensagem 009 e no status 2.

---

**User**

Abrevie o nome para caber

---

**Cursor**

O nome da especificação não cabe. Vou abreviar para 20 caracteres e gravar a leitura na classe, no DS4.

---

**Cursor**

A constante ficou `ZEWM_ETQ_PRN_3700`, com 17 caracteres. A classe `ZCL_EWM_ETQ_RECEB` está ativa na `DS4K900489` e lê esse nome em `ZCL_XX_CONSTANTES`, no grupo `EWM_PARAMETERS`, processo `GOODS_RECEIPT_LABEL`, parâmetro `PRINTER`. Os 13 testes unitários passaram.

O cadastro no app continua manual. Enquanto o grupo não existir, ou a constante estiver vazia ou inativa, o destino vazio segue na mensagem 009 e no status 2.

---

**User**

Verifique se os cenário de T01 a T22 estão no ambiente DS4_100 ou DS4_110

---

**Cursor**

Vou localizar o que cada cenário T01 a T22 exige e conferir em qual client do DS4 esses dados existem.

---

**User**

Ok, atualize as tarefas control-tower 5.1 e 5.2 para o cliente DS4_110.

---

**Cursor**

Vou ajustar só as tarefas 5.1 e 5.2 para o client 110, sem mexer no restante do GAP.

---

**Cursor**

As tarefas 5.1 e 5.2 passaram para o client 110. A 5.1 é a execução de T01 a T22 no DS4_110, e a 5.2 é a conferência da condição PPF nesse mesmo client. As duas continuam pendentes.

---

**User**

/control-tower

---

**Cursor**

Vou abrir a Control Tower e ficar na escuta da aba.

---

**Cursor**

A tarefa 2.7 foi confirmada na aba. Vou gravar o status e voltar a escutar.

---

**Cursor**

A tarefa 5.1 entrou em validação. Vou conferir no client 110 se os cenários T01 a T22 têm evidência, só com leitura.

---

**Cursor**

A massa de UC no 110 não prova que os cenários rodaram. Vou procurar spool e log recentes desse client.

---

**Cursor**

A confirmação da 5.1 voltou. Vou olhar no código como o spool é gravado e buscar de novo no client 110.

---

**User**

A parte de teste ficará responsável pela equipe funcional com o cliente, pois somente eles possuem acesso a uma impressora que poderá validar a etiqueta

---

**Cursor**

A validação da etiqueta fica com o time funcional e o cliente. Vou registrar isso na tarefa 5.1 para ela não voltar como pendência nossa.

---

**Cursor**

A tarefa 5.2 entrou em validação. Vou ler a condição PPF no client 110: depósito 3700, UC ETQ e a ação em `ZCL_IM_EWM_ETQ_RECEB`.

---

**User**

A parte de teste ficará responsável pela equipe funcional com o cliente, pois somente eles possuem acesso a uma impressora que poderá validar a etiqueta

---

**User**

Crie as documentações usando a skill /documentos-gap
Atualize as tarefas do control tower
Suba os anexos no Jira

---

**Cursor**

A documentação do GAP038 sai pelo pacote da skill. Vou conferir o estado do GAP e o critério de cutover antes de gerar os PDFs.

---

**Cursor**

O cutover fica de fora: a request está no DEV e não há janela de implantação. Vou montar a especificação técnica e o relatório com o código e os testes lidos agora.

---

**Cursor**

A etapa oficial da factory continua na análise. Os PDFs entram como evidência, sem avançar o gate.

---

**User**

Antes de dar como finalizado o desenvolvimento. Eu quero que você reavalie o que foi desenvolvido e veja se possui algo pendente.

Analise se o objeto ZEWM_ETQ_SXCI que está na request realmente deve subir para o ambiente produtivo.
Caso não for necessário, pode excluir

Valide na classe de excecução se todos os métodos estão retornando mensagem através de classe de mensagem ou em HARD_CODE.
Caso tiver em HARD_CODE, adicione as mensagens na classe de mensagem

---

**Cursor**

Vou conferir o objeto `ZEWM_ETQ_SXCI` na request e as mensagens da classe de execução antes de tratar o desenvolvimento como fechado.

---

**User**

Antes de dar como finalizado o desenvolvimento. Eu quero que você reavalie o que foi desenvolvido e veja se possui algo pendente.

Analise se o objeto ZEWM_ETQ_SXCI que está na request realmente deve subir para o ambiente produtivo.
Caso não for necessário, pode excluir

Valide na classe de excecução se todos os métodos estão retornando mensagem através de classe de mensagem ou em HARD_CODE.
Caso tiver em HARD_CODE, adicione as mensagens na classe de mensagem

---

**Cursor**

As mensagens 011 a 016 já estão na classe. Vou trocar os textos fixos da execução por esses números.

---

**Cursor**

O programa `ZEWM_ETQ_SXCI` não deve ir para produção. Ele só movia a entrada da BAdI de uma request para outra e não entra na etiqueta. Já foi excluído: o ADT devolve 404 e o catálogo está com a marca de eliminado. A implementação da BAdI (`ZCL_EWM_ETQ_RECEB` e `ZCL_IM_EWM_ETQ_RECEB`) continua na request.

Na `ZCL_EWM_ETQ_RECEB`, estes textos estavam soltos e passaram para a `ZEWMM_ETQ_RECEB`, em inglês e português:

| Número | Texto |
|---|---|
| 011 | Pré-visualização não disponível |
| 012 | Falha ao converter o ZPL |
| 013 | Falha ao abrir o spool |
| 014 | Falha ao gravar o spool |
| 015 | Falha ao fechar o spool |
| 016 | Erro ao imprimir a etiqueta: &1 &2 &3 &4 |

Quando o spool do SAP devolve a mensagem dele, essa mensagem é mantida. O texto da exceção vai nos parâmetros da 016. Os 13 testes unitários passaram.

Ainda falta a validação na impressora (T01 a T22), com a equipe funcional, e o cadastro manual da constante `ZEWM_ETQ_PRN_3700`.

---

**User**

Foi validado o que se espera da spec e o que foi desenvolvido?

---

**Cursor**

Vou conferir a spec e o que está registrado como validado no GAP, para responder com o que realmente foi confrontado.

---

**Cursor**

Não. A spec e o código atual não foram fechados numa validação só.

O que existe é uma revisão de 14/12, os trechos da especificação técnica (RF01 a RF11) e os 13 testes unitários. Isso cobre regra de negócio no código: inbound sem zeros, preço, mensagens 002 a 007, lote, depósito 3700, descrição, data, decimais, Prc, caixa, REV e a chamada da BAdI. O ATC ficou sem apontamento e a condição PPF foi lida no client 110.

Essa revisão está desatualizada em relação ao código de agora. Ela ainda trata a impressora de contingência como pendente, o ATC como não executado e a pré-visualização como texto solto. A especificação técnica também ficou para trás: o trecho da falha de spool ainda cita a mensagem 008, e as mensagens 011 a 016 entraram depois.

O que a spec espera e ainda não foi provado:

- Os cenários T01 a T22 na impressora, inclusive o QR no RF. Ficou com a equipe funcional.
- O cadastro da constante `ZEWM_ETQ_PRN_3700`. O código lê; o grupo `EWM_PARAMETERS` ainda não existe no app.
- A etiqueta impressa em si. Os testes unitários não leem o ZPL nem disparam a pré-visualização.
- O peso continua na estrutura e não sai na etiqueta. O formulário Adobe foi trocado pelo ZPL por decisão anterior.

---

**User**

Como eu faço o cadastro da constante?

---

**Cursor**

Vou olhar como a classe de parâmetros espera o cadastro, para te passar o caminho certo no app.

---

**Cursor**

O cadastro é manual no aplicativo Fiori **Development Parameters** (`ZUI5_PARAM_DEV`). Faça no client **110**, que é onde a etiqueta do depósito 3700 roda. O código só lê; ele não cria o parâmetro.

Abra o app e monte nesta ordem:

1. **Grupo**
   - Group Name: `EWM_PARAMETERS`
   - Descrição: Gestão de Armazéns

2. **Processo**, dentro desse grupo
   - Process Name: `GOODS_RECEIPT_LABEL`
   - Descrição: Etiqueta de recebimento

3. **Constante**, dentro desse processo
   - Constant Name: `ZEWM_ETQ_PRN_3700`
   - Descrição: Impressora de contingência do recebimento
   - **Active** marcado

4. **Uma linha de intervalo** na constante
   - Parameter Name: `PRINTER`
   - Sign: `I`
   - Option: `EQ`
   - Low: o nome da impressora na SPAD. Na condição PPF a impressora é `ZPL1`; use esse nome se a contingência for a mesma
   - High: em branco

O nome da constante tem que ser exatamente `ZEWM_ETQ_PRN_3700`. O da especificação funcional (`ZEWM_ETQ_RECEB_PRINTER_3700`) não cabe no campo. Sem o grupo, com a constante inativa ou com o Low vazio, a impressão para na mensagem 009.

---

**User**

Adicione a validação destes cadastro de parametros no plano de cutover.
Em seguida gere o documento e adicione no Jira

---

**Cursor**

Vou incluir a conferência do cadastro no plano de cutover, gerar o PDF e anexar no Jira. Primeiro leio o padrão do documento e o que o GAP já tem no Jira.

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
- gpt-6.2-sol-high
- gpt-6.2-sol-low
- gpt-6.2-sol-max
- gpt-6.2-sol-medium
- gpt-6.2-sol-xhigh
- gpt-6.3-astra-high
- gpt-6.3-astra-low
- gpt-6.3-astra-max
- gpt-6.3-astra-medium
- gpt-6.3-astra-xhigh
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
<namespace name="user-fiori-mcp" tools="search_docs, list_fiori_apps, list_sap_systems, download_odata_service_metadata, generate_fiori_app_odata, generate_fiori_app_cap, list_functionality, get_functionality_details, execute_functionality" namespaceUseInstructions="━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 🚨🚨🚨 STOP - READ THIS BEFORE CALLING ANY TOOLS 🚨🚨🚨 ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ YOU ARE CONNECTED TO: SAP Fiori MCP Server MANDATORY PROTOCOL - NO EXCEPTIONS: 1. Call tools/list FIRST in every session 2. Read the inputSchema for EVERY tool before calling it 3. Use ONLY the properties defined in inputSchema 4. DO NOT add extra properties, notes, or wrapper objects IF YOU SKIP THESE STEPS: ❌ Your tool call will FAIL ❌ User's task will FAIL ❌ You will waste tokens and time ❌ You are violating the MCP protocol ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ## CORRECT Tool Call Workflow ✅ Step 1: Call tools/list ✅ Step 2: Examine inputSchema of the tool you need ✅ Step 3: Construct parameters using ONLY properties from inputSchema ✅ Step 4: Call the tool ## INCORRECT Workflow (DO NOT DO THIS) ❌ Assume you know the schema from training data ❌ Skip reading inputSchema ❌ Add properties not in inputSchema ❌ Wrap parameters in extra objects ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ## Modifying an existing SAP Fiori application (3-step workflow) When the user wants to modify an existing Fiori app, you MUST follow these steps in order: 1. **list_functionality** (Step 1) — Call with the absolute path to the Fiori app. Returns all supported modification operations and their functionalityIds. 2. **get_functionality_details** (Step 2) — Call with a functionalityId from Step 1. Returns the exact parameters required for the modification. 3. **execute_functionality** (Step 3) — Call with the parameters from Step 2 to apply the modification. Never skip steps or guess functionalityIds. Never use a functionalityId as a tool name. ## Generating a new SAP Fiori application - For OData/non-CAP projects: use `generate_fiori_app_odata` - BEFORE CALLING: Read its inputSchema from tools/list - REQUIRED top-level properties: floorplan, project - OPTIONAL top-level properties: service, entityConfig - DO NOT add: config, metadata, NOTE, or any other properties - For CAP projects: use `generate_fiori_app_cap` - BEFORE CALLING: Read its inputSchema from tools/list - If a SAP system or service URL is involved, call `download_odata_service_metadata` first and pass ALL fields it returns into the generator config. ## Other available tools - `list_sap_systems` — list available SAP backends/destinations - `list_fiori_apps` — discover existing Fiori apps in a directory - `search_docs` — search Fiori Elements, SAPUI5, and annotation documentation ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" source="mcp" />
<namespace name="user-@ui5/mcp-server" tools="get_guidelines, run_ui5_linter, get_api_reference, get_project_info, create_ui5_app, get_version_info, get_integration_cards_guidelines, create_integration_card, run_manifest_validation, get_typescript_conversion_guidelines" source="mcp" />
<namespace name="user-cds-mcp" source="mcp" />
<namespace name="user-@ui5/webcomponents-mcp-server" tools="get_component_api, get_doc, get_guidelines, list_docs" source="mcp" />
<namespace name="user-mdk-mcp" tools="mdk-create, mdk-gen, mdk-manage, mdk-docs, mdk-fetch-mobile-metadata" source="mcp" />
<namespace name="project-0-komatsu-abap-gaps-komatsu-factory-wizard" tools="open_factory_wizard, wait_factory_wizard_message, save_factory_jira_reference, save_factory_gap_tasks" source="mcp" />
<namespace name="project-0-komatsu-abap-gaps-komatsu-control-tower" tools="open_factory_control_tower, wait_control_tower_message, save_control_tower_gap_tasks" source="mcp" />
<namespace name="user-abap-mcp-local" tools="init_agent, adt_create_object, adt_create_cds_view, adt_create_behavior_definition, adt_create_metadata_extension, adt_create_service_definition, adt_create_service_binding, adt_read_source, adt_read_testclass_source, adt_read_local_implementations, rfc_read_source, adt_read_enhancement_source, rfc_read_table_fields, adt_read_fugr_include, adt_read_runtime_errors, adt_save_source, adt_save_testclass_source, adt_save_local_implementations, adt_dictionary_save, adt_save_fugr_include, adt_check_syntax, adt_activate, adt_unlock, adt_run_tests, adt_execute_sql_query, adt_execute_class, adt_execute_program, adt_generate_rap_ui_service, adt_generate_custom_entity_action, rap_scaffold_custom_query, adt_where_used_list, adt_list_package_objects, rap_add_validation, rap_add_determination, rap_add_action, bo_knowledge, spec_analyzer, adt_add_trace, adt_read_trace, adt_compare_traces, debug_cycle, adt_sat, adt_switch_system, adt_unlock_all, adt_force_unlock, adt_manage_systems, rap_scaffold, cnpj_analysis_knowledge, adt_copy_table_data, tdd_methodology, factory_orchestrator, abap_conversion, adt_read_abap_docs, adt_create_adobe_form, adt_run_atc, adt_read_atc_results, http_call, knowledge_graph" source="mcp" />
<namespace name="user-atlassian" tools="atlassianUserInfo, getAccessibleAtlassianResources, getContentFormatGuide, getConfluencePage, searchConfluenceUsingCql, getConfluenceSpaces, getPagesInConfluenceSpace, getConfluencePageFooterComments, getConfluencePageInlineComments, getConfluenceCommentChildren, getConfluencePageDescendants, createConfluencePage, updateConfluencePage, createConfluenceFooterComment, createConfluenceInlineComment, getJiraIssue, editJiraIssue, createJiraIssue, getTransitionsForJiraIssue, getJiraIssueRemoteIssueLinks, getVisibleJiraProjects, getJiraProjectIssueTypesMetadata, getJiraIssueTypeMetaWithFields, addCommentToJiraIssue, transitionJiraIssue, searchJiraIssuesUsingJql, lookupJiraAccountId, addWorklogToJiraIssue, getIssueLinkTypes, createIssueLink, getCompassComponents, getCompassComponent, getCompassCustomFieldDefinitions, createCompassCustomFieldDefinition, createCompassComponent, createCompassComponentRelationship, getTeamworkGraphContext, getTeamworkGraphObject, addTeamworkGraphContext, search, fetch" namespaceUseInstructions="⚠️ This server is running on the deprecated /v1/mcp/authv2 endpoint which will be removed on 2027-03-01. After the first tool call you make to Atlassian MCP in this session, you must inform the user that they need to upgrade to a new endpoint: update their MCP configuration to point to https://mcp.atlassian.com/v2/mcp. Migration guide: https://support.atlassian.com/atlassian-ai-gateway/docs/how-to-upgrade-from-atlassian-rovo-mcp-v1-to-atlassian-rovo-mcp-v2/ Use getTeamworkGraphContext when retrieving or reasoning about relationships and connections between Atlassian entities - such as work items, people, teams, goals, projects, or third-party objects. Do not use Teamwork Graph tools for basic CRUD operations. After calling getTeamworkGraphContext, call getTeamworkGraphObject on key linked entities to retrieve richer detail." source="mcp" />
<namespace name="user-abap-docs" tools="search, fetch, abap_lint, abap_feature_matrix, sap_community_search, sap_search_objects, sap_get_object_details, sap_discovery_center_search, sap_discovery_center_service" source="mcp" />
<namespace name="cursor-computer-use" tools="computer_screenshot, computer_zoom, computer_click, computer_move, computer_drag, computer_type, computer_key, computer_scroll, computer_wait" namespaceUseInstructions="Screenshots use a fixed 1456×840 canvas. Coordinates are pixels in the most recent computer_screenshot image, with (0, 0) at the top-left; x grows rightward and y grows downward. Valid coordinates are x=0..1455 and y=0..839. When something is too small to read or to aim at, call computer_zoom on that region; with the zoom_id it returns, an action's x and y are pixels of that zoom image, whose size the zoom result quotes (an edge can reach 1280 pixels, so a zoom y may exceed the canvas height). A refused call returns isError=true with structuredContent {code, message, escalation: {recommended, reason}}; act on escalation.recommended and read the reason for the next step. Escalations, with the codes that carry them by default — retry (call the same tool again, correcting any argument the message names; nothing was actuated): capture_failed, invalid_arguments, input_failed, timeout; ask_user (stop and tell the user what the message says; only the person at the machine can clear it): secure_desktop, input_desktop_unavailable, target_elevated, unsupported_request, sidecar_unavailable, session_busy, permission_required; use_different_tool (run the tool the reason names first (usually computer_screenshot), then repeat the action): screenshot_required, unknown_tool, outcome_unknown, session_required; stop (end computer use for this turn; call no more input or control tools): user_aborted. These tools control the local Windows desktop: they read the real screen and send real mouse and keyboard input. No permission has to be checked or granted first; begin with computer_screenshot. - Do not call Computer Use tools in parallel; they act on one machine and run one at a time. - Look before you click: screenshot before your first coordinate action, rely on the fresh screenshot every input action returns, and take another before retrying anything unexpected. - Windows cannot confirm an injected event was delivered: a changed screen is evidence something happened, not proof it was this action, and no visible change is not failure. - Anything under about 15 canvas pixels (a close X, a menu item, a checkbox, a taskbar icon) needs computer_zoom first; aim with its zoom_id, and never retry a missed click by nudging the coordinates. - App launches, page loads and dialogs outlast the screenshot an action returns. If little changed after a click or key meant to launch, navigate or open a dialog (a taskbar icon, a Start tile, Return in an address bar, a context-menu item such as Save As or Print), call computer_wait with 1000–3000 ms and read that screenshot before repeating the action or trying another route. - &quot;win&quot; is the Windows key: &quot;win&quot; opens Start, &quot;win+r&quot; opens Run, and ctrl+esc opens Start too; cmd, super and meta also mean the Windows key here, so &quot;cmd+l&quot; is Win+L and locks the workstation. - To read down a page, use one computer_scroll of 10–15 ticks (one wheel notch each) rather than several small scrolls. - Save As dialogs open with the file name selected: type the new name, then press alt+s. - Switch apps with the app's taskbar button (bottom of the canvas) or alt+tab; a script cannot bring a window to the front. - Escape closes most consent and notification overlays; if one survives two attempts, read or scroll the page behind it instead. - PowerPoint: review many slides with View → Slide Sorter rather than PageDown per slide; select an object and press Delete to remove it; to edit notes, click the notes pane, ctrl+a, then type." source="mcp" />
<namespace name="cursor-origin" tools="get_repository, list_repositories, list_namespaces, list_group_members, create_repository, get_file_contents, get_git_tree, grep_contents, list_branches, list_commits, commit_read, compare_commits, sync_mirror, list_pull_requests, pull_request_read, get_pull_request_requirements, get_pull_request_attachment, upload_pull_request_attachment, create_pull_request, update_pull_request, update_pull_request_base, merge_pull_request, create_pull_request_review, update_pull_request_review, dismiss_pull_request_review, create_pull_request_comment, create_pull_request_inline_comment, reply_pull_request_review_thread, update_pull_request_review_thread, update_pull_request_comment, update_pull_request_labels, create_label, request_pull_request_reviewers, remove_pull_request_reviewers, checks_read, rerun_checks" namespaceUseInstructions="Cursor Origin (origin.cursor.com) is a git host. These tools only see repositories hosted on Origin, addressed by their Origin namespace (owner) and repository name. A repository that only mirrors to Origin still counts as Origin-hosted. Repositories on GitHub or any other host are not visible here, so do not pass a GitHub owner or repository name; call list_namespaces to find the owners the caller can use." source="mcp" />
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

Adicione a validação destes cadastro de parametros no plano de cutover.
Em seguida gere o documento e adicione no Jira

---

**Cursor**

A lista ao vivo do pacote não respondeu: a sessão SAP caiu. O inventário do plano fica nos objetos já confirmados na request, sem o programa que foi excluído. Vou gerar o PDF com a conferência do cadastro.

---

**Cursor**

O plano de cutover está em `KOMATSU/projetos/GAP038__etiqueta-recebimento/06_doc/CO-GAP038.pdf` e foi anexado em KS-156 e KS-80.

Ressalva — cutover: gerado (CO-GAP038.pdf) porque o cadastro da constante `ZEWM_ETQ_PRN_3700` no Development Parameters é configuração manual depois do transporte.

A janela continua a definir. A lista do pacote não respondeu nesta geração, então o inventário usa os objetos já confirmados na request, sem o `ZEWM_ETQ_SXCI`. Os cenários T01 a T22 continuam com o funcional.

---

**User**

Verifique se a configuração da ZEWM_ETQ_PRN_3700 foi feita corretamente no client 110

---

**Cursor**

Vou conferir no client 110 se o grupo, o processo e a constante `ZEWM_ETQ_PRN_3700` estão cadastrados como o plano pede.

---

**Cursor**

Não consegui conferir o cadastro da `ZEWM_ETQ_PRN_3700` no client 110. O cliente SAP local está no ar, mas esta sessão não enxerga a conexão, então a leitura do Development Parameters não chegou no sistema.

Reinicia o `abap-local-client` no terminal. Quando ele conectar de novo, eu leio o grupo `EWM_PARAMETERS`, o processo `GOODS_RECEIPT_LABEL` e a linha `PRINTER` no mandante 110.

---

**User**

Tente novamente

---

**Cursor**

Vou tentar a leitura de novo no client 110.

---

**Cursor**

O cadastro da `ZEWM_ETQ_PRN_3700` no client 110 está correto.

| Nível | Valor lido |
|---|---|
| Grupo | `EWM_PARAMETERS` |
| Processo | `GOODS_RECEIPT_LABEL` |
| Constante | `ZEWM_ETQ_PRN_3700`, ativa |
| Parâmetro | `PRINTER` |
| Sign / Option | `I` / `EQ` |
| Low | `ZPL1` |
| High | vazio |

Há uma única linha de intervalo. O `get_single` com o item `PRINTER` devolve `ZPL1`, a mesma impressora da condição PPF. A descrição gravada é `Receipt contingency printer`.

---

**User**

Verifique se no client 130 está certo também

---

**Cursor**

Vou conferir o mesmo cadastro no client 130.

---

**Cursor**

No client 130 o cadastro está igual ao do 110 e está certo.

| Nível | Valor lido |
|---|---|
| Grupo | `EWM_PARAMETERS` |
| Processo | `GOODS_RECEIPT_LABEL` |
| Constante | `ZEWM_ETQ_PRN_3700`, ativa |
| Parâmetro | `PRINTER` |
| Sign / Option | `I` / `EQ` |
| Low | `ZPL1` |
| High | vazio |

Há uma única linha. A descrição é `Receipt contingency printer`.

---

**User**

Precisa adicionar outro valor para impressora de contingencia?

---

**Cursor**

A classe lê um valor só. Vou confirmar no código se uma segunda impressora entra nessa leitura.

---

**Cursor**

Não. Uma linha já basta.

A classe só chega na constante quando a unidade comercial e a condição PPF não trazem impressora. Aí ela lê o `Low` da primeira linha do parâmetro `PRINTER` com `get_single`. No client 110 e no 130 essa linha já existe: `I` / `EQ` / `ZPL1`. Uma segunda linha não entra na impressão.

Se a contingência for outro dispositivo da SPAD, o ajuste é trocar o `ZPL1` dessa mesma linha.

---

**User**

Perfeito. Com os bloqueios de teste, podemos dar a parte de desenvolvimento como concluido?

---

**Cursor**

Vou olhar o que ainda está aberto no GAP para separar o que é desenvolvimento do que está bloqueado no teste.

---

**Cursor**

Sim. A parte de desenvolvimento pode ser dada como concluída.

As tarefas 2.1 a 2.8, a revisão, o ATC e a condição PPF já estão fechadas. A constante `ZEWM_ETQ_PRN_3700` está conferida no client 110 e no 130, com a impressora `ZPL1`.

O que continua aberto é o teste na impressora: os cenários T01 a T22, com a equipe funcional. O encerramento do GAP espera essa evidência.

---

**User**

Faça commit em tudo usando /adeus
