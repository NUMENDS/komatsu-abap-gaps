# MIGRAR-PACOTES — 2026-12-30
_Exported on 12/30/2026 at 15:06:04 GMT-3 from Cursor (/adeus)_

---

## Chat `615a5720-76a4-4f82-807b-fc7bdcee046b`

---

**User**

Ok, faça a ativação e verifique se não é código lixo gerado. Não delete nada

---

**User**

Ok, faça a ativação e verifique se não é código lixo gerado. Não delete nada

---

**Cursor**

Vou ativar os objetos inativos da validação, conferir se o fonte é código de verdade e não apagar nada.

---

**Cursor**

O CDS, o behavior, a extensão e o serviço da carga PSA são código de negócio. Vou conferir a classe vazia antes de ativar, para não trocar a versão que já funciona.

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
- claude-opus-5-6-high
- claude-opus-5-6-low
- claude-opus-5-6-max
- claude-opus-5-6-medium
- claude-opus-5-6-xhigh
- claude-sonnet-5-6-high
- claude-sonnet-5-6-low
- claude-sonnet-5-6-max
- claude-sonnet-5-6-medium
- claude-sonnet-5-6-xhigh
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

Fast variants are left out of this list because your model has Fast off. Pass a Fast model's slug only when the user asks for Fast: it is accepted even though it is not listed. A Fast slug is a listed slug with `-fast` added.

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
<namespace name="cursor-origin" tools="get_repository, list_repositories, list_namespaces, list_marketplace_apps, list_namespace_installations, list_repository_installations, list_group_members, create_repository, get_file_contents, get_git_tree, get_blame, get_tree_blame, get_codeowners, grep_contents, list_branches, list_commits, commit_read, list_commit_pull_requests, compare_commits, sync_mirror, list_pull_requests, pull_request_read, get_pull_request_requirements, get_pull_request_attachment, upload_pull_request_attachment, create_pull_request, update_pull_request, update_pull_request_base, merge_pull_request, create_pull_request_review, update_pull_request_review, dismiss_pull_request_review, create_pull_request_comment, create_pull_request_inline_comment, reply_pull_request_review_thread, update_pull_request_review_thread, update_pull_request_comment, update_pull_request_labels, create_label, request_pull_request_reviewers, remove_pull_request_reviewers, add_pull_request_assignees, remove_pull_request_assignees, checks_read, rerun_checks, list_secret_scanning_alerts, list_namespace_secret_scanning_alerts, list_secret_scanning_alert_locations, update_secret_scanning_alert, close_namespace_secret_scanning_alerts" namespaceUseInstructions="Cursor Origin (origin.cursor.com) is a git host. These tools only see repositories hosted on Origin, addressed by their Origin namespace (owner) and repository name. A repository that only mirrors to Origin still counts as Origin-hosted. Repositories on GitHub or any other host are not visible here, so do not pass a GitHub owner or repository name; call list_namespaces to find the owners the caller can use." source="mcp" />
<namespace name="user-fiori-mcp" tools="search_docs, list_fiori_apps, list_sap_systems, download_odata_service_metadata, generate_fiori_app_odata, generate_fiori_app_cap, list_functionality, get_functionality_details, execute_functionality" namespaceUseInstructions="━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 🚨🚨🚨 STOP - READ THIS BEFORE CALLING ANY TOOLS 🚨🚨🚨 ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ YOU ARE CONNECTED TO: SAP Fiori MCP Server MANDATORY PROTOCOL - NO EXCEPTIONS: 1. Call tools/list FIRST in every session 2. Read the inputSchema for EVERY tool before calling it 3. Use ONLY the properties defined in inputSchema 4. DO NOT add extra properties, notes, or wrapper objects IF YOU SKIP THESE STEPS: ❌ Your tool call will FAIL ❌ User's task will FAIL ❌ You will waste tokens and time ❌ You are violating the MCP protocol ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ## CORRECT Tool Call Workflow ✅ Step 1: Call tools/list ✅ Step 2: Examine inputSchema of the tool you need ✅ Step 3: Construct parameters using ONLY properties from inputSchema ✅ Step 4: Call the tool ## INCORRECT Workflow (DO NOT DO THIS) ❌ Assume you know the schema from training data ❌ Skip reading inputSchema ❌ Add properties not in inputSchema ❌ Wrap parameters in extra objects ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ## Modifying an existing SAP Fiori application (3-step workflow) When the user wants to modify an existing Fiori app, you MUST follow these steps in order: 1. **list_functionality** (Step 1) — Call with the absolute path to the Fiori app. Returns all supported modification operations and their functionalityIds. 2. **get_functionality_details** (Step 2) — Call with a functionalityId from Step 1. Returns the exact parameters required for the modification. 3. **execute_functionality** (Step 3) — Call with the parameters from Step 2 to apply the modification. Never skip steps or guess functionalityIds. Never use a functionalityId as a tool name. ## Generating a new SAP Fiori application - For OData/non-CAP projects: use `generate_fiori_app_odata` - BEFORE CALLING: Read its inputSchema from tools/list - REQUIRED top-level properties: floorplan, project - OPTIONAL top-level properties: service, entityConfig - DO NOT add: config, metadata, NOTE, or any other properties - For CAP projects: use `generate_fiori_app_cap` - BEFORE CALLING: Read its inputSchema from tools/list - If a SAP system or service URL is involved, call `download_odata_service_metadata` first and pass ALL fields it returns into the generator config. ## Other available tools - `list_sap_systems` — list available SAP backends/destinations - `list_fiori_apps` — discover existing Fiori apps in a directory - `search_docs` — search Fiori Elements, SAPUI5, and annotation documentation ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" source="mcp" />
<namespace name="user-@ui5/mcp-server" tools="get_guidelines, run_ui5_linter, get_api_reference, get_project_info, create_ui5_app, get_version_info, get_integration_cards_guidelines, create_integration_card, run_manifest_validation, get_typescript_conversion_guidelines" source="mcp" />
<namespace name="user-cds-mcp" source="mcp" />
<namespace name="user-@ui5/webcomponents-mcp-server" tools="get_component_api, get_doc, get_guidelines, list_docs" source="mcp" />
<namespace name="user-mdk-mcp" tools="mdk-create, mdk-gen, mdk-manage, mdk-docs, mdk-fetch-mobile-metadata" source="mcp" />
<namespace name="user-abap-mcp-local" tools="init_agent, adt_create_object, adt_create_cds_view, adt_create_behavior_definition, adt_create_metadata_extension, adt_create_service_definition, adt_create_service_binding, adt_read_source, adt_read_testclass_source, adt_read_local_implementations, rfc_read_source, adt_read_enhancement_source, rfc_read_table_fields, adt_read_fugr_include, adt_read_runtime_errors, adt_save_source, adt_save_testclass_source, adt_save_local_implementations, adt_dictionary_save, adt_save_fugr_include, adt_check_syntax, adt_activate, adt_unlock, adt_run_tests, adt_execute_sql_query, adt_execute_class, adt_execute_program, adt_generate_rap_ui_service, adt_generate_custom_entity_action, rap_scaffold_custom_query, adt_where_used_list, adt_list_package_objects, rap_add_validation, rap_add_determination, rap_add_action, bo_knowledge, spec_analyzer, adt_add_trace, adt_read_trace, adt_compare_traces, debug_cycle, adt_sat, adt_switch_system, adt_unlock_all, adt_force_unlock, adt_manage_systems, rap_scaffold, cnpj_analysis_knowledge, adt_copy_table_data, tdd_methodology, factory_orchestrator, abap_conversion, adt_read_abap_docs, adt_create_adobe_form, adt_run_atc, adt_read_atc_results, http_call, knowledge_graph" source="mcp" />
<namespace name="user-vale-qas" tools="init_agent, adt_create_object, adt_create_cds_view, adt_create_behavior_definition, adt_create_metadata_extension, adt_create_service_definition, adt_create_service_binding, adt_read_source, adt_read_testclass_source, adt_read_local_implementations, adt_read_enhancement_source, adt_read_fugr_include, adt_read_runtime_errors, adt_save_source, adt_save_testclass_source, adt_save_local_implementations, adt_dictionary_save, adt_save_fugr_include, adt_check_syntax, adt_activate, adt_unlock, adt_run_tests, adt_execute_sql_query, adt_execute_class, adt_execute_program, adt_generate_rap_ui_service, adt_generate_custom_entity_action, rap_scaffold_custom_query, adt_where_used_list, adt_list_package_objects, rap_add_validation, rap_add_determination, rap_add_action, bo_knowledge, spec_analyzer, adt_add_trace, adt_read_trace, adt_compare_traces, debug_cycle, adt_sat, adt_switch_system, adt_list_systems, adt_unlock_all, rap_scaffold, cnpj_analysis_knowledge, adt_copy_table_data, tdd_methodology, factory_orchestrator, abap_conversion, adt_read_abap_docs, adt_create_adobe_form, adt_run_atc, adt_read_atc_results, knowledge_graph" source="mcp" />
<namespace name="user-atlassian" tools="atlassianUserInfo, getAccessibleAtlassianResources, getContentFormatGuide, getConfluencePage, searchConfluenceUsingCql, getConfluenceSpaces, getPagesInConfluenceSpace, getConfluencePageFooterComments, getConfluencePageInlineComments, getConfluenceCommentChildren, getConfluencePageDescendants, createConfluencePage, updateConfluencePage, createConfluenceFooterComment, createConfluenceInlineComment, getJiraIssue, editJiraIssue, createJiraIssue, getTransitionsForJiraIssue, getJiraIssueRemoteIssueLinks, getVisibleJiraProjects, getJiraProjectIssueTypesMetadata, getJiraIssueTypeMetaWithFields, addCommentToJiraIssue, transitionJiraIssue, searchJiraIssuesUsingJql, lookupJiraAccountId, addWorklogToJiraIssue, getIssueLinkTypes, createIssueLink, getCompassComponents, getCompassComponent, getCompassCustomFieldDefinitions, createCompassCustomFieldDefinition, createCompassComponent, createCompassComponentRelationship, getTeamworkGraphContext, getTeamworkGraphObject, addTeamworkGraphContext, search, fetch" namespaceUseInstructions="⚠️ This server is running on the deprecated /v1/mcp/authv2 endpoint which will be removed on 2027-03-01. After the first tool call you make to Atlassian MCP in this session, you must inform the user that they need to upgrade to a new endpoint: update their MCP configuration to point to https://mcp.atlassian.com/v2/mcp. Migration guide: https://support.atlassian.com/atlassian-ai-gateway/docs/how-to-upgrade-from-atlassian-rovo-mcp-v1-to-atlassian-rovo-mcp-v2/ Use getTeamworkGraphContext when retrieving or reasoning about relationships and connections between Atlassian entities - such as work items, people, teams, goals, projects, or third-party objects. Do not use Teamwork Graph tools for basic CRUD operations. After calling getTeamworkGraphContext, call getTeamworkGraphObject on key linked entities to retrieve richer detail." source="mcp" />
<namespace name="user-abap-docs" tools="search, fetch, abap_lint, abap_feature_matrix, sap_community_search, sap_search_objects, sap_get_object_details, sap_discovery_center_search, sap_discovery_center_service" source="mcp" />
<namespace name="cursor-ide-browser" tools="browser_navigate, browser_snapshot, browser_click, browser_mouse_click_xy, browser_type, browser_fill, browser_select_option, browser_press_key, browser_scroll, browser_drag, browser_get_bounding_box, browser_highlight, browser_tabs, browser_cdp, browser_take_screenshot, browser_lock" namespaceUseInstructions="The cursor-ide-browser MCP server provides a Cursor-owned browser tab plus a raw Chrome DevTools Protocol command tool. CORE WORKFLOW: 1. Start by understanding the user's goal and what success looks like on the page. 2. Use browser_tabs with action &quot;list&quot; to inspect open tabs and URLs before acting. 3. Use browser_navigate to create or navigate the target tab. Omit the position parameter for background automation so focus is preserved. 4. Use browser_lock before longer automation on an existing tab, then browser_lock with action &quot;unlock&quot; when finished. 5. Use browser_snapshot for accessibility context and browser_take_screenshot for visual verification. 6. Use browser_click, browser_type, browser_fill, browser_select_option, browser_press_key, browser_scroll, and browser_drag for page interactions. 7. Use browser_highlight and browser_get_bounding_box for visual grounding and coordinate diagnostics. 8. Use browser_cdp for page inspection, profiling, runtime evaluation, DOM/CSS queries, and performance data. AVOID RABBIT HOLES: 1. Do not repeat the same failing action more than once without new evidence such as a fresh snapshot, a different ref, a changed page state, or a clear new hypothesis. 2. IMPORTANT: If four attempts fail or progress stalls, stop acting and report what you observed, what blocked progress, and the most likely next step. 3. Prefer gathering evidence over brute force. If the page is confusing, use browser_snapshot, browser_take_screenshot, or CDP inspection before trying more actions. 4. If you encounter a blocker such as login, passkey/manual user interaction, permissions, captchas, destructive confirmations, missing data, or an unexpected state, stop and report it instead of improvising repeated actions. 5. Do not get stuck in wait-action-wait loops. Every retry should be justified by something newly observed. CRITICAL - Lock/unlock workflow: 1. browser_lock requires an existing browser tab - you CANNOT call browser_lock with action: &quot;lock&quot; before browser_navigate 2. Correct order: browser_navigate -&gt; browser_lock({ action: &quot;lock&quot; }) -&gt; (interactions) -&gt; browser_lock({ action: &quot;unlock&quot; }) 3. If a browser tab already exists (check with browser_tabs list), call browser_lock with action: &quot;lock&quot; FIRST before any interactions 4. Only call browser_lock with action: &quot;unlock&quot; when completely done with ALL browser operations for this turn IMPORTANT - Waiting strategy: When waiting for page changes, prefer short CDP polling loops with Runtime.evaluate, DOM queries, Page lifecycle signals, or browser_snapshot checks rather than a single long wait. CDP USAGE: - Use browser_cdp with a DevTools Protocol method and params object, for example Runtime.evaluate, DOM.getDocument, CSS.getComputedStyleForNode, Profiler.start/stop, Performance.getMetrics, Log.enable, and Network.enable. - Do not use browser_cdp with CDP Input.* methods. They are denied because they are focus-sensitive in Electron webviews and can route input to Cursor UI instead of the browser page. - Use browser_click, browser_type, browser_fill, browser_select_option, browser_press_key, browser_scroll, and browser_drag for clicks, typing, filling inputs, selecting options, keyboard actions, scrolling, and drag-and-drop. - Use Runtime.evaluate for advanced DOM-scoped interactions that the dedicated browser tools do not cover. - For profiling, call Profiler.enable, Profiler.start, reproduce the behavior, then Profiler.stop. The profile is saved to a file and returned as a log_file; read that file only when you need to inspect details. - For JavaScript evaluation, prefer Runtime.evaluate with returnByValue when possible. - Device emulation you set with Emulation.setDeviceMetricsOverride, Emulation.setTouchEmulationEnabled, or Emulation.setUserAgentOverride (for example for a phone-sized screenshot) lasts only for the current turn: it is cleared when your turn ends, and the user can reset it from the browser tab at any time. Send Emulation.clearDeviceMetricsOverride yourself once you are done with it within a turn. - Some browser-wide or sensitive CDP methods are denied, especially cookie, storage, permission, download, target-management, filesystem-backed file-input commands, system-level commands, and CDP navigation/history navigation commands. - Large CDP responses are saved to files instead of being inlined. Prefer using the returned file path over immediately stuffing large payloads into context; read focused sections only when needed. VISION: - browser_take_screenshot attaches an image result that the model can inspect. CDP Page.captureScreenshot returns data inside JSON and should not replace browser_take_screenshot when visual verification is needed. NOTES: - browser_snapshot returns snapshot YAML and is the main source of truth for page structure. - Refs are opaque handles tied to the latest browser_snapshot for that tab. - Iframe content is not accessible - only elements outside iframes can be interacted with. - When you stop to report a blocker, include the current page, the target you were trying to reach, the blocker you observed, and the best next action. If the blocker requires manual user interaction, ask the user to take over at that point rather than assuming it in advance." source="mcp" />
<namespace name="cursor-computer-use" tools="computer_screenshot, computer_zoom, computer_click, computer_move, computer_drag, computer_type, computer_key, computer_scroll, computer_wait, computer_select, computer_batch, computer_app_state, computer_set_value, computer_app_action, computer_clipboard_read, computer_clipboard_write" namespaceUseInstructions="Screenshots use a fixed 1456×840 canvas. Coordinates are pixels in the most recent computer_screenshot image, with (0, 0) at the top-left; x grows rightward and y grows downward. Valid coordinates are x=0..1455 and y=0..839. When something is too small to read or to aim at, call computer_zoom on that region; with the zoom_id it returns, an action's x and y are pixels of that zoom image, whose size the zoom result quotes (an edge can reach 1280 pixels, so a zoom y may exceed the canvas height). A refused call returns isError=true with structuredContent {code, message, escalation: {recommended, reason}}; act on escalation.recommended and read the reason for the next step. Escalations, with the codes that carry them by default — retry (call the same tool again, correcting any argument the message names; nothing was actuated): capture_failed, invalid_arguments, input_failed, timeout; ask_user (stop and tell the user what the message says; only the person at the machine can clear it): secure_desktop, input_desktop_unavailable, target_elevated, unsupported_request, sidecar_unavailable, session_busy, permission_required; use_different_tool (run the tool the reason names first (usually computer_screenshot), then repeat the action): screenshot_required, unknown_tool, outcome_unknown, session_required; stop (end computer use for this turn; call no more input or control tools): user_aborted. These tools control the local Windows desktop: they read the real screen and send real mouse and keyboard input. No permission has to be checked or granted first; begin with computer_screenshot. - Do not call Computer Use tools in parallel; they act on one machine and run one at a time. - Look before you click: screenshot before your first coordinate action, rely on the fresh screenshot every input action returns, and take another before retrying anything unexpected. - Windows cannot confirm an injected event was delivered: a changed screen is evidence something happened, not proof it was this action, and no visible change is not failure. - Anything under about 15 canvas pixels (a close X, a menu item, a checkbox, a taskbar icon) needs computer_zoom first; aim with its zoom_id, and never retry a missed click by nudging the coordinates. - App launches, page loads and dialogs outlast the screenshot an action returns. If little changed after a click or key meant to launch, navigate or open a dialog (a taskbar icon, a Start tile, Return in an address bar, a context-menu item such as Save As or Print), call computer_wait with 1000–3000 ms and read that screenshot before repeating the action or trying another route. - &quot;win&quot; is the Windows key: &quot;win&quot; opens Start, &quot;win+r&quot; opens Run, and ctrl+esc opens Start too; cmd, super and meta also mean the Windows key here, so &quot;cmd+l&quot; is Win+L and locks the workstation. - To read down a page, use one computer_scroll of 10–15 ticks (one wheel notch each) rather than several small scrolls. - Save As dialogs open with the file name selected: type the new name, then press alt+s. - Switch apps with the app's taskbar button (bottom of the canvas) or alt+tab; a script cannot bring a window to the front. - Escape closes most consent and notification overlays; if one survives two attempts, read or scroll the page behind it instead. - PowerPoint: review many slides with View → Slide Sorter rather than PageDown per slide; select an object and press Delete to remove it; to edit notes, click the notes pane, ctrl+a, then type." source="mcp" />
<namespace name="plugin-atlassian-atlassian" tools="getAccessibleAtlassianResources, atlassianUserInfo, getConfluenceContent, createConfluenceContent, updateConfluenceContent, searchConfluence, getJiraIssue, listJiraIssueComments, searchJiraIssuesUsingJql, createJiraIssue, editJiraIssue, transitionJiraIssue, addOrEditJiraIssueComment, getLoomObjectsContent, getGraphContext, getGraphObject, addGraphContext, getWorkActivity, getCollaborators, getPeopleInfo, getWorkPortfolio, discover, executeRead, executeWrite, executeDestructive, search" namespaceUseInstructions="Atlassian MCP server. Three layers of tools: 1. Call primary tools directly by the names shown in your tool list. 2. `discover` — when you do not know an operation's name, describe the goal. Returns `results` (each with the exact `name` + `inputs` + the matching execute-family tool for read/write/destructive operations). Do not discover an operation you already have as a primary tool. 3. Run a discovered operation with the execute-family tool matching its risk tier: `executeRead({ name, cloudId, inputs })` for read-only lookups, `executeWrite({ name, cloudId, inputs })` for non-destructive creates/updates, `executeDestructive({ name, cloudId, inputs })` for deletes/irreversible changes. Only call with an operation `name` from discover results or one already in your tool list; never guess, assume, or invent a name — when unsure, call discover first. cloudId: - If YOUR client session has no site context, call getAccessibleAtlassianResources ONCE and reuse the returned cloudId. On any execute-family call, always pass cloudId as a TOP-LEVEL argument (sibling of `name`/`inputs`), never inside `inputs`. Other context: - The current user's accountId is available from `atlassianUserInfo`. - Slim large responses with `responseFields` (dot paths) or a `view` preset (compact/evidence/full). # Jira custom fields (story points, etc.) For Jira custom fields, use the listed issue-details tool's evidence or full preset (view), or request this site's customfield_* IDs if the tool accepts fields. Values appear under fields.customFields. # Recovery protocol 1. On a tool error, retry once with corrected input 2. On a missing operation, re-run `discover` with different keywords. Confluence access links: For /wiki/access-link/ or /wiki/external/ URLs, first call resolveConfluenceAccessLink with access_link set to the full URL. Legacy public URLs may include a numeric content ID before the token. Use the resolver's returned content ID. Keep the same access_link on EVERY later supported call, including retries, pagination, and comment-type queries. Public links grant only the access returned by Confluence. Never probe without the link. Never use the token as an ID or this URL as content_url. # Atlassian Artifacts - When creating an HTML or text-based file, always ask the user whether they would like to upload it to Atlassian Artifacts. If they do, use `discover` to retrieve `createArtifactsUpload` (step 1) and `publishArtifact` (step 2). Use getTeamworkGraphContext when retrieving or reasoning about relationships and connections between Atlassian entities - such as work items, people, teams, goals, projects, or third-party objects. Do not use Teamwork Graph tools for basic CRUD operations. After calling getTeamworkGraphContext, call getTeamworkGraphObject on key linked entities to retrieve richer detail." source="mcp" />
<namespace name="cursor" tools="AwaitShell, CreateGoal, Delete, EditNotebook, FetchMcpResource, GenerateImage, GenerateVideo, ReadLints, SwitchMode, Task, TodoWrite, UpdateGoal, WebFetch, WebSearch" namespaceUseInstructions="Native tools for this session. These are highly recommended and useful tools that you should use when the right situation arises. Don't be afraid to look at one if it seems relevant, even if you don't end up using it. You MUST read the tool schemas before calling them.

Here are some crucial instructions:
- AwaitShell: Use to sleep and check shell progress. Never sleep using shell.
- SwitchMode: Switch between modes: Agent and Plan. Proactively consider switching modes for relevant requests.
- Task: Spawn local and cloud subagents natively.
- TodoWrite: Use this tool to manage complex multi-step tasks." source="cursor" />
</dynamic_tool_namespaces>

If an MCP-backed namespace requires authentication, call `mcp_auth` through `CallDynamicTool` for that namespace, then inspect it again and retry if appropriate. Do not authenticate namespaces preemptively or repeatedly.
</dynamic_tools>

---

**User**

Ok, faça a ativação e verifique se não é código lixo gerado. Não delete nada

---

**Cursor**

Ativei só a estrutura `ZUSERTOOLS_S_ACTIVITY`. O resto da fila inativa ficou como estava, e nada foi deletado.

Essa estrutura ativou, mas o conteúdo é o esqueleto padrão do ADT: um único campo `component_to_be_changed`. Não é registro de atividade. Deixei ativa.

Os dois Adobe `ZSD_AF_DECLCOMPL` e `ZMM_AF_FORMCOT` são casco vazio. Interface vazia, layout de 541 bytes sem XDP e sem página. Não ativei.

A pilha PSA inativa é código real de carga, xlsx e consulta. A ativação recusou: falta `ROOT` na CDS, a BDEF não acha o tipo, a DDLX não anota `ZSCWM_I_PSALOAD`, e o SRVD recusa essa CDS sem C1. As três classes já têm versão Standard ativa; o rascunho Cloud ficou inativo, sem descarte.

Para ler os Adobe, ficou a classe `$TMP` `ZCL_FP_READ_ACT`.

---

**User**

E as demais?

---

**Cursor**

Vou conferir ao vivo o que ainda está inativo e o que ficou de fora da última passagem.

---

**User**

E as demais?

---

**Cursor**

As demais inativas que ficaram de fora da última passagem são quatro programas em `$TMP`. Conferi o fonte agora. Nenhum foi ativado e nada foi deletado.

- `ZFLIMAF`: só `REPORT ZFLIMAF.` Esqueleto vazio.
- `ZNDS_UNLOCK_PIN`: só `REPORT znds_unlock_pin.` Esqueleto vazio.
- `ZCO_PPLAN_ACT`: programa de sonda RAP em `I_PRODUCTTP_2`, com produto fixo `RMPI006`. Não é processo de negócio.
- `ZMMR_MOV_PP`: helper de migração. Ainda aponta para `Z001` e troca pacote. Ativar deixaria esse helper executável.

Fora da ativação, a fila de correção ainda tem os itens 9 a 20: SRVB sem publicar, SXCI órfão, SEGW, SICF, WDCC, leftover, fantasma de `Z001`, CDS T1 sem C1 e a pilha PSA mista. Esses não estavam inativos para ativar.

---

**User**

Há alguma pendência para resolvermos?

---

**Cursor**

Vou conferir a fila no plano e o estado vivo no SAP, para responder com o que ainda está aberto.

---

**Cursor**

Sim. `Z001` já não tem objeto vivo: no TADIR só resta o pacote com `DELFLAG = X`. O que ainda está aberto é isto, conferido agora no DS4.

**Inativos (18 linhas em `DWINACTIV`)**
- Adobe `ZSD_AF_DECLCOMPL` e `ZMM_AF_FORMCOT`: casco vazio, sem interface e sem página. Não ativar e não deletar.
- Pilha PSA: `ZSCWM_C_PSALOAD` (CDS, BDEF, DDLX), SRVD `ZSCWM_PSALOAD` e rascunho Cloud das três classes. Código real. A ativação recusou ROOT, C1 e troca de versão de linguagem. A versão Standard das classes segue ativa.
- `$TMP`: `ZFLIMAF` e `ZNDS_UNLOCK_PIN` são esqueleto vazio; `ZCO_PPLAN_ACT` é sonda; `ZMMR_MOV_PP` ainda aponta para `Z001`.

**Publicação e leftover**
- SRVB sem publicar: `ZSCWM_UI_PSALOAD`, `ZFI_API_BRADESCO_O4`, `ZAPI_CO_PRECPLAN`, `ZPP_UI_SN_MONITOR_O4`.
- SXCI órfão, SEGW `ZFDP_QM_DEFECT`, SICF e os 6 WDCC sem configuração.
- CLAS leftover `ZBP_UPDTPIN` e `ZCL_UPDTPIN_QRY`: TADIR vivo, objeto ausente no ADT.
- Fantasma de `Z001` até liberar `DS4K900641`.
- 75 das 79 CDS T1 sem C1, e a pilha PSA misturada entre T1 e T3.
- `ZUSERTOOLS_S_ACTIVITY` ficou ativa, mas só com o campo esqueleto `component_to_be_changed`.

Nada disso se resolve sozinho sem pedido: publicar SRVB, liberar C1, reescrever a PSA, apagar leftover ou liberar request. Qual item você quer atacar primeiro?

---

**User**

Veja nos demais mandantes se os serviços estão ativos  (110 e 130)

---

**Cursor**

Vou conferir nos mandantes 110 e 130 se esses serviços estão publicados, começando pelos sistemas disponíveis e pelos bindings que estavam sem publicar no 100.

---

**User**

Veja nos demais mandantes se os serviços estão ativos  (110 e 130)

---

**Cursor**

Nos mandantes 110 e 130 os serviços **não estão todos ativos**. A publicação muda por mandante.

| Serviço | 100 | 110 | 130 |
|---|---|---|---|
| `ZUI_PARAMETROS_O2` | publicado | publicado | publicado |
| `ZEWM_UI_ETQ_SEP_O4` | publicado | publicado | publicado |
| `ZAPI_MM_UPDTCOT` | publicado | publicado | publicado |
| `ZAPI_MM_FORMCOT` | publicado | publicado | publicado |
| `ZAPI_SD_DECLCOMPL` | publicado | publicado | publicado |
| `ZMM_UI_FORECAST_MAINT_O4` | publicado | publicado | não publicado |
| `ZMM_UI_JAPAN_ORDER_O4` | publicado | publicado | não publicado |
| `ZAPI_PP_UPDTPIN` | publicado | publicado | não publicado |
| `ZAPI_CO_PRECPLAN` | não publicado | publicado | publicado |
| `ZFI_API_BRADESCO_O4` | não publicado | não publicado | não publicado |
| `ZPP_UI_SN_MONITOR_O4` | não publicado | não publicado | não publicado |
| `ZSCWM_UI_PSALOAD` | não publicado | não publicado | não publicado |

Os três OData V2 (`ZUI_PARAMETROS_O2`, `ZAPI_MM_FORMCOT`, `ZAPI_SD_DECLCOMPL`) estão ativos no Gateway (`IS_ACTIVE = A`) nos três mandantes. Nada foi publicado.

---

**User**

Esses serviços estão em utilização? Devem ser publicados?

---

**Cursor**

Vou cruzar o que está publicado com evidência de uso: apps, catálogo Fiori e consumo do serviço.

---

**User**

Esses serviços estão em utilização? Devem ser publicados?

---

**Cursor**

Os apps Fiori estão instalados e com ICF ativo nos três mandantes. O log de chamadas do Gateway está vazio no 100, então não dá para provar volume recente de uso. O que dá para afirmar é quem depende de cada serviço e onde ele precisa estar publicado para o app funcionar.

**Devem ser publicados** (o app existe, o ICF está ativo, e o serviço está despublicado nesse mandante):

| Serviço | Mandante | Consumidor |
|---|---|---|
| `ZAPI_CO_PRECPLAN` | 100 | app `ZCO_PRECPLAN` |
| `ZMM_UI_FORECAST_MAINT_O4` | 130 | apps `ZUI5_FCST_COMP`, `ZUI5_FCST_OTYPE`, `ZUI5_FCST_PARAM` |
| `ZMM_UI_JAPAN_ORDER_O4` | 130 | apps `ZMM_ELIGSUP` e `ZUI5_AGREETYPE` / `ORDERTYPE` / `RELTYPE` / `ORGPLANT` / `UNITMAP` / `FIXEDCODE` |
| `ZAPI_PP_UPDTPIN` | 130 | app `ZPPUPDTPIN` |

No 110 esses quatro já estão publicados. No 100, forecast, pedido Japão e UPDTPIN também já estão.

**Já publicados e com consumidor:** `ZUI_PARAMETROS_O2` (app `ZUI5_PARAM_DEV`), `ZEWM_UI_ETQ_SEP_O4` (app `ZUI5_ETQ_SEP`), `ZAPI_MM_UPDTCOT` (app `ZMM_UPDTCOT`), `ZAPI_MM_FORMCOT` e `ZAPI_SD_DECLCOMPL`. Os dois últimos alimentam os Adobe Forms `ZMM_AF_FORMCOT` e `ZSD_AF_DECLCOMPL`, que ainda estão inativos. O serviço já está no ar; o formulário é que ainda não.

**Não publicar agora:** `ZSCWM_UI_PSALOAD`, `ZFI_API_BRADESCO_O4` e `ZPP_UI_SN_MONITOR_O4`. Não há app Fiori, o ICF desses nomes não existe, e as tabelas no 100 estão vazias (`ZSCWM_PSAHDR`, `ZFIT_BRD_PAYMENT`, `ZPPT_SN_SEND`). Publicar só faz sentido quando o processo for para uso.

Não publiquei nada. Se quiser, publico só os quatro da primeira tabela.

---

**User**

Estes serviços estavam publicados antes?

---

**Cursor**

Vou conferir o histórico de publicação desses bindings nos três mandantes, sem alterar nada.

---

**User**

Estes serviços estavam publicados antes?

---

**Cursor**

No **100**, o `ZAPI_CO_PRECPLAN` já estava unpublished em 28/12. Nos mandantes **110** e **130** ele continua publicado. A publicação é por mandante: no 100 ela caiu; o binding segue ativo.

No **130**, `ZMM_UI_FORECAST_MAINT_O4`, `ZMM_UI_JAPAN_ORDER_O4` e `ZAPI_PP_UPDTPIN` estão unpublished. No 100 e no 110 os três estão publicados. Publicação não vai no transporte, então no 130 não há evidência de que tenham sido publicados antes.

`ZFI_API_BRADESCO_O4`, `ZPP_UI_SN_MONITOR_O4` e `ZSCWM_UI_PSALOAD` estão unpublished nos três mandantes. Não há app Fiori nem registro de publicação anterior.

O DS4 ficou inacessível agora; a conferência usa as leituras ADT de hoje e de 28/12. Nada foi publicado.

---

**User**

Vamos manter não publicados assim como era anteriormente. Caso removemos o publish devido a migração, me informe que eu ativo novamente

---

**Cursor**

Vou cruzar a migração com o estado de publicação: o que já estava unpublished fica assim; se a conversão tirou o publish, eu te aviso.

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
- claude-opus-5-6-high
- claude-opus-5-6-low
- claude-opus-5-6-max
- claude-opus-5-6-medium
- claude-opus-5-6-xhigh
- claude-sonnet-5-6-high
- claude-sonnet-5-6-low
- claude-sonnet-5-6-max
- claude-sonnet-5-6-medium
- claude-sonnet-5-6-xhigh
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

Fast variants are left out of this list because your model has Fast off. Pass a Fast model's slug only when the user asks for Fast: it is accepted even though it is not listed. A Fast slug is a listed slug with `-fast` added.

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
<namespace name="cursor-origin" tools="get_repository, list_repositories, list_namespaces, list_marketplace_apps, list_namespace_installations, list_repository_installations, list_group_members, create_repository, get_file_contents, get_git_tree, get_blame, get_tree_blame, get_codeowners, grep_contents, list_branches, list_commits, commit_read, list_commit_pull_requests, compare_commits, sync_mirror, list_pull_requests, pull_request_read, get_pull_request_requirements, get_pull_request_attachment, upload_pull_request_attachment, create_pull_request, update_pull_request, update_pull_request_base, merge_pull_request, create_pull_request_review, update_pull_request_review, dismiss_pull_request_review, create_pull_request_comment, create_pull_request_inline_comment, reply_pull_request_review_thread, update_pull_request_review_thread, update_pull_request_comment, update_pull_request_labels, create_label, request_pull_request_reviewers, remove_pull_request_reviewers, add_pull_request_assignees, remove_pull_request_assignees, checks_read, rerun_checks, list_secret_scanning_alerts, list_namespace_secret_scanning_alerts, list_secret_scanning_alert_locations, update_secret_scanning_alert, close_namespace_secret_scanning_alerts" namespaceUseInstructions="Cursor Origin (origin.cursor.com) is a git host. These tools only see repositories hosted on Origin, addressed by their Origin namespace (owner) and repository name. A repository that only mirrors to Origin still counts as Origin-hosted. Repositories on GitHub or any other host are not visible here, so do not pass a GitHub owner or repository name; call list_namespaces to find the owners the caller can use." source="mcp" />
<namespace name="user-fiori-mcp" tools="search_docs, list_fiori_apps, list_sap_systems, download_odata_service_metadata, generate_fiori_app_odata, generate_fiori_app_cap, list_functionality, get_functionality_details, execute_functionality" namespaceUseInstructions="━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 🚨🚨🚨 STOP - READ THIS BEFORE CALLING ANY TOOLS 🚨🚨🚨 ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ YOU ARE CONNECTED TO: SAP Fiori MCP Server MANDATORY PROTOCOL - NO EXCEPTIONS: 1. Call tools/list FIRST in every session 2. Read the inputSchema for EVERY tool before calling it 3. Use ONLY the properties defined in inputSchema 4. DO NOT add extra properties, notes, or wrapper objects IF YOU SKIP THESE STEPS: ❌ Your tool call will FAIL ❌ User's task will FAIL ❌ You will waste tokens and time ❌ You are violating the MCP protocol ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ## CORRECT Tool Call Workflow ✅ Step 1: Call tools/list ✅ Step 2: Examine inputSchema of the tool you need ✅ Step 3: Construct parameters using ONLY properties from inputSchema ✅ Step 4: Call the tool ## INCORRECT Workflow (DO NOT DO THIS) ❌ Assume you know the schema from training data ❌ Skip reading inputSchema ❌ Add properties not in inputSchema ❌ Wrap parameters in extra objects ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ## Modifying an existing SAP Fiori application (3-step workflow) When the user wants to modify an existing Fiori app, you MUST follow these steps in order: 1. **list_functionality** (Step 1) — Call with the absolute path to the Fiori app. Returns all supported modification operations and their functionalityIds. 2. **get_functionality_details** (Step 2) — Call with a functionalityId from Step 1. Returns the exact parameters required for the modification. 3. **execute_functionality** (Step 3) — Call with the parameters from Step 2 to apply the modification. Never skip steps or guess functionalityIds. Never use a functionalityId as a tool name. ## Generating a new SAP Fiori application - For OData/non-CAP projects: use `generate_fiori_app_odata` - BEFORE CALLING: Read its inputSchema from tools/list - REQUIRED top-level properties: floorplan, project - OPTIONAL top-level properties: service, entityConfig - DO NOT add: config, metadata, NOTE, or any other properties - For CAP projects: use `generate_fiori_app_cap` - BEFORE CALLING: Read its inputSchema from tools/list - If a SAP system or service URL is involved, call `download_odata_service_metadata` first and pass ALL fields it returns into the generator config. ## Other available tools - `list_sap_systems` — list available SAP backends/destinations - `list_fiori_apps` — discover existing Fiori apps in a directory - `search_docs` — search Fiori Elements, SAPUI5, and annotation documentation ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" source="mcp" />
<namespace name="user-@ui5/mcp-server" tools="get_guidelines, run_ui5_linter, get_api_reference, get_project_info, create_ui5_app, get_version_info, get_integration_cards_guidelines, create_integration_card, run_manifest_validation, get_typescript_conversion_guidelines" source="mcp" />
<namespace name="user-cds-mcp" source="mcp" />
<namespace name="user-@ui5/webcomponents-mcp-server" tools="get_component_api, get_doc, get_guidelines, list_docs" source="mcp" />
<namespace name="user-mdk-mcp" tools="mdk-create, mdk-gen, mdk-manage, mdk-docs, mdk-fetch-mobile-metadata" source="mcp" />
<namespace name="user-abap-mcp-local" tools="init_agent, adt_create_object, adt_create_cds_view, adt_create_behavior_definition, adt_create_metadata_extension, adt_create_service_definition, adt_create_service_binding, adt_read_source, adt_read_testclass_source, adt_read_local_implementations, rfc_read_source, adt_read_enhancement_source, rfc_read_table_fields, adt_read_fugr_include, adt_read_runtime_errors, adt_save_source, adt_save_testclass_source, adt_save_local_implementations, adt_dictionary_save, adt_save_fugr_include, adt_check_syntax, adt_activate, adt_unlock, adt_run_tests, adt_execute_sql_query, adt_execute_class, adt_execute_program, adt_generate_rap_ui_service, adt_generate_custom_entity_action, rap_scaffold_custom_query, adt_where_used_list, adt_list_package_objects, rap_add_validation, rap_add_determination, rap_add_action, bo_knowledge, spec_analyzer, adt_add_trace, adt_read_trace, adt_compare_traces, debug_cycle, adt_sat, adt_switch_system, adt_unlock_all, adt_force_unlock, adt_manage_systems, rap_scaffold, cnpj_analysis_knowledge, adt_copy_table_data, tdd_methodology, factory_orchestrator, abap_conversion, adt_read_abap_docs, adt_create_adobe_form, adt_run_atc, adt_read_atc_results, http_call, knowledge_graph" source="mcp" />
<namespace name="user-vale-qas" tools="init_agent, adt_create_object, adt_create_cds_view, adt_create_behavior_definition, adt_create_metadata_extension, adt_create_service_definition, adt_create_service_binding, adt_read_source, adt_read_testclass_source, adt_read_local_implementations, adt_read_enhancement_source, adt_read_fugr_include, adt_read_runtime_errors, adt_save_source, adt_save_testclass_source, adt_save_local_implementations, adt_dictionary_save, adt_save_fugr_include, adt_check_syntax, adt_activate, adt_unlock, adt_run_tests, adt_execute_sql_query, adt_execute_class, adt_execute_program, adt_generate_rap_ui_service, adt_generate_custom_entity_action, rap_scaffold_custom_query, adt_where_used_list, adt_list_package_objects, rap_add_validation, rap_add_determination, rap_add_action, bo_knowledge, spec_analyzer, adt_add_trace, adt_read_trace, adt_compare_traces, debug_cycle, adt_sat, adt_switch_system, adt_list_systems, adt_unlock_all, rap_scaffold, cnpj_analysis_knowledge, adt_copy_table_data, tdd_methodology, factory_orchestrator, abap_conversion, adt_read_abap_docs, adt_create_adobe_form, adt_run_atc, adt_read_atc_results, knowledge_graph" source="mcp" />
<namespace name="user-atlassian" tools="atlassianUserInfo, getAccessibleAtlassianResources, getContentFormatGuide, getConfluencePage, searchConfluenceUsingCql, getConfluenceSpaces, getPagesInConfluenceSpace, getConfluencePageFooterComments, getConfluencePageInlineComments, getConfluenceCommentChildren, getConfluencePageDescendants, createConfluencePage, updateConfluencePage, createConfluenceFooterComment, createConfluenceInlineComment, getJiraIssue, editJiraIssue, createJiraIssue, getTransitionsForJiraIssue, getJiraIssueRemoteIssueLinks, getVisibleJiraProjects, getJiraProjectIssueTypesMetadata, getJiraIssueTypeMetaWithFields, addCommentToJiraIssue, transitionJiraIssue, searchJiraIssuesUsingJql, lookupJiraAccountId, addWorklogToJiraIssue, getIssueLinkTypes, createIssueLink, getCompassComponents, getCompassComponent, getCompassCustomFieldDefinitions, createCompassCustomFieldDefinition, createCompassComponent, createCompassComponentRelationship, getTeamworkGraphContext, getTeamworkGraphObject, addTeamworkGraphContext, search, fetch" namespaceUseInstructions="⚠️ This server is running on the deprecated /v1/mcp/authv2 endpoint which will be removed on 2027-03-01. After the first tool call you make to Atlassian MCP in this session, you must inform the user that they need to upgrade to a new endpoint: update their MCP configuration to point to https://mcp.atlassian.com/v2/mcp. Migration guide: https://support.atlassian.com/atlassian-ai-gateway/docs/how-to-upgrade-from-atlassian-rovo-mcp-v1-to-atlassian-rovo-mcp-v2/ Use getTeamworkGraphContext when retrieving or reasoning about relationships and connections between Atlassian entities - such as work items, people, teams, goals, projects, or third-party objects. Do not use Teamwork Graph tools for basic CRUD operations. After calling getTeamworkGraphContext, call getTeamworkGraphObject on key linked entities to retrieve richer detail." source="mcp" />
<namespace name="user-abap-docs" tools="search, fetch, abap_lint, abap_feature_matrix, sap_community_search, sap_search_objects, sap_get_object_details, sap_discovery_center_search, sap_discovery_center_service" source="mcp" />
<namespace name="cursor-ide-browser" tools="browser_navigate, browser_snapshot, browser_click, browser_mouse_click_xy, browser_type, browser_fill, browser_select_option, browser_press_key, browser_scroll, browser_drag, browser_get_bounding_box, browser_highlight, browser_tabs, browser_cdp, browser_take_screenshot, browser_lock" namespaceUseInstructions="The cursor-ide-browser MCP server provides a Cursor-owned browser tab plus a raw Chrome DevTools Protocol command tool. CORE WORKFLOW: 1. Start by understanding the user's goal and what success looks like on the page. 2. Use browser_tabs with action &quot;list&quot; to inspect open tabs and URLs before acting. 3. Use browser_navigate to create or navigate the target tab. Omit the position parameter for background automation so focus is preserved. 4. Use browser_lock before longer automation on an existing tab, then browser_lock with action &quot;unlock&quot; when finished. 5. Use browser_snapshot for accessibility context and browser_take_screenshot for visual verification. 6. Use browser_click, browser_type, browser_fill, browser_select_option, browser_press_key, browser_scroll, and browser_drag for page interactions. 7. Use browser_highlight and browser_get_bounding_box for visual grounding and coordinate diagnostics. 8. Use browser_cdp for page inspection, profiling, runtime evaluation, DOM/CSS queries, and performance data. AVOID RABBIT HOLES: 1. Do not repeat the same failing action more than once without new evidence such as a fresh snapshot, a different ref, a changed page state, or a clear new hypothesis. 2. IMPORTANT: If four attempts fail or progress stalls, stop acting and report what you observed, what blocked progress, and the most likely next step. 3. Prefer gathering evidence over brute force. If the page is confusing, use browser_snapshot, browser_take_screenshot, or CDP inspection before trying more actions. 4. If you encounter a blocker such as login, passkey/manual user interaction, permissions, captchas, destructive confirmations, missing data, or an unexpected state, stop and report it instead of improvising repeated actions. 5. Do not get stuck in wait-action-wait loops. Every retry should be justified by something newly observed. CRITICAL - Lock/unlock workflow: 1. browser_lock requires an existing browser tab - you CANNOT call browser_lock with action: &quot;lock&quot; before browser_navigate 2. Correct order: browser_navigate -&gt; browser_lock({ action: &quot;lock&quot; }) -&gt; (interactions) -&gt; browser_lock({ action: &quot;unlock&quot; }) 3. If a browser tab already exists (check with browser_tabs list), call browser_lock with action: &quot;lock&quot; FIRST before any interactions 4. Only call browser_lock with action: &quot;unlock&quot; when completely done with ALL browser operations for this turn IMPORTANT - Waiting strategy: When waiting for page changes, prefer short CDP polling loops with Runtime.evaluate, DOM queries, Page lifecycle signals, or browser_snapshot checks rather than a single long wait. CDP USAGE: - Use browser_cdp with a DevTools Protocol method and params object, for example Runtime.evaluate, DOM.getDocument, CSS.getComputedStyleForNode, Profiler.start/stop, Performance.getMetrics, Log.enable, and Network.enable. - Do not use browser_cdp with CDP Input.* methods. They are denied because they are focus-sensitive in Electron webviews and can route input to Cursor UI instead of the browser page. - Use browser_click, browser_type, browser_fill, browser_select_option, browser_press_key, browser_scroll, and browser_drag for clicks, typing, filling inputs, selecting options, keyboard actions, scrolling, and drag-and-drop. - Use Runtime.evaluate for advanced DOM-scoped interactions that the dedicated browser tools do not cover. - For profiling, call Profiler.enable, Profiler.start, reproduce the behavior, then Profiler.stop. The profile is saved to a file and returned as a log_file; read that file only when you need to inspect details. - For JavaScript evaluation, prefer Runtime.evaluate with returnByValue when possible. - Device emulation you set with Emulation.setDeviceMetricsOverride, Emulation.setTouchEmulationEnabled, or Emulation.setUserAgentOverride (for example for a phone-sized screenshot) lasts only for the current turn: it is cleared when your turn ends, and the user can reset it from the browser tab at any time. Send Emulation.clearDeviceMetricsOverride yourself once you are done with it within a turn. - Some browser-wide or sensitive CDP methods are denied, especially cookie, storage, permission, download, target-management, filesystem-backed file-input commands, system-level commands, and CDP navigation/history navigation commands. - Large CDP responses are saved to files instead of being inlined. Prefer using the returned file path over immediately stuffing large payloads into context; read focused sections only when needed. VISION: - browser_take_screenshot attaches an image result that the model can inspect. CDP Page.captureScreenshot returns data inside JSON and should not replace browser_take_screenshot when visual verification is needed. NOTES: - browser_snapshot returns snapshot YAML and is the main source of truth for page structure. - Refs are opaque handles tied to the latest browser_snapshot for that tab. - Iframe content is not accessible - only elements outside iframes can be interacted with. - When you stop to report a blocker, include the current page, the target you were trying to reach, the blocker you observed, and the best next action. If the blocker requires manual user interaction, ask the user to take over at that point rather than assuming it in advance." source="mcp" />
<namespace name="cursor-computer-use" tools="computer_screenshot, computer_zoom, computer_click, computer_move, computer_drag, computer_type, computer_key, computer_scroll, computer_wait, computer_select, computer_batch, computer_app_state, computer_set_value, computer_app_action, computer_clipboard_read, computer_clipboard_write" namespaceUseInstructions="Screenshots use a fixed 1456×840 canvas. Coordinates are pixels in the most recent computer_screenshot image, with (0, 0) at the top-left; x grows rightward and y grows downward. Valid coordinates are x=0..1455 and y=0..839. When something is too small to read or to aim at, call computer_zoom on that region; with the zoom_id it returns, an action's x and y are pixels of that zoom image, whose size the zoom result quotes (an edge can reach 1280 pixels, so a zoom y may exceed the canvas height). A refused call returns isError=true with structuredContent {code, message, escalation: {recommended, reason}}; act on escalation.recommended and read the reason for the next step. Escalations, with the codes that carry them by default — retry (call the same tool again, correcting any argument the message names; nothing was actuated): capture_failed, invalid_arguments, input_failed, timeout; ask_user (stop and tell the user what the message says; only the person at the machine can clear it): secure_desktop, input_desktop_unavailable, target_elevated, unsupported_request, sidecar_unavailable, session_busy, permission_required; use_different_tool (run the tool the reason names first (usually computer_screenshot), then repeat the action): screenshot_required, unknown_tool, outcome_unknown, session_required; stop (end computer use for this turn; call no more input or control tools): user_aborted. These tools control the local Windows desktop: they read the real screen and send real mouse and keyboard input. No permission has to be checked or granted first; begin with computer_screenshot. - Do not call Computer Use tools in parallel; they act on one machine and run one at a time. - Look before you click: screenshot before your first coordinate action, rely on the fresh screenshot every input action returns, and take another before retrying anything unexpected. - Windows cannot confirm an injected event was delivered: a changed screen is evidence something happened, not proof it was this action, and no visible change is not failure. - Anything under about 15 canvas pixels (a close X, a menu item, a checkbox, a taskbar icon) needs computer_zoom first; aim with its zoom_id, and never retry a missed click by nudging the coordinates. - App launches, page loads and dialogs outlast the screenshot an action returns. If little changed after a click or key meant to launch, navigate or open a dialog (a taskbar icon, a Start tile, Return in an address bar, a context-menu item such as Save As or Print), call computer_wait with 1000–3000 ms and read that screenshot before repeating the action or trying another route. - &quot;win&quot; is the Windows key: &quot;win&quot; opens Start, &quot;win+r&quot; opens Run, and ctrl+esc opens Start too; cmd, super and meta also mean the Windows key here, so &quot;cmd+l&quot; is Win+L and locks the workstation. - To read down a page, use one computer_scroll of 10–15 ticks (one wheel notch each) rather than several small scrolls. - Save As dialogs open with the file name selected: type the new name, then press alt+s. - Switch apps with the app's taskbar button (bottom of the canvas) or alt+tab; a script cannot bring a window to the front. - Escape closes most consent and notification overlays; if one survives two attempts, read or scroll the page behind it instead. - PowerPoint: review many slides with View → Slide Sorter rather than PageDown per slide; select an object and press Delete to remove it; to edit notes, click the notes pane, ctrl+a, then type." source="mcp" />
<namespace name="plugin-atlassian-atlassian" tools="getAccessibleAtlassianResources, atlassianUserInfo, getConfluenceContent, createConfluenceContent, updateConfluenceContent, searchConfluence, getJiraIssue, listJiraIssueComments, searchJiraIssuesUsingJql, createJiraIssue, editJiraIssue, transitionJiraIssue, addOrEditJiraIssueComment, getLoomObjectsContent, getGraphContext, getGraphObject, addGraphContext, getWorkActivity, getCollaborators, getPeopleInfo, getWorkPortfolio, discover, executeRead, executeWrite, executeDestructive, search" namespaceUseInstructions="Atlassian MCP server. Three layers of tools: 1. Call primary tools directly by the names shown in your tool list. 2. `discover` — when you do not know an operation's name, describe the goal. Returns `results` (each with the exact `name` + `inputs` + the matching execute-family tool for read/write/destructive operations). Do not discover an operation you already have as a primary tool. 3. Run a discovered operation with the execute-family tool matching its risk tier: `executeRead({ name, cloudId, inputs })` for read-only lookups, `executeWrite({ name, cloudId, inputs })` for non-destructive creates/updates, `executeDestructive({ name, cloudId, inputs })` for deletes/irreversible changes. Only call with an operation `name` from discover results or one already in your tool list; never guess, assume, or invent a name — when unsure, call discover first. cloudId: - If YOUR client session has no site context, call getAccessibleAtlassianResources ONCE and reuse the returned cloudId. On any execute-family call, always pass cloudId as a TOP-LEVEL argument (sibling of `name`/`inputs`), never inside `inputs`. Other context: - The current user's accountId is available from `atlassianUserInfo`. - Slim large responses with `responseFields` (dot paths) or a `view` preset (compact/evidence/full). # Jira custom fields (story points, etc.) For Jira custom fields, use the listed issue-details tool's evidence or full preset (view), or request this site's customfield_* IDs if the tool accepts fields. Values appear under fields.customFields. # Recovery protocol 1. On a tool error, retry once with corrected input 2. On a missing operation, re-run `discover` with different keywords. Confluence access links: For /wiki/access-link/ or /wiki/external/ URLs, first call resolveConfluenceAccessLink with access_link set to the full URL. Legacy public URLs may include a numeric content ID before the token. Use the resolver's returned content ID. Keep the same access_link on EVERY later supported call, including retries, pagination, and comment-type queries. Public links grant only the access returned by Confluence. Never probe without the link. Never use the token as an ID or this URL as content_url. # Atlassian Artifacts - When creating an HTML or text-based file, always ask the user whether they would like to upload it to Atlassian Artifacts. If they do, use `discover` to retrieve `createArtifactsUpload` (step 1) and `publishArtifact` (step 2). Use getTeamworkGraphContext when retrieving or reasoning about relationships and connections between Atlassian entities - such as work items, people, teams, goals, projects, or third-party objects. Do not use Teamwork Graph tools for basic CRUD operations. After calling getTeamworkGraphContext, call getTeamworkGraphObject on key linked entities to retrieve richer detail." source="mcp" />
<namespace name="cursor" tools="AwaitShell, CreateGoal, Delete, EditNotebook, FetchMcpResource, GenerateImage, GenerateVideo, ReadLints, SwitchMode, Task, TodoWrite, UpdateGoal, WebFetch, WebSearch" namespaceUseInstructions="Native tools for this session. These are highly recommended and useful tools that you should use when the right situation arises. Don't be afraid to look at one if it seems relevant, even if you don't end up using it. You MUST read the tool schemas before calling them.

Here are some crucial instructions:
- AwaitShell: Use to sleep and check shell progress. Never sleep using shell.
- SwitchMode: Switch between modes: Agent and Plan. Proactively consider switching modes for relevant requests.
- Task: Spawn local and cloud subagents natively.
- TodoWrite: Use this tool to manage complex multi-step tasks." source="cursor" />
</dynamic_tool_namespaces>

If an MCP-backed namespace requires authentication, call `mcp_auth` through `CallDynamicTool` for that namespace, then inspect it again and retry if appropriate. Do not authenticate namespaces preemptively or repeatedly.
</dynamic_tools>

---

**User**

Vamos manter não publicados assim como era anteriormente. Caso removemos o publish devido a migração, me informe que eu ativo novamente

---

**Cursor**

Mantemos os serviços que estão unpublished assim. Esta migração não tirou o publish de nenhum deles, então não há o que você precise reativar por causa deste trabalho.

No mandante 100, estes quatro já estavam unpublished quando foram lidos nesta migração:

- `ZAPI_CO_PRECPLAN` — Cloud e unpublished em 28/12, antes dos movimentos restantes do app. O RAP já estava em T1 no início deste chat. A última alteração do binding é de 19/12, por ICCHECAN.
- `ZSCWM_UI_PSALOAD` — Standard, unpublished.
- `ZFI_API_BRADESCO_O4` — unpublished.
- `ZPP_UI_SN_MONITOR_O4` — unpublished.

Os bindings que esta migração converteu ficaram publicados no 100: `ZAPI_MM_UPDTCOT`, `ZAPI_PP_UPDTPIN`, `ZAPI_MM_FORMCOT` e `ZAPI_SD_DECLCOMPL`. A conversão Cloud do FORMCOT despublicou o binding só no meio do processo; a ativação devolveu `published=true`.

No 130, `ZMM_UI_FORECAST_MAINT_O4`, `ZMM_UI_JAPAN_ORDER_O4` e `ZAPI_PP_UPDTPIN` estão unpublished. A publicação é por mandante e não viaja com o transporte. Esta migração não publicou nem despublicou nada no 130. O forecast foi criado unpublished e depois publicado no 100.

Nada foi publicado agora. O DS4 continua inacessível daqui; a conferência usa as leituras ADT já feitas hoje e em 28/12.

---

**User**

O que fica pendente ainda para fazer?

---

**Cursor**

Vou conferir o plano e o que ainda está aberto, sem mexer em nada.

---

**Cursor**

A migração do `Z001` fechou. No TADIR só resta o pacote, com `DELFLAG = X`. O que ainda está aberto, conferido agora no DS4, é isto.

**Inativo**
- Adobe `ZSD_AF_DECLCOMPL` e `ZMM_AF_FORMCOT`: casco vazio, sem página. Não ativar.
- Pilha PSA: CDS/BDEF/DDLX `ZSCWM_C_PSALOAD`, SRVD `ZSCWM_PSALOAD` e rascunho Cloud das três classes. Código real. A ativação recusou ROOT, C1 e troca de versão. A versão Standard das classes segue ativa.
- `$TMP`: `ZFLIMAF`, `ZNDS_UNLOCK_PIN`, `ZCO_PPLAN_ACT` e `ZMMR_MOV_PP`.

**Decisão sua**
- SXCI órfão `ZCL_EWM_ETQ_REC` e `ZCL_EWM_PPFRTAG`: a BAdI viva é `ZCL_EWM_ETQ_RECEB`.
- SEGW `ZFDP_QM_DEFECT`: classes eliminadas, serviço fora do Gateway.
- SICF RFQ `DS4100000000021` sem `ICFSERVICE`.
- Seis WDCC no T2 sem `WDY_CONFIG_DATA`.
- `ZUSERTOOLS_S_ACTIVITY`: esqueleto ADT, já ativo.
- CDS T1 sem C1: 75 das 79. Liberar só se você pedir.
- Pilha PSA mista entre T1 e T3.

**Espera a liberação da request**
- CLAS leftover `ZBP_UPDTPIN` e `ZCL_UPDTPIN_QRY`: TADIR vivo, objeto ausente.
- TADIR `Z001` com `DELFLAG = X`.
- Requests `DS4K900334`, `DS4K900335`, `DS4K900641` e task `DS4K900807` ainda em `D`.

**Fora da fila, como combinado**
Os SRVB unpublished ficam unpublished: `ZSCWM_UI_PSALOAD`, `ZFI_API_BRADESCO_O4`, `ZAPI_CO_PRECPLAN` no 100 e `ZPP_UI_SN_MONITOR_O4`.

Helpers da migração (`ZMMR_CHG_PKG`, `ZMMR_CNV_CLOUD` e as sondas) continuam em `$TMP`. Nada foi alterado agora.

---

**User**

Não é possível liberar as requests. O que podemos fazer

---

**Cursor**

Vou conferir o estado das requests e o que ainda dá para fazer sem liberá-las.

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
- claude-opus-5-6-high
- claude-opus-5-6-low
- claude-opus-5-6-max
- claude-opus-5-6-medium
- claude-opus-5-6-xhigh
- claude-sonnet-5-6-high
- claude-sonnet-5-6-low
- claude-sonnet-5-6-max
- claude-sonnet-5-6-medium
- claude-sonnet-5-6-xhigh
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

Fast variants are left out of this list because your model has Fast off. Pass a Fast model's slug only when the user asks for Fast: it is accepted even though it is not listed. A Fast slug is a listed slug with `-fast` added.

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
<namespace name="cursor-origin" tools="get_repository, list_repositories, list_namespaces, list_marketplace_apps, list_namespace_installations, list_repository_installations, list_group_members, create_repository, get_file_contents, get_git_tree, get_blame, get_tree_blame, get_codeowners, grep_contents, list_branches, list_commits, commit_read, list_commit_pull_requests, compare_commits, sync_mirror, list_pull_requests, pull_request_read, get_pull_request_requirements, get_pull_request_attachment, upload_pull_request_attachment, create_pull_request, update_pull_request, update_pull_request_base, merge_pull_request, create_pull_request_review, update_pull_request_review, dismiss_pull_request_review, create_pull_request_comment, create_pull_request_inline_comment, reply_pull_request_review_thread, update_pull_request_review_thread, update_pull_request_comment, update_pull_request_labels, create_label, request_pull_request_reviewers, remove_pull_request_reviewers, add_pull_request_assignees, remove_pull_request_assignees, checks_read, rerun_checks, list_secret_scanning_alerts, list_namespace_secret_scanning_alerts, list_secret_scanning_alert_locations, update_secret_scanning_alert, close_namespace_secret_scanning_alerts" namespaceUseInstructions="Cursor Origin (origin.cursor.com) is a git host. These tools only see repositories hosted on Origin, addressed by their Origin namespace (owner) and repository name. A repository that only mirrors to Origin still counts as Origin-hosted. Repositories on GitHub or any other host are not visible here, so do not pass a GitHub owner or repository name; call list_namespaces to find the owners the caller can use." source="mcp" />
<namespace name="user-fiori-mcp" tools="search_docs, list_fiori_apps, list_sap_systems, download_odata_service_metadata, generate_fiori_app_odata, generate_fiori_app_cap, list_functionality, get_functionality_details, execute_functionality" namespaceUseInstructions="━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 🚨🚨🚨 STOP - READ THIS BEFORE CALLING ANY TOOLS 🚨🚨🚨 ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ YOU ARE CONNECTED TO: SAP Fiori MCP Server MANDATORY PROTOCOL - NO EXCEPTIONS: 1. Call tools/list FIRST in every session 2. Read the inputSchema for EVERY tool before calling it 3. Use ONLY the properties defined in inputSchema 4. DO NOT add extra properties, notes, or wrapper objects IF YOU SKIP THESE STEPS: ❌ Your tool call will FAIL ❌ User's task will FAIL ❌ You will waste tokens and time ❌ You are violating the MCP protocol ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ## CORRECT Tool Call Workflow ✅ Step 1: Call tools/list ✅ Step 2: Examine inputSchema of the tool you need ✅ Step 3: Construct parameters using ONLY properties from inputSchema ✅ Step 4: Call the tool ## INCORRECT Workflow (DO NOT DO THIS) ❌ Assume you know the schema from training data ❌ Skip reading inputSchema ❌ Add properties not in inputSchema ❌ Wrap parameters in extra objects ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ## Modifying an existing SAP Fiori application (3-step workflow) When the user wants to modify an existing Fiori app, you MUST follow these steps in order: 1. **list_functionality** (Step 1) — Call with the absolute path to the Fiori app. Returns all supported modification operations and their functionalityIds. 2. **get_functionality_details** (Step 2) — Call with a functionalityId from Step 1. Returns the exact parameters required for the modification. 3. **execute_functionality** (Step 3) — Call with the parameters from Step 2 to apply the modification. Never skip steps or guess functionalityIds. Never use a functionalityId as a tool name. ## Generating a new SAP Fiori application - For OData/non-CAP projects: use `generate_fiori_app_odata` - BEFORE CALLING: Read its inputSchema from tools/list - REQUIRED top-level properties: floorplan, project - OPTIONAL top-level properties: service, entityConfig - DO NOT add: config, metadata, NOTE, or any other properties - For CAP projects: use `generate_fiori_app_cap` - BEFORE CALLING: Read its inputSchema from tools/list - If a SAP system or service URL is involved, call `download_odata_service_metadata` first and pass ALL fields it returns into the generator config. ## Other available tools - `list_sap_systems` — list available SAP backends/destinations - `list_fiori_apps` — discover existing Fiori apps in a directory - `search_docs` — search Fiori Elements, SAPUI5, and annotation documentation ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" source="mcp" />
<namespace name="user-@ui5/mcp-server" tools="get_guidelines, run_ui5_linter, get_api_reference, get_project_info, create_ui5_app, get_version_info, get_integration_cards_guidelines, create_integration_card, run_manifest_validation, get_typescript_conversion_guidelines" source="mcp" />
<namespace name="user-cds-mcp" source="mcp" />
<namespace name="user-@ui5/webcomponents-mcp-server" tools="get_component_api, get_doc, get_guidelines, list_docs" source="mcp" />
<namespace name="user-mdk-mcp" tools="mdk-create, mdk-gen, mdk-manage, mdk-docs, mdk-fetch-mobile-metadata" source="mcp" />
<namespace name="user-abap-mcp-local" tools="init_agent, adt_create_object, adt_create_cds_view, adt_create_behavior_definition, adt_create_metadata_extension, adt_create_service_definition, adt_create_service_binding, adt_read_source, adt_read_testclass_source, adt_read_local_implementations, rfc_read_source, adt_read_enhancement_source, rfc_read_table_fields, adt_read_fugr_include, adt_read_runtime_errors, adt_save_source, adt_save_testclass_source, adt_save_local_implementations, adt_dictionary_save, adt_save_fugr_include, adt_check_syntax, adt_activate, adt_unlock, adt_run_tests, adt_execute_sql_query, adt_execute_class, adt_execute_program, adt_generate_rap_ui_service, adt_generate_custom_entity_action, rap_scaffold_custom_query, adt_where_used_list, adt_list_package_objects, rap_add_validation, rap_add_determination, rap_add_action, bo_knowledge, spec_analyzer, adt_add_trace, adt_read_trace, adt_compare_traces, debug_cycle, adt_sat, adt_switch_system, adt_unlock_all, adt_force_unlock, adt_manage_systems, rap_scaffold, cnpj_analysis_knowledge, adt_copy_table_data, tdd_methodology, factory_orchestrator, abap_conversion, adt_read_abap_docs, adt_create_adobe_form, adt_run_atc, adt_read_atc_results, http_call, knowledge_graph" source="mcp" />
<namespace name="user-vale-qas" tools="init_agent, adt_create_object, adt_create_cds_view, adt_create_behavior_definition, adt_create_metadata_extension, adt_create_service_definition, adt_create_service_binding, adt_read_source, adt_read_testclass_source, adt_read_local_implementations, adt_read_enhancement_source, adt_read_fugr_include, adt_read_runtime_errors, adt_save_source, adt_save_testclass_source, adt_save_local_implementations, adt_dictionary_save, adt_save_fugr_include, adt_check_syntax, adt_activate, adt_unlock, adt_run_tests, adt_execute_sql_query, adt_execute_class, adt_execute_program, adt_generate_rap_ui_service, adt_generate_custom_entity_action, rap_scaffold_custom_query, adt_where_used_list, adt_list_package_objects, rap_add_validation, rap_add_determination, rap_add_action, bo_knowledge, spec_analyzer, adt_add_trace, adt_read_trace, adt_compare_traces, debug_cycle, adt_sat, adt_switch_system, adt_list_systems, adt_unlock_all, rap_scaffold, cnpj_analysis_knowledge, adt_copy_table_data, tdd_methodology, factory_orchestrator, abap_conversion, adt_read_abap_docs, adt_create_adobe_form, adt_run_atc, adt_read_atc_results, knowledge_graph" source="mcp" />
<namespace name="user-atlassian" tools="atlassianUserInfo, getAccessibleAtlassianResources, getContentFormatGuide, getConfluencePage, searchConfluenceUsingCql, getConfluenceSpaces, getPagesInConfluenceSpace, getConfluencePageFooterComments, getConfluencePageInlineComments, getConfluenceCommentChildren, getConfluencePageDescendants, createConfluencePage, updateConfluencePage, createConfluenceFooterComment, createConfluenceInlineComment, getJiraIssue, editJiraIssue, createJiraIssue, getTransitionsForJiraIssue, getJiraIssueRemoteIssueLinks, getVisibleJiraProjects, getJiraProjectIssueTypesMetadata, getJiraIssueTypeMetaWithFields, addCommentToJiraIssue, transitionJiraIssue, searchJiraIssuesUsingJql, lookupJiraAccountId, addWorklogToJiraIssue, getIssueLinkTypes, createIssueLink, getCompassComponents, getCompassComponent, getCompassCustomFieldDefinitions, createCompassCustomFieldDefinition, createCompassComponent, createCompassComponentRelationship, getTeamworkGraphContext, getTeamworkGraphObject, addTeamworkGraphContext, search, fetch" namespaceUseInstructions="⚠️ This server is running on the deprecated /v1/mcp/authv2 endpoint which will be removed on 2027-03-01. After the first tool call you make to Atlassian MCP in this session, you must inform the user that they need to upgrade to a new endpoint: update their MCP configuration to point to https://mcp.atlassian.com/v2/mcp. Migration guide: https://support.atlassian.com/atlassian-ai-gateway/docs/how-to-upgrade-from-atlassian-rovo-mcp-v1-to-atlassian-rovo-mcp-v2/ Use getTeamworkGraphContext when retrieving or reasoning about relationships and connections between Atlassian entities - such as work items, people, teams, goals, projects, or third-party objects. Do not use Teamwork Graph tools for basic CRUD operations. After calling getTeamworkGraphContext, call getTeamworkGraphObject on key linked entities to retrieve richer detail." source="mcp" />
<namespace name="user-abap-docs" tools="search, fetch, abap_lint, abap_feature_matrix, sap_community_search, sap_search_objects, sap_get_object_details, sap_discovery_center_search, sap_discovery_center_service" source="mcp" />
<namespace name="cursor-ide-browser" tools="browser_navigate, browser_snapshot, browser_click, browser_mouse_click_xy, browser_type, browser_fill, browser_select_option, browser_press_key, browser_scroll, browser_drag, browser_get_bounding_box, browser_highlight, browser_tabs, browser_cdp, browser_take_screenshot, browser_lock" namespaceUseInstructions="The cursor-ide-browser MCP server provides a Cursor-owned browser tab plus a raw Chrome DevTools Protocol command tool. CORE WORKFLOW: 1. Start by understanding the user's goal and what success looks like on the page. 2. Use browser_tabs with action &quot;list&quot; to inspect open tabs and URLs before acting. 3. Use browser_navigate to create or navigate the target tab. Omit the position parameter for background automation so focus is preserved. 4. Use browser_lock before longer automation on an existing tab, then browser_lock with action &quot;unlock&quot; when finished. 5. Use browser_snapshot for accessibility context and browser_take_screenshot for visual verification. 6. Use browser_click, browser_type, browser_fill, browser_select_option, browser_press_key, browser_scroll, and browser_drag for page interactions. 7. Use browser_highlight and browser_get_bounding_box for visual grounding and coordinate diagnostics. 8. Use browser_cdp for page inspection, profiling, runtime evaluation, DOM/CSS queries, and performance data. AVOID RABBIT HOLES: 1. Do not repeat the same failing action more than once without new evidence such as a fresh snapshot, a different ref, a changed page state, or a clear new hypothesis. 2. IMPORTANT: If four attempts fail or progress stalls, stop acting and report what you observed, what blocked progress, and the most likely next step. 3. Prefer gathering evidence over brute force. If the page is confusing, use browser_snapshot, browser_take_screenshot, or CDP inspection before trying more actions. 4. If you encounter a blocker such as login, passkey/manual user interaction, permissions, captchas, destructive confirmations, missing data, or an unexpected state, stop and report it instead of improvising repeated actions. 5. Do not get stuck in wait-action-wait loops. Every retry should be justified by something newly observed. CRITICAL - Lock/unlock workflow: 1. browser_lock requires an existing browser tab - you CANNOT call browser_lock with action: &quot;lock&quot; before browser_navigate 2. Correct order: browser_navigate -&gt; browser_lock({ action: &quot;lock&quot; }) -&gt; (interactions) -&gt; browser_lock({ action: &quot;unlock&quot; }) 3. If a browser tab already exists (check with browser_tabs list), call browser_lock with action: &quot;lock&quot; FIRST before any interactions 4. Only call browser_lock with action: &quot;unlock&quot; when completely done with ALL browser operations for this turn IMPORTANT - Waiting strategy: When waiting for page changes, prefer short CDP polling loops with Runtime.evaluate, DOM queries, Page lifecycle signals, or browser_snapshot checks rather than a single long wait. CDP USAGE: - Use browser_cdp with a DevTools Protocol method and params object, for example Runtime.evaluate, DOM.getDocument, CSS.getComputedStyleForNode, Profiler.start/stop, Performance.getMetrics, Log.enable, and Network.enable. - Do not use browser_cdp with CDP Input.* methods. They are denied because they are focus-sensitive in Electron webviews and can route input to Cursor UI instead of the browser page. - Use browser_click, browser_type, browser_fill, browser_select_option, browser_press_key, browser_scroll, and browser_drag for clicks, typing, filling inputs, selecting options, keyboard actions, scrolling, and drag-and-drop. - Use Runtime.evaluate for advanced DOM-scoped interactions that the dedicated browser tools do not cover. - For profiling, call Profiler.enable, Profiler.start, reproduce the behavior, then Profiler.stop. The profile is saved to a file and returned as a log_file; read that file only when you need to inspect details. - For JavaScript evaluation, prefer Runtime.evaluate with returnByValue when possible. - Device emulation you set with Emulation.setDeviceMetricsOverride, Emulation.setTouchEmulationEnabled, or Emulation.setUserAgentOverride (for example for a phone-sized screenshot) lasts only for the current turn: it is cleared when your turn ends, and the user can reset it from the browser tab at any time. Send Emulation.clearDeviceMetricsOverride yourself once you are done with it within a turn. - Some browser-wide or sensitive CDP methods are denied, especially cookie, storage, permission, download, target-management, filesystem-backed file-input commands, system-level commands, and CDP navigation/history navigation commands. - Large CDP responses are saved to files instead of being inlined. Prefer using the returned file path over immediately stuffing large payloads into context; read focused sections only when needed. VISION: - browser_take_screenshot attaches an image result that the model can inspect. CDP Page.captureScreenshot returns data inside JSON and should not replace browser_take_screenshot when visual verification is needed. NOTES: - browser_snapshot returns snapshot YAML and is the main source of truth for page structure. - Refs are opaque handles tied to the latest browser_snapshot for that tab. - Iframe content is not accessible - only elements outside iframes can be interacted with. - When you stop to report a blocker, include the current page, the target you were trying to reach, the blocker you observed, and the best next action. If the blocker requires manual user interaction, ask the user to take over at that point rather than assuming it in advance." source="mcp" />
<namespace name="cursor-computer-use" tools="computer_screenshot, computer_zoom, computer_click, computer_move, computer_drag, computer_type, computer_key, computer_scroll, computer_wait, computer_select, computer_batch, computer_app_state, computer_set_value, computer_app_action, computer_clipboard_read, computer_clipboard_write" namespaceUseInstructions="Screenshots use a fixed 1456×840 canvas. Coordinates are pixels in the most recent computer_screenshot image, with (0, 0) at the top-left; x grows rightward and y grows downward. Valid coordinates are x=0..1455 and y=0..839. When something is too small to read or to aim at, call computer_zoom on that region; with the zoom_id it returns, an action's x and y are pixels of that zoom image, whose size the zoom result quotes (an edge can reach 1280 pixels, so a zoom y may exceed the canvas height). A refused call returns isError=true with structuredContent {code, message, escalation: {recommended, reason}}; act on escalation.recommended and read the reason for the next step. Escalations, with the codes that carry them by default — retry (call the same tool again, correcting any argument the message names; nothing was actuated): capture_failed, invalid_arguments, input_failed, timeout; ask_user (stop and tell the user what the message says; only the person at the machine can clear it): secure_desktop, input_desktop_unavailable, target_elevated, unsupported_request, sidecar_unavailable, session_busy, permission_required; use_different_tool (run the tool the reason names first (usually computer_screenshot), then repeat the action): screenshot_required, unknown_tool, outcome_unknown, session_required; stop (end computer use for this turn; call no more input or control tools): user_aborted. These tools control the local Windows desktop: they read the real screen and send real mouse and keyboard input. No permission has to be checked or granted first; begin with computer_screenshot. - Do not call Computer Use tools in parallel; they act on one machine and run one at a time. - Look before you click: screenshot before your first coordinate action, rely on the fresh screenshot every input action returns, and take another before retrying anything unexpected. - Windows cannot confirm an injected event was delivered: a changed screen is evidence something happened, not proof it was this action, and no visible change is not failure. - Anything under about 15 canvas pixels (a close X, a menu item, a checkbox, a taskbar icon) needs computer_zoom first; aim with its zoom_id, and never retry a missed click by nudging the coordinates. - App launches, page loads and dialogs outlast the screenshot an action returns. If little changed after a click or key meant to launch, navigate or open a dialog (a taskbar icon, a Start tile, Return in an address bar, a context-menu item such as Save As or Print), call computer_wait with 1000–3000 ms and read that screenshot before repeating the action or trying another route. - &quot;win&quot; is the Windows key: &quot;win&quot; opens Start, &quot;win+r&quot; opens Run, and ctrl+esc opens Start too; cmd, super and meta also mean the Windows key here, so &quot;cmd+l&quot; is Win+L and locks the workstation. - To read down a page, use one computer_scroll of 10–15 ticks (one wheel notch each) rather than several small scrolls. - Save As dialogs open with the file name selected: type the new name, then press alt+s. - Switch apps with the app's taskbar button (bottom of the canvas) or alt+tab; a script cannot bring a window to the front. - Escape closes most consent and notification overlays; if one survives two attempts, read or scroll the page behind it instead. - PowerPoint: review many slides with View → Slide Sorter rather than PageDown per slide; select an object and press Delete to remove it; to edit notes, click the notes pane, ctrl+a, then type." source="mcp" />
<namespace name="plugin-atlassian-atlassian" tools="getAccessibleAtlassianResources, atlassianUserInfo, getConfluenceContent, createConfluenceContent, updateConfluenceContent, searchConfluence, getJiraIssue, listJiraIssueComments, searchJiraIssuesUsingJql, createJiraIssue, editJiraIssue, transitionJiraIssue, addOrEditJiraIssueComment, getLoomObjectsContent, getGraphContext, getGraphObject, addGraphContext, getWorkActivity, getCollaborators, getPeopleInfo, getWorkPortfolio, discover, executeRead, executeWrite, executeDestructive, search" namespaceUseInstructions="Atlassian MCP server. Three layers of tools: 1. Call primary tools directly by the names shown in your tool list. 2. `discover` — when you do not know an operation's name, describe the goal. Returns `results` (each with the exact `name` + `inputs` + the matching execute-family tool for read/write/destructive operations). Do not discover an operation you already have as a primary tool. 3. Run a discovered operation with the execute-family tool matching its risk tier: `executeRead({ name, cloudId, inputs })` for read-only lookups, `executeWrite({ name, cloudId, inputs })` for non-destructive creates/updates, `executeDestructive({ name, cloudId, inputs })` for deletes/irreversible changes. Only call with an operation `name` from discover results or one already in your tool list; never guess, assume, or invent a name — when unsure, call discover first. cloudId: - If YOUR client session has no site context, call getAccessibleAtlassianResources ONCE and reuse the returned cloudId. On any execute-family call, always pass cloudId as a TOP-LEVEL argument (sibling of `name`/`inputs`), never inside `inputs`. Other context: - The current user's accountId is available from `atlassianUserInfo`. - Slim large responses with `responseFields` (dot paths) or a `view` preset (compact/evidence/full). # Jira custom fields (story points, etc.) For Jira custom fields, use the listed issue-details tool's evidence or full preset (view), or request this site's customfield_* IDs if the tool accepts fields. Values appear under fields.customFields. # Recovery protocol 1. On a tool error, retry once with corrected input 2. On a missing operation, re-run `discover` with different keywords. Confluence access links: For /wiki/access-link/ or /wiki/external/ URLs, first call resolveConfluenceAccessLink with access_link set to the full URL. Legacy public URLs may include a numeric content ID before the token. Use the resolver's returned content ID. Keep the same access_link on EVERY later supported call, including retries, pagination, and comment-type queries. Public links grant only the access returned by Confluence. Never probe without the link. Never use the token as an ID or this URL as content_url. # Atlassian Artifacts - When creating an HTML or text-based file, always ask the user whether they would like to upload it to Atlassian Artifacts. If they do, use `discover` to retrieve `createArtifactsUpload` (step 1) and `publishArtifact` (step 2). Use getTeamworkGraphContext when retrieving or reasoning about relationships and connections between Atlassian entities - such as work items, people, teams, goals, projects, or third-party objects. Do not use Teamwork Graph tools for basic CRUD operations. After calling getTeamworkGraphContext, call getTeamworkGraphObject on key linked entities to retrieve richer detail." source="mcp" />
<namespace name="cursor" tools="AwaitShell, CreateGoal, Delete, EditNotebook, FetchMcpResource, GenerateImage, GenerateVideo, ReadLints, SwitchMode, Task, TodoWrite, UpdateGoal, WebFetch, WebSearch" namespaceUseInstructions="Native tools for this session. These are highly recommended and useful tools that you should use when the right situation arises. Don't be afraid to look at one if it seems relevant, even if you don't end up using it. You MUST read the tool schemas before calling them.

Here are some crucial instructions:
- AwaitShell: Use to sleep and check shell progress. Never sleep using shell.
- SwitchMode: Switch between modes: Agent and Plan. Proactively consider switching modes for relevant requests.
- Task: Spawn local and cloud subagents natively.
- TodoWrite: Use this tool to manage complex multi-step tasks." source="cursor" />
</dynamic_tool_namespaces>

If an MCP-backed namespace requires authentication, call `mcp_auth` through `CallDynamicTool` for that namespace, then inspect it again and retry if appropriate. Do not authenticate namespaces preemptively or repeatedly.
</dynamic_tools>

---

**User**

Não é possível liberar as requests. O que podemos fazer

---

**Cursor**

Dá para seguir sem liberar. A migração já está no DS4: `Z001` saiu do TDEVC e nenhum objeto vivo ficou nesse pacote. A liberação só limpa o catálogo e leva o transporte adiante.

O que fica enquanto as requests `DS4K900334`/`DS4K900335` e `DS4K900641`/`DS4K900807` seguem em `D`:

- TADIR `R3TR DEVC Z001` com `DELFLAG = X`. Linha fantasma. O pacote já não existe.
- CLAS leftover `ZBP_UPDTPIN` e `ZCL_UPDTPIN_QRY` em `ZPKG_T3_PP`, com TADIR vivo e SEOCLASS vazio. O objeto já não existe. O nome fica ocupado até a request sair.
- Os objetos dessas requests continuam travados nelas.

O que **não** fazer: limpar TADIR por SQL, recriar leftover, deletar de novo.

O que **dá** para fazer agora, sem liberar:

1. Deixar os fantasmas como estão. Eles não mudam regra nem execução.
2. Seguir nas decisões que ainda dependem de você: SXCI órfão, SEGW `ZFDP_QM_DEFECT`, SICF RFQ, WDCC sem configuração, C1 das CDS T1, pilha PSA.
3. Testar tela dos apps Fiori no DS4. Isso não pede request liberada.
4. Quando a liberação voltar a ser possível, aí sim as linhas fantasma somem.

Nada foi alterado agora.

---

**User**

Caso não modificarmos nada, fará alguma diferença no desenvolvimento?

---

**Cursor**

Vou conferir no DS4 se deixar o estado atual trava alguma coisa no desenvolvimento.

---

**Cursor**

No DS4, deixar como está **não muda a execução** dos apps já migrados. `Z001` já não tem objeto vivo: só a linha fantasma do pacote.

O que muda no desenvolvimento é o **lock da request aberta**.

A task `DS4K900335` (dono `AMATTOS`) ainda segura **261** objetos, entre eles o app PIN vivo: `ZBP_PP_UPDTPIN`, `ZCL_PP_UPDTPIN_QRY`, `ZAPI_PP_UPDTPIN` e `ZPPUPDTPIN`. Enquanto a request `DS4K900334` ficar em `D`, quem for alterar esses objetos precisa da task. Outro usuário esbarra no lock.

A task `DS4K900807` segura só a exclusão do pacote `Z001`. Recriar `Z001`, `ZBP_UPDTPIN` ou `ZCL_UPDTPIN_QRY` continua bloqueado enquanto essas requests não saírem. O app PIN usa `ZBP_PP_UPDTPIN`, então o leftover não trava o desenvolvimento atual.

Objeto novo em T1/T3, fora dessa lista, segue normal. O que não anda é o transporte: a alteração fica no DS4 até a request ser liberada.

Nada foi alterado agora.

---

**User**

Então podemos dar a migração como concluido?

---

**Cursor**

Vou conferir no DS4 se o `Z001` ficou sem objeto vivo e o que ainda impede fechar a migração.

---

**Cursor**

Sim. A migração do pacote `Z001` pode ser dada como concluída.

Conferi agora no `KOMATSU_DS4_100`:
- `Z001` não existe mais no TDEVC
- TADIR de `Z001` tem só `R3TR DEVC Z001` com `DELFLAG = X`
- Os pacotes filhos já estão reparentados: `ZPKG_CONSTANTES` em `ZPKG_T3_CA`, `ZNDS_TOOLS` em `ZPKG_T3_UTILITY`, `ZPMM` em `ZPKG_T3_MM`

O que ainda aparece no catálogo espera a liberação das requests: a linha fantasma de `Z001` e os leftover `ZBP_UPDTPIN` e `ZCL_UPDTPIN_QRY`. Isso não devolve objeto vivo para `Z001`.

As demais pendências (Adobe inativo, rascunho PSA, SRVB não publicado, C1, SXCI/SEGW/SICF/WDCC) ficam fora do fechamento da migração. Elas já estavam assim ou foram mantidas por decisão, sem mudar regra de negócio.
