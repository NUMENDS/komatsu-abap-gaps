import { McpServer } from "@modelcontextprotocol/server";
  import { z } from "zod";
  import { lstat, readdir, readFile } from "node:fs/promises";
  import path from "node:path";
  import { mkdir, rename, unlink, writeFile } from "node:fs/promises";
  import { createHash, randomUUID } from "node:crypto";
  import { withTaskWriteLock } from "./task-write-lock.js";
  import type { WizardTab, WizardToolResult } from "./wizard-tab.js";
  import { readTowerProgress } from "./apps/control-tower/tower-progress.js";
  import { readPendingChanges } from "./apps/control-tower/tower-commit.js";

  export type FactoryApp = "wizard" | "tower";

  const WAIT_HEARTBEAT_MS = 15_000;
  
  const QuestionSchema = z.object({
    id: z.string(),
    label: z.string(),
    details: z.string().optional(),
    answer: z.string().optional(),
    kind: z.enum(["text", "textarea", "boolean", "select"]).default("textarea"),
    required: z.boolean().default(false),
    options: z.array(z.string()).optional()
  });
  
  const ActionSchema = z.object({
    id: z.string(),
    label: z.string(),
    description: z.string().optional(),
    requiresConfirmation: z.boolean().default(false)
  });

  const JiraCardSchema = z.object({
    key: z.string(),
    summary: z.string(),
    issueType: z.string().optional(),
    status: z.string().optional(),
    assignee: z.string().optional(),
    url: z.string().url().optional()
  });

  const JiraEpicSchema = z.object({
    key: z.string(),
    summary: z.string(),
    issueType: z.string().optional(),
    id: z.string().optional(),
    status: z.string().optional(),
    assignee: z.string().optional(),
    url: z.string().url().optional()
  });

  const ValidationMessageSchema = z.object({
    field: z.string().optional(),
    message: z.string(),
    severity: z.enum(["error", "warning", "info"]).default("error"),
    blocking: z.boolean().default(true),
    source: z.string().optional()
  });

  const FindingSchema = z.object({
    label: z.string(),
    value: z.string().optional(),
    status: z.enum(["confirmed", "missing", "uncertain"]),
    source: z.string().optional()
  });
  
  /*
   * Este objeto vem do agente, que consulta AGENTS.md e o estado real
   * do factory_orchestrator. O frontend só apresenta esses dados.
   */
  const WorkflowContextSchema = z.object({
    summary: z.string().optional(),
    currentStage: z.string().optional(),
    phase: z.enum(["documents", "analysis", "plan_review", "execution"]).optional(),
    dependencies: z.array(z.string()).default([]),
    questions: z.array(QuestionSchema).default([]),
    availableActions: z.array(ActionSchema).default([]),
    jiraCards: z.array(JiraCardSchema).optional(),
    jiraEpics: z.array(JiraEpicSchema).optional(),
    jiraLookup: z.object({
      query: z.string(),
      key: z.string().optional(),
      summary: z.string().optional(),
      issueType: z.string().optional(),
      id: z.string().optional(),
      status: z.string().optional(),
      assignee: z.string().optional(),
      url: z.string().url().optional(),
      error: z.string().optional()
    }).optional(),
    validationMessages: z.array(ValidationMessageSchema).default([]),
    findings: z.array(FindingSchema).default([]),
    planMarkdown: z.string().optional(),
    planPath: z.string().optional(),
    planApproved: z.boolean().optional(),
    answers: z.record(z.string(), z.string()).optional()
  });
  
  const OpenWizardSchema = z.object({
    mode: z.enum(["new", "continue"]).default("new"),
    intakeOnly: z.boolean().optional(),
    controlTowerUrl: z.url().refine(isLocalTabUrl).optional(),
    gapId: z.string().optional(),
    workflow: WorkflowContextSchema.optional()
  });

  function isLocalTabUrl(value: string): boolean {
    if (!URL.canParse(value)) return false;
    const url = new URL(value);
    return url.protocol === "http:" && ["127.0.0.1", "localhost"].includes(url.hostname) && !url.username && !url.password;
  }

  const LoadGapContextSchema = z.object({
    gapId: z.string().min(1)
  });

  const TowerActionSchema = z.discriminatedUnion("action", [
    LoadGapContextSchema.extend({ action: z.literal("approve_development_plan"), explicitApproval: z.literal(true), revision: z.string().length(64) }),
    LoadGapContextSchema.extend({ action: z.literal("request_plan_changes"), requestedChanges: z.string().trim().min(1).max(4000), revision: z.string().length(64) }),
    LoadGapContextSchema.extend({ action: z.literal("submit_analysis_answers"), answers: z.record(z.string().min(1).max(100), z.string().max(10000)) })
  ]);

  const TowerCommitSchema = z.discriminatedUnion("scope", [
    z.object({ scope: z.literal("gaps"), gapIds: z.array(z.string().min(1)).min(1).max(100) }),
    z.object({ scope: z.literal("all") })
  ]);

  function planRevision(markdown: string): string {
    return createHash("sha256").update(markdown).digest("hex");
  }

  function tabResult<T>(data: T): WizardToolResult {
    return { content: [], structuredContent: data };
  }

  const WaitMessageSchema = z.object({
    timeoutSeconds: z.number().int().min(10).max(3600).default(240)
  });

  function isTowerCloseMessage(message: string): boolean {
    try {
      const event = JSON.parse(message);
      return event?.type === "komatsu_control_tower_submission" && event?.action === "close";
    } catch {
      return false;
    }
  }

  const TASKS_FILE = "tarefas.json";

  const TaskStatusSchema = z.enum(["pendente", "em_andamento", "aguardando_confirmacao", "validando", "concluido", "bloqueado"]);

  const TaskObjectSchema = z.object({
    type: z.string().min(1).max(40),
    name: z.string().min(1).max(120),
    action: z.enum(["create", "change", "read"]).default("create"),
    package: z.string().max(40).optional(),
    description: z.string().max(500).optional()
  });

  /*
   * Guia gravado na análise para a IA executar a tarefa sem reler o
   * ambiente. Tudo aqui precisa ser rastreável à spec, ao plano ou à
   * leitura já feita pelo factory_orchestrator.
   */
  const TaskGuideSchema = z.object({
    goal: z.string().min(1).max(1000),
    steps: z.array(z.string().min(1).max(600)).min(1).max(30),
    objects: z.array(TaskObjectSchema).max(30).default([]),
    references: z.array(z.string().min(1).max(300)).max(20).default([]),
    constraints: z.array(z.string().min(1).max(400)).max(20).default([]),
    acceptance: z.array(z.string().min(1).max(400)).min(1).max(20),
    tools: z.array(z.string().min(1).max(60)).max(20).default([])
  });

  const GapTaskSchema = z.object({
    id: z.string().min(1).max(20),
    title: z.string().min(1).max(200),
    status: TaskStatusSchema.default("pendente"),
    execution: z.enum(["auto", "manual"]).default("manual"),
    detail: z.string().max(1000).optional(),
    evidence: z.string().max(500).optional(),
    dependsOn: z.array(z.string().min(1).max(20)).max(20).optional(),
    guide: TaskGuideSchema.optional(),
    verification: z.array(z.string().min(1).max(400)).max(20).optional()
  }).refine(
    (task) => task.execution === "manual" || Boolean(task.guide),
    { message: "Tarefa com execution=auto exige guide." }
  );

  // Campos gravados só pelas ações da aba; o agente não consegue enviá-los.
  const StoredTaskSchema = z.object({
    id: z.string(),
    title: z.string(),
    status: TaskStatusSchema.catch("pendente"),
    execution: z.enum(["auto", "manual"]).catch("manual"),
    detail: z.string().optional(),
    evidence: z.string().optional(),
    dependsOn: z.union([z.array(z.string()), z.string().transform((id) => [id])]).optional(),
    guide: TaskGuideSchema.optional().catch(undefined),
    verification: z.union([z.array(z.string()), z.string().transform((step) => [step])]).optional().catch(undefined),
    development_requested_at: z.string().optional(),
    validation_requested_at: z.string().optional(),
    adjustment_requested_at: z.string().optional(),
    adjustment_note: z.string().optional(),
    confirmed_at: z.string().optional(),
    confirmed_by: z.string().optional()
  });

  type GapTask = z.infer<typeof StoredTaskSchema>;

  const GapTasksContextSchema = z.object({
    sap_system: z.string().max(60).optional(),
    transport_request: z.string().max(20).optional(),
    package: z.string().max(40).optional(),
    notes: z.array(z.string().min(1).max(400)).max(20).optional()
  });

  type GapTasksContext = z.infer<typeof GapTasksContextSchema>;

  const SaveGapTasksSchema = z.object({
    gapId: z.string().min(1),
    mode: z.enum(["replace", "update"]),
    planSource: z.string().max(300).optional(),
    context: GapTasksContextSchema.optional(),
    stages: z.record(z.string().regex(/^\d+$/), z.array(GapTaskSchema).max(60)).optional(),
    updates: z.array(z.object({
      id: z.string().min(1).max(20),
      status: TaskStatusSchema.exclude(["validando"]),
      detail: z.string().max(1000).optional(),
      evidence: z.string().max(500).optional()
    })).max(200).optional()
  }).refine(
    (input) => input.mode === "replace" ? Boolean(input.stages && Object.keys(input.stages).length) : Boolean(input.updates?.length),
    { message: "mode=replace exige stages; mode=update exige updates." }
  );

  const TaskActionSchema = z.object({
    gapId: z.string().min(1),
    taskId: z.string().min(1).max(20)
  });

  const TaskAdjustmentSchema = TaskActionSchema.extend({
    note: z.string().trim().min(1).max(2000)
  });

  function parseTasksFile(raw: unknown): Record<string, GapTask[]> {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
    const stages = (raw as { stages?: unknown }).stages;
    if (!stages || typeof stages !== "object" || Array.isArray(stages)) return {};
    return Object.fromEntries(Object.entries(stages as Record<string, unknown>).map(([stage, tasks]) => [
      stage,
      Array.isArray(tasks)
        ? tasks.flatMap((task) => {
            const parsed = StoredTaskSchema.safeParse(task);
            return parsed.success ? [parsed.data] : [];
          })
        : []
    ]));
  }

  function parseTasksContext(raw: unknown): GapTasksContext {
    const context = raw && typeof raw === "object" ? (raw as { context?: unknown }).context : undefined;
    const parsed = GapTasksContextSchema.safeParse(context ?? {});
    return parsed.success ? parsed.data : {};
  }
  
  type GapSummary = {
    gapId: string;
    slug: string;
    relativePath: string;
    status: string | null;
    updatedAt: string | null;
    jiraStoryCount: number | null;
    currentStage: number | null;
    gateBlockers: string[];
    humanReason: string | null;
    gatePassed: boolean | null;
    specPath: string | null;
    jiraEpic: {
      key: string;
      summary: string | null;
      url: string | null;
    } | null;
    planMarkdown: string | null;
    planApproved: boolean | null;
    specAnswers: Record<string, string>;
    analysisQuestions: Array<{
      id: string;
      label: string;
      details?: string;
      answer?: string;
      kind: "textarea";
      required: boolean;
    }>;
    stages: Array<{
      number: string;
      name: string;
      status: string;
      tasks: GapTask[];
    }>;
    documents: string[];
  };
  
  async function listFiles(
    directory: string,
    relativeTo: string,
    depth = 0
  ): Promise<string[]> {
    if (depth > 4) return [];
  
    let entries;
  
    try {
      entries = await readdir(directory, { withFileTypes: true });
    } catch {
      return [];
    }
  
    const files: string[] = [];
  
    for (const entry of entries) {
      // Não segue links simbólicos durante o inventário.
      if (entry.isSymbolicLink() || entry.name.startsWith(".")) continue;
  
      const absolutePath = path.join(directory, entry.name);
  
      if (entry.isFile()) {
        files.push(
          path.relative(relativeTo, absolutePath).split(path.sep).join("/")
        );
      } else if (entry.isDirectory()) {
        files.push(...await listFiles(absolutePath, relativeTo, depth + 1));
      }
    }
  
    return files.sort();
  }

  async function readIfExists(filePath: string): Promise<string> {
    try {
      return await readFile(filePath, "utf8");
    } catch {
      return "";
    }
  }

  function parseQuestionSections(markdown: string): Array<{
    id: string;
    label: string;
    details: string;
    required: boolean;
  }> {
    const headings = Array.from(markdown.matchAll(/^##\s+Q(\d+)\s*[—–:-]\s*(.+)$/gim));
    return headings.map((heading, index) => {
      const start = (heading.index ?? 0) + heading[0].length;
      const end = headings[index + 1]?.index ?? markdown.length;
      const details = markdown.slice(start, end).trim();
      return {
        id: `q${heading[1]}`,
        label: heading[2].trim(),
        details,
        required: /Decisão necessária/i.test(details)
      };
    });
  }

  function parseQuestionAnswers(markdown: string): Record<string, string> {
    const headings = Array.from(markdown.matchAll(/^##\s+Q(\d+)(?:\s*[—–:-]\s*.*)?$/gim));
    return Object.fromEntries(headings.map((heading, index) => {
      const start = (heading.index ?? 0) + heading[0].length;
      const end = headings[index + 1]?.index ?? markdown.length;
      return [`q${heading[1]}`, markdown.slice(start, end).trim()];
    }).filter(([, answer]) => Boolean(answer)));
  }
  
  async function readGapSummary(
    workspaceRoot: string,
    projectsDirectory: string,
    directoryName: string,
    includePlan = false,
    overviewOnly = false
  ): Promise<GapSummary | null> {
    const gapDirectory = path.join(projectsDirectory, directoryName);
    const gapJsonPath = path.join(gapDirectory, "gap.json");
  
    let gapJson: Record<string, unknown>;
  
    try {
      gapJson = JSON.parse(await readFile(gapJsonPath, "utf8"));
    } catch {
      return null;
    }
  
    const rawSpecAnswers = gapJson.spec_answers;
    const jsonAnswers = rawSpecAnswers && typeof rawSpecAnswers === "object" && !Array.isArray(rawSpecAnswers)
      ? Object.fromEntries(Object.entries(rawSpecAnswers as Record<string, unknown>).filter((entry): entry is [string, string] => typeof entry[1] === "string"))
      : {};
    const analysisDirectory = path.join(gapDirectory, "01_analise");
    const [questionsMarkdown, answersMarkdown] = overviewOnly ? ["", ""] : await Promise.all([
      readIfExists(path.join(analysisDirectory, "perguntas.md")),
      readIfExists(path.join(analysisDirectory, "respostas.md"))
    ]);
    const parsedQuestions = parseQuestionSections(questionsMarkdown);
    const questionAnswers = parseQuestionAnswers(answersMarkdown);
    const specAnswers = { ...jsonAnswers, ...questionAnswers };
    const analysisQuestions = parsedQuestions.map((question) => ({
      ...question,
      answer: specAnswers[question.id],
      kind: "textarea" as const
    }));
    let stageTasks: Record<string, GapTask[]> = {};
    try {
      stageTasks = parseTasksFile(JSON.parse(await readFile(path.join(gapDirectory, TASKS_FILE), "utf8")));
    } catch {
      // As tarefas só existem depois do aceite do plano.
    }
    const rawStages = gapJson.stages;
    const currentStage = typeof gapJson.current_stage === "number" ? gapJson.current_stage : null;
    const formalStage = currentStage === null
      ? undefined
      : (rawStages as Record<string, { gate?: { blockers?: unknown; passed?: unknown } }> | null | undefined)?.[currentStage];
    const rawBlockers = formalStage?.gate?.blockers;
    const gateBlockers = Array.isArray(rawBlockers)
      ? rawBlockers.filter((entry): entry is string => typeof entry === "string" && Boolean(entry.trim()))
      : [];
    const stages =
      rawStages && typeof rawStages === "object"
        ? Object.entries(rawStages as Record<string, unknown>).map(
            ([number, value]) => {
              const stage =
                value && typeof value === "object"
                  ? value as Record<string, unknown>
                  : {};
  
              return {
                number,
                name: String(stage.name ?? `Etapa ${number}`),
                status: String(stage.status ?? "desconhecido"),
                tasks: stageTasks[number] ?? []
              };
            }
          )
        : [];
  
    const documents = overviewOnly ? [] : await listFiles(gapDirectory, workspaceRoot);
    const jiraReferencePath = path.join(gapDirectory, "jira-reference.json");
    let jiraEpic: GapSummary["jiraEpic"] = null;
    let planApproved: boolean | null = gapJson.status === "respostas_registradas_plano_nao_aprovado" ? false : null;
    let jiraStoryCount: number | null = null;

    try {
      const reference = JSON.parse(await readFile(jiraReferencePath, "utf8")) as {
        jira?: { epic_key?: unknown; base_url?: unknown };
        plan?: { approved?: unknown };
        stories?: unknown;
      };
      if (Array.isArray(reference.stories)) jiraStoryCount = reference.stories.length;
      const key = reference.jira?.epic_key;
      if (typeof reference.plan?.approved === "boolean") {
        planApproved = reference.plan.approved;
      }
      if (typeof key === "string" && key.trim()) {
        const baseUrl = typeof reference.jira?.base_url === "string"
          ? reference.jira.base_url.replace(/\/$/, "")
          : null;
        jiraEpic = {
          key,
          summary: null,
          url: baseUrl ? `${baseUrl}/browse/${encodeURIComponent(key)}` : null
        };
      }
    } catch {
      // GAPs sem referência Jira continuam selecionáveis.
    }

    let planMarkdown: string | null = null;
    if (includePlan) {
      const planPath = path.join(gapDirectory, "01_analise", "DEVELOPMENT_PLAN.md");
      try {
        planMarkdown = await readFile(planPath, "utf8");
      } catch {
        // Plano ainda não gerado.
      }
    }
  
    return {
      gapId: String(gapJson.gap_id ?? directoryName.split("__")[0]),
      slug: String(gapJson.slug ?? directoryName.split("__").slice(1).join("__")),
      relativePath: path
        .relative(workspaceRoot, gapDirectory)
        .split(path.sep)
        .join("/"),
      status: typeof gapJson.status === "string" ? gapJson.status : null,
      updatedAt: typeof gapJson.updated_at === "string" ? gapJson.updated_at : null,
      jiraStoryCount,
      currentStage,
      gateBlockers,
      gatePassed: typeof formalStage?.gate?.passed === "boolean" ? formalStage.gate.passed : null,
      humanReason: gapJson.needs_human === true && typeof gapJson.needs_human_reason === "string" ? gapJson.needs_human_reason : null,
      specPath: typeof gapJson.spec_path === "string" ? gapJson.spec_path : null,
      jiraEpic,
      planMarkdown,
      planApproved,
      specAnswers,
      analysisQuestions,
      stages: stages.sort((a, b) => Number(a.number) - Number(b.number)),
      documents
    };
  }
  
  async function discoverGaps(workspaceRoot: string, overviewOnly = false): Promise<GapSummary[]> {
    const projectsDirectory = path.join(
      workspaceRoot,
      "KOMATSU",
      "projetos"
    );
  
    let entries;
  
    try {
      entries = await readdir(projectsDirectory, { withFileTypes: true });
    } catch {
      return [];
    }
  
    const gaps: GapSummary[] = [];
  
    for (const entry of entries) {
      if (
        !entry.isDirectory() ||
        entry.isSymbolicLink() ||
        !entry.name.includes("__")
      ) {
        continue;
      }
  
      const gap = await readGapSummary(
        workspaceRoot,
        projectsDirectory,
        entry.name,
        false,
        overviewOnly
      );
  
      if (gap) gaps.push(gap);
    }
  
    return gaps.sort((a, b) => a.gapId.localeCompare(b.gapId));
  }

  const MAX_FILE_BYTES = 10 * 1024 * 1024;
  const MAX_TOTAL_BYTES = 25 * 1024 * 1024;
  
  const UploadedFileSchema = z.object({
    name: z.string().min(1).max(255),
    mimeType: z.string().max(150).default("application/octet-stream"),
    base64: z.string().min(1).max(15_000_000),
    primary: z.boolean().default(false),
    role: z.enum([
      "functional_spec",
      "technical_spec",
      "supporting"
    ]).default("supporting")    
  });
  
  const StageDocumentsSchema = z.object({
    intent: z.enum(["intake", "replacement"]).default("intake"),
    files: z.array(UploadedFileSchema).min(1).max(10)
  });

  const SaveJiraReferenceSchema = z.object({
    gapId: z.string().min(1),
    epicKey: z.string().regex(/^[A-Z][A-Z0-9_]*-\d+$/i),
    epicId: z.string().optional(),
    summary: z.string().optional(),
    url: z.string().url().optional(),
    issueType: z.string()
  });
  
  const ALLOWED_EXTENSIONS = new Set([
    ".docx",
    ".pdf",
    ".xlsx",
    ".csv",
    ".tsv",
    ".md",
    ".txt",
    ".png",
    ".jpg",
    ".jpeg"
  ]);
  
  function sanitizeFileName(input: string): string {
    const normalized = input.replaceAll("\\", "/");
    const baseName = normalized.split("/").pop() ?? "";
    const safeName = baseName
      .replace(/[<>:"|?*\u0000-\u001F]/g, "_")
      .trim();
  
    if (!safeName || safeName === "." || safeName === "..") {
      throw new Error("Nome de arquivo inválido.");
    }
  
    const extension = path.extname(safeName).toLowerCase();
  
    if (!ALLOWED_EXTENSIONS.has(extension)) {
      throw new Error(`Tipo de arquivo não permitido: ${extension || "sem extensão"}`);
    }
  
    return safeName;
  }  
  
  export function createServer(workspaceRoot: string, tab: WizardTab, app: FactoryApp): McpServer {
    const resolvedWorkspaceRoot = path.resolve(workspaceRoot);
  
    const isTower = app === "tower";
    const appName = isTower ? "Control Tower" : "Factory Wizard";
    const waitTool = isTower ? "wait_control_tower_message" : "wait_factory_wizard_message";
    const saveTasksTool = isTower ? "save_control_tower_gap_tasks" : "save_factory_gap_tasks";

    const server = new McpServer({
      name: "Komatsu " + appName,
      version: "0.1.0"
    });
    function serializeTaskWrite(gapId: string, write: () => Promise<WizardToolResult>): Promise<WizardToolResult> {
      return withTaskWriteLock(resolvedWorkspaceRoot, gapId, write);
    }

    if (isTower) server.registerTool(
      "open_factory_control_tower",
      {
        title: "Abrir Control Tower",
        description: "Abre ou atualiza a Control Tower de GAPs. Se a aba não estiver conectada, abra controlTower.url no navegador do Cursor. Depois aguarde ações com wait_control_tower_message.",
        inputSchema: z.object({ gapId: z.string().min(1).optional() }),
        annotations: { readOnlyHint: true }
      },
      async ({ gapId }) => {
        tab.refreshControlTower(gapId);
        const controlTower = tab.controlTower;
        if (gapId && !controlTower.connected) {
          const url = new URL(controlTower.url);
          url.searchParams.set("gap", gapId);
          controlTower.url = url.href;
        }
        const result = { controlTower };
        return { content: [{ type: "text", text: JSON.stringify(result) }], structuredContent: result };
      }
    );
  
    if (!isTower) server.registerTool(
      "open_factory_wizard",
      {
        title: "Abrir Factory Wizard",
        description:
          "Atualiza a aba do Factory Wizard (fora do chat) com os GAPs e documentos presentes no workspace. " +
          "O status, as perguntas e as ações do fluxo são fornecidos pelo agente. " +
          "Se o retorno indicar wizardTab.connected=false, abra wizardTab.url com browser_navigate " +
          "(newTab: true, position: \"side\"). Em seguida chame wait_factory_wizard_message para receber a próxima ação do usuário.",
        inputSchema: OpenWizardSchema,
        annotations: {
          readOnlyHint: true
        }
      },
      async ({ mode, intakeOnly, controlTowerUrl, gapId, workflow }) => {
        let gaps = await discoverGaps(resolvedWorkspaceRoot);
        // `new` is the explicit entry point used by /gap-init: always begin at
        // the choice screen, even if the chat happens to mention an open GAP.
        // A GAP is selected only when the caller explicitly resumes it.
        const selectedGap =
          mode === "continue" && gapId && gaps.some((gap) => gap.gapId === gapId)
            ? gapId
            : null;

        if (selectedGap) {
          const selectedSummary = gaps.find((gap) => gap.gapId === selectedGap);
          if (selectedSummary) {
            const selectedDirectory = path.basename(selectedSummary.relativePath);
            const detailedSummary = await readGapSummary(
              resolvedWorkspaceRoot,
              path.join(resolvedWorkspaceRoot, "KOMATSU", "projetos"),
              selectedDirectory,
              true
            );
            if (detailedSummary) {
              gaps = gaps.map((gap) => gap.gapId === selectedGap ? detailedSummary : gap);
            }
          }
        }
      
        const selectedSummary = selectedGap
          ? gaps.find((gap) => gap.gapId === selectedGap)
          : undefined;
        const workflowState = {
          dependencies: [],
          questions: [],
          availableActions: [],
          ...workflow,
          answers: {
            ...selectedSummary?.specAnswers,
            ...workflow?.answers
          },
          planMarkdown: workflow?.planMarkdown ?? selectedSummary?.planMarkdown ?? undefined,
          planApproved: workflow?.planApproved ?? selectedSummary?.planApproved ?? undefined
        };

        const state = {
          mode,
          intakeOnly,
          controlTowerUrl,
          gaps,
          selectedGapId: selectedGap,
          tasksRefresh: false,
          workflow: workflowState
        };

        tab.publish({
          content: [{ type: "text", text: JSON.stringify(state, null, 2) }],
          structuredContent: state
        });
        const wizardTab = { url: tab.url, connected: tab.connected };

        return {
          content: [
            {
              type: "text" as const,
              text: JSON.stringify({ wizardTab, ...state }, null, 2)
            }
          ],
          structuredContent: { wizardTab, ...state }
        };
      },
    );

    server.registerTool(
      waitTool,
      {
        title: "Aguardar ação na aba · " + appName,
        description:
          "Aguarda a próxima ação do usuário na aba " + appName + " e a devolve ao chat. " +
          "Processe a mensagem conforme o comando que abriu a sessão e AGENTS.md. Atualize a interface em uso e retome a espera indicada no comando. " +
          "Se retornar status=no_message, chame de novo para continuar aguardando.",
        inputSchema: WaitMessageSchema,
        annotations: { readOnlyHint: true }
      },
      async ({ timeoutSeconds }, ctx) => {
        const progressToken = ctx.mcpReq._meta?.progressToken;
        let beats = 0;
        const heartbeat = progressToken === undefined
          ? undefined
          : setInterval(() => {
              void ctx.mcpReq.notify({
                method: "notifications/progress",
                params: { progressToken, progress: ++beats, message: "Aguardando ação na aba · " + appName }
              }).catch(() => undefined);
            }, WAIT_HEARTBEAT_MS);

        let message: string | null;
        try {
          message = await tab.waitForMessage(timeoutSeconds * 1000, ctx.mcpReq.signal);
        } finally {
          clearInterval(heartbeat);
        }

        if (message === null) {
          return {
            content: [{
              type: "text" as const,
              text: JSON.stringify({
                status: "no_message",
                ...(isTower ? { controlTower: tab.controlTower } : { wizardTab: { url: tab.url, connected: tab.connected } }),
                instruction: "Nenhuma ação no período. Reabra a aba se desconectada e retome a espera com " + waitTool + "."
              }, null, 2)
            }]
          };
        }

        if (isTower && isTowerCloseMessage(message)) {
          return {
            content: [{
              type: "text" as const,
              text: JSON.stringify({
                status: "closed",
                instruction: "A sessão da Control Tower foi encerrada pelo usuário. Finalize a espera e não reabra a aba."
              })
            }]
          };
        }

        return {
          content: [{
            type: "text" as const,
            text: `${message}\n\n---\nAção recebida da interface local. Atualize a interface em uso e volte a aguardar conforme o comando que abriu o fluxo.`
          }]
        };
      }
    );

    async function findGap(gapId: string, gaps: GapSummary[]): Promise<GapSummary> {
        const matches = gaps.filter((gap) => gap.gapId === gapId);
        if (matches.length !== 1) {
          throw new Error(`Não foi possível localizar um único GAP para ${gapId}.`);
        }

        const summary = await readGapSummary(
          resolvedWorkspaceRoot,
          path.join(resolvedWorkspaceRoot, "KOMATSU", "projetos"),
          path.basename(matches[0].relativePath),
          true
        );
        if (!summary) throw new Error(`Não foi possível ler os artefatos de ${gapId}.`);
        return summary;
    }

    async function loadGapContext({ gapId }: z.infer<typeof LoadGapContextSchema>): Promise<WizardToolResult> {
        const gaps = await discoverGaps(resolvedWorkspaceRoot);
        const summary = await findGap(gapId, gaps);
        const detailedGaps = gaps.map((gap) => gap.gapId === gapId ? summary : gap);
        const currentStage = summary.currentStage ?? 1;
        const phase = currentStage > 1
          ? "execution"
          : summary.analysisQuestions.length || Object.keys(summary.specAnswers).length
            ? "analysis"
            : summary.planMarkdown
              ? "plan_review"
              : "documents";
        const state = {
          mode: "continue" as const,
          gaps: detailedGaps,
          selectedGapId: gapId,
          workflow: {
            currentStage: String(currentStage),
            phase,
            dependencies: [],
            questions: summary.analysisQuestions,
            availableActions: [],
            validationMessages: [],
            findings: [],
            answers: summary.specAnswers,
            planMarkdown: summary.planMarkdown ?? undefined,
            planApproved: summary.planApproved ?? undefined
          }
        };

        return {
          content: [{ type: "text" as const, text: JSON.stringify(state, null, 2) }],
          structuredContent: state
        };
    }

    async function stageDocuments({ files, intent }: z.infer<typeof StageDocumentsSchema>): Promise<WizardToolResult> {
        const primaryFiles = files.filter((file) => file.primary);

        if (intent === "intake" && primaryFiles.length !== 1) {
          throw new Error("Envie exatamente uma especificação funcional principal.");
        }

        if (intent === "replacement" && primaryFiles.length > 1) {
          throw new Error("Na substituição, selecione no máximo uma especificação funcional.");
        }
    
        const uploadId = randomUUID();
        const stagingDirectory = path.join(
          resolvedWorkspaceRoot,
          "KOMATSU",
          "EF",
          ".factory-wizard-staging",
          uploadId
        );
    
        await mkdir(stagingDirectory, { recursive: true });
    
        let totalBytes = 0;
        const savedFiles: Array<{
          name: string;
          relativePath: string;
          sizeBytes: number;
          mimeType: string;
          primary: boolean;
          role: "functional_spec" | "technical_spec" | "supporting";
        }> = [];
    
        for (const file of files) {
          const safeName = sanitizeFileName(file.name);
          const extension = path.extname(safeName).toLowerCase();

          if (
            file.role !== "supporting" &&
            ![".docx", ".pdf"].includes(extension)
          ) {
            throw new Error(
              `${safeName}: especificações funcionais e técnicas devem estar em DOCX ou PDF.`
            );
          }
    
          if (!/^[A-Za-z0-9+/]*={0,2}$/.test(file.base64)) {
            throw new Error(`Conteúdo inválido no arquivo ${safeName}.`);
          }
    
          const bytes = Buffer.from(file.base64, "base64");
    
          if (bytes.length === 0 || bytes.length > MAX_FILE_BYTES) {
            throw new Error(
              `${safeName} está vazio ou ultrapassa o limite de 10 MB.`
            );
          }
    
          if (bytes.toString("base64") !== file.base64) {
            throw new Error(`Codificação Base64 inválida no arquivo ${safeName}.`);
          }
    
          totalBytes += bytes.length;
    
          if (totalBytes > MAX_TOTAL_BYTES) {
            throw new Error("O tamanho total dos arquivos ultrapassa 25 MB.");
          }
    
          const destination = path.join(stagingDirectory, safeName);
          await writeFile(destination, bytes, { flag: "wx" });
    
          savedFiles.push({
            name: safeName,
            relativePath: path
              .relative(resolvedWorkspaceRoot, destination)
              .split(path.sep)
              .join("/"),
            sizeBytes: bytes.length,
            mimeType: file.mimeType,
            primary: file.primary,
            role: file.role
          });
        }
    
        const receipt = {
          uploadId,
          intent,
          primarySpecPath: savedFiles.find((file) => file.primary)?.relativePath,
          files: savedFiles
        };
    
        return {
          content: [
            {
              type: "text" as const,
              text: JSON.stringify(receipt, null, 2)
            }
          ],
          structuredContent: receipt
        };
    }

    if (!isTower) server.registerTool(
      "save_factory_jira_reference",
      {
        title: "Salvar referência do épico no GAP",
        description:
          "Registra em jira-reference.json o épico confirmado e escolhido pelo usuário. Não altera o Jira.",
        inputSchema: SaveJiraReferenceSchema
      },
      (args) => saveJiraReference(args)
    );

    server.registerTool(
      saveTasksTool,
      {
        title: "Salvar tarefas das etapas do GAP",
        description:
          `Grava em ${TASKS_FILE} (pasta do GAP) as tarefas micro de cada etapa do factory_orchestrator, exibidas na tela Etapas GAP. ` +
          "mode=replace: depois do aceite do plano, envia context (sistema, request, pacote) e stages { \"<número da etapa>\": [tarefas] }; substitui só as etapas enviadas. " +
          "Cada tarefa informa execution: auto (a IA executa só com as tools do MCP ABAP) ou manual (exige pessoa, SAP GUI, decisão ou sistema externo). " +
          "Tarefa auto exige guide { goal, steps, objects, references, constraints, acceptance, tools } com o contexto já levantado na análise, para a IA desenvolver sem reler o ambiente; dependsOn lista IDs que precisam estar confirmados antes. " +
          "Tarefa manual pode trazer verification: o que ler no SAP para validar que foi feita. " +
          "mode=update: envia updates [{ id, status, evidence?, detail? }] com status pendente, em_andamento, aguardando_confirmacao, bloqueado ou concluido. " +
          "Ao entregar uma tarefa auto, use aguardando_confirmacao com evidence: o usuário analisa e confirma na aba. " +
          "concluido só é aceito para tarefa em validando (o usuário confirmou uma tarefa manual e pediu a validação no SAP), sempre com evidence do que foi lido. " +
          "Não altera gap.json, o SAP nem o Jira.",
        inputSchema: SaveGapTasksSchema
      },
      (args) => serializeTaskWrite(args.gapId, () => saveGapTasks(args))
    );

    tab.setToolHandler(async (name, args) => {
      if (isTower && name === "list_control_tower_gaps") {
        const gaps = await discoverGaps(resolvedWorkspaceRoot, true);
        return tabResult(await Promise.all(gaps.map(async (summary) => {
          const { stages, specAnswers, analysisQuestions, documents, planMarkdown, ...gap } = summary;
          return {
            ...gap,
            stages: stages.map(({ number, name, status }) => ({ number, name, status })),
            hasTasks: stages.some((stage) => stage.tasks.length > 0),
            progress: await readTowerProgress(path.join(resolvedWorkspaceRoot, gap.relativePath), summary)
          };
        })));
      }
      if (isTower && name === "load_control_tower_gap") {
        const { gapId } = LoadGapContextSchema.parse(args);
        const gap = await findGap(gapId, await discoverGaps(resolvedWorkspaceRoot, true));
        const progress = await readTowerProgress(path.join(resolvedWorkspaceRoot, gap.relativePath), gap);
        return tabResult({ ...gap, progress, revision: gap.planMarkdown ? planRevision(gap.planMarkdown) : null });
      }
      if (isTower && name === "submit_control_tower_action") return submitTowerAction(TowerActionSchema.parse(args));
      if (isTower && name === "list_control_tower_changes") {
        return tabResult(await readPendingChanges(resolvedWorkspaceRoot, await discoverGaps(resolvedWorkspaceRoot, true)));
      }
      if (isTower && name === "request_control_tower_commit") return requestTowerCommit(TowerCommitSchema.parse(args));
      if (!isTower && name === "load_factory_gap_context") return loadGapContext(LoadGapContextSchema.parse(args));
      if (!isTower && name === "stage_factory_documents") return stageDocuments(StageDocumentsSchema.parse(args));
      if (!isTower && name === "save_factory_jira_reference") return saveJiraReference(SaveJiraReferenceSchema.parse(args));
      // Só a aba chama estas ações: são elas que registram a decisão do usuário.
      if (name === "request_factory_task_development") {
        const input = TaskActionSchema.parse(args);
        return serializeTaskWrite(input.gapId, () => requestTaskDevelopment(input));
      }
      if (name === "request_factory_task_adjustment") {
        const input = TaskAdjustmentSchema.parse(args);
        return serializeTaskWrite(input.gapId, () => requestTaskAdjustment(input));
      }
      if (name === "confirm_factory_gap_task") {
        const input = TaskActionSchema.parse(args);
        return serializeTaskWrite(input.gapId, () => confirmTask(input));
      }
      throw new Error(`Tool não disponível nesta aba: ${name}`);
    });

    async function submitTowerAction(input: z.infer<typeof TowerActionSchema>): Promise<WizardToolResult> {
      const gap = await findGap(input.gapId, await discoverGaps(resolvedWorkspaceRoot, true));
      if (input.action !== "submit_analysis_answers") {
        if (!gap.planMarkdown || planRevision(gap.planMarkdown) !== input.revision) {
          throw new Error("O plano mudou desde que foi aberto. Atualize o GAP e revise a versão atual.");
        }
        if (input.action === "approve_development_plan" && gap.planApproved) {
          throw new Error("Este plano já foi aprovado.");
        }
      }
      tab.pushMessage(JSON.stringify({
        type: "komatsu_control_tower_submission",
        ...input,
        planPath: "01_analise/DEVELOPMENT_PLAN.md"
      }, null, 2));
      return tabResult({ accepted: true });
    }

    async function requestTowerCommit(input: z.infer<typeof TowerCommitSchema>): Promise<WizardToolResult> {
      let gaps: Array<{ gapId: string; gapPath: string }> = [];
      if (input.scope === "gaps") {
        const known = await discoverGaps(resolvedWorkspaceRoot, true);
        gaps = [...new Set(input.gapIds)].map((gapId) => {
          const matches = known.filter((gap) => gap.gapId === gapId);
          if (matches.length !== 1) throw new Error(`Não foi possível localizar um único GAP para ${gapId}.`);
          return { gapId, gapPath: matches[0].relativePath };
        });
      }
      tab.pushMessage(JSON.stringify({
        type: "komatsu_control_tower_submission",
        action: "commit",
        scope: input.scope,
        skill: ".cursor/skills/adeus/SKILL.md",
        ...(input.scope === "gaps" ? { gaps } : {})
      }, null, 2));
      return tabResult({ accepted: true });
    }

    async function saveJiraReference({ gapId, epicKey, epicId, summary, url, issueType }: z.infer<typeof SaveJiraReferenceSchema>): Promise<WizardToolResult> {
        if (!["epic", "épico"].includes(issueType.trim().toLocaleLowerCase("pt-BR"))) {
          throw new Error("A referência só pode ser salva quando o Jira confirmar que o item é um Epic/Épico.");
        }

        const gaps = await discoverGaps(resolvedWorkspaceRoot);
        const matches = gaps.filter((gap) => gap.gapId === gapId);
        if (matches.length !== 1) {
          throw new Error(`Não foi possível localizar um único GAP existente para ${gapId}. Nenhum arquivo foi alterado.`);
        }

        const projectsDirectory = path.join(resolvedWorkspaceRoot, "KOMATSU", "projetos");
        const gapDirectory = path.resolve(projectsDirectory, path.basename(matches[0].relativePath));
        const projectsPrefix = `${path.resolve(projectsDirectory)}${path.sep}`;
        if (!gapDirectory.startsWith(projectsPrefix)) {
          throw new Error("O caminho do GAP está fora de KOMATSU/projetos.");
        }

        const referencePath = path.join(gapDirectory, "jira-reference.json");
        try {
          const referenceStat = await lstat(referencePath);
          if (referenceStat.isSymbolicLink() || !referenceStat.isFile()) {
            throw new Error("jira-reference.json deve ser um arquivo regular, não um link simbólico.");
          }
        } catch (failure) {
          if ((failure as NodeJS.ErrnoException).code !== "ENOENT") throw failure;
        }
        let existing: Record<string, unknown> = {};
        try {
          const raw = JSON.parse(await readFile(referencePath, "utf8"));
          if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
            throw new Error("jira-reference.json não contém um objeto JSON.");
          }
          existing = raw as Record<string, unknown>;
        } catch (failure) {
          if ((failure as NodeJS.ErrnoException).code !== "ENOENT") throw failure;
        }

        const existingJira = existing.jira && typeof existing.jira === "object"
          ? existing.jira as Record<string, unknown>
          : {};
        const existingPlan = existing.plan && typeof existing.plan === "object"
          ? existing.plan as Record<string, unknown>
          : { source: null, fingerprint: null, approved: false };
        let baseUrl = typeof existingJira.base_url === "string"
          ? existingJira.base_url
          : null;
        if (url) {
          const epicUrl = new URL(url);
          const jiraPath = decodeURIComponent(epicUrl.pathname);
          const browseIndex = jiraPath.lastIndexOf("/browse/");
          const urlKey = browseIndex >= 0 ? jiraPath.slice(browseIndex + "/browse/".length).replace(/\/$/, "") : "";
          if (urlKey !== epicKey) {
            throw new Error("A URL do Jira não corresponde à chave do épico selecionado.");
          }
          baseUrl = `${epicUrl.origin}${jiraPath.slice(0, browseIndex)}`;
        }
        if (!baseUrl) throw new Error("O Jira não retornou a URL-base necessária para gravar a referência local.");
        const projectKey = epicKey.split("-")[0];
        const nextReference = {
          ...existing,
          schema_version: typeof existing.schema_version === "number" ? existing.schema_version : 1,
          gap: gapId,
          jira: {
            ...existingJira,
            base_url: baseUrl || existingJira.base_url || null,
            epic_key: epicKey,
            epic_id: epicId ?? (existingJira.epic_key === epicKey ? existingJira.epic_id ?? null : null),
            project_key: typeof existingJira.project_key === "string" && existingJira.epic_key === epicKey
              ? existingJira.project_key
              : projectKey
          },
          plan: existingPlan,
          last_successful_sync_at: existing.last_successful_sync_at ?? null,
          stories: Array.isArray(existing.stories) ? existing.stories : [],
          conflicts: Array.isArray(existing.conflicts) ? existing.conflicts : []
        };

        await writeFile(referencePath, `${JSON.stringify(nextReference, null, 2)}\n`, "utf8");
        const receipt = { gapId, epicKey, summary, url: url ?? `${baseUrl}/browse/${encodeURIComponent(epicKey)}`, referencePath: path.relative(resolvedWorkspaceRoot, referencePath).split(path.sep).join("/") };
        return {
          content: [{ type: "text" as const, text: JSON.stringify(receipt, null, 2) }],
          structuredContent: receipt
        };
    }

    type TasksDocument = {
        gapId: string;
        gap: GapSummary;
        gapJson: Record<string, unknown>;
        directoryName: string;
        tasksPath: string;
        existing: Record<string, unknown>;
        stages: Record<string, GapTask[]>;
        context: GapTasksContext;
    };

    async function loadTasksDocument(gapId: string): Promise<TasksDocument> {
        const gaps = await discoverGaps(resolvedWorkspaceRoot);
        const matches = gaps.filter((gap) => gap.gapId === gapId);
        if (matches.length !== 1) {
          throw new Error(`Não foi possível localizar um único GAP existente para ${gapId}. Nenhum arquivo foi alterado.`);
        }

        const projectsDirectory = path.join(resolvedWorkspaceRoot, "KOMATSU", "projetos");
        const directoryName = path.basename(matches[0].relativePath);
        const gapDirectory = path.resolve(projectsDirectory, directoryName);
        if (!gapDirectory.startsWith(`${path.resolve(projectsDirectory)}${path.sep}`)) {
          throw new Error("O caminho do GAP está fora de KOMATSU/projetos.");
        }

        const tasksPath = path.join(gapDirectory, TASKS_FILE);
        let existing: Record<string, unknown> = {};
        try {
          const tasksStat = await lstat(tasksPath);
          if (tasksStat.isSymbolicLink() || !tasksStat.isFile()) {
            throw new Error(`${TASKS_FILE} deve ser um arquivo regular, não um link simbólico.`);
          }
          const raw = JSON.parse(await readFile(tasksPath, "utf8"));
          if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
            throw new Error(`${TASKS_FILE} não contém um objeto JSON.`);
          }
          existing = raw as Record<string, unknown>;
        } catch (failure) {
          if ((failure as NodeJS.ErrnoException).code !== "ENOENT") throw failure;
        }

        let gapJson: Record<string, unknown> = {};
        try {
          gapJson = JSON.parse(await readFile(path.join(gapDirectory, "gap.json"), "utf8"));
        } catch {
          // discoverGaps já validou o gap.json; falha aqui só reduz o contexto.
        }

        return {
          gapId,
          gap: matches[0],
          gapJson,
          directoryName,
          tasksPath,
          existing,
          stages: parseTasksFile(existing),
          context: parseTasksContext(existing)
        };
    }

    async function writeTasksDocument(document: TasksDocument, planSource?: string): Promise<void> {
        const now = new Date().toISOString();
        const ids = Object.values(document.stages).flat().map((task) => task.id);
        const duplicated = ids.filter((id, position) => ids.indexOf(id) !== position);
        if (duplicated.length) {
          throw new Error(`IDs de tarefa repetidos: ${[...new Set(duplicated)].join(", ")}. Nenhum arquivo foi alterado.`);
        }
        const unknownDependencies = Object.values(document.stages).flat()
          .flatMap((task) => (task.dependsOn ?? []).filter((id) => !ids.includes(id)).map((id) => `${task.id} → ${id}`));
        if (unknownDependencies.length) {
          throw new Error(`Dependências inexistentes: ${unknownDependencies.join(", ")}. Nenhum arquivo foi alterado.`);
        }

        const existingPlan = document.existing.plan && typeof document.existing.plan === "object" && !Array.isArray(document.existing.plan)
          ? document.existing.plan as Record<string, unknown>
          : {};
        const nextFile = {
          schema_version: 2,
          gap_id: document.gapId,
          plan: {
            source: planSource ?? existingPlan.source ?? "01_analise/DEVELOPMENT_PLAN.md",
            tasks_created_at: existingPlan.tasks_created_at ?? now
          },
          context: document.context,
          updated_at: now,
          stages: Object.fromEntries(Object.entries(document.stages).sort(([a], [b]) => Number(a) - Number(b)))
        };
        const temporaryPath = document.tasksPath + "." + randomUUID() + ".tmp";
        try {
          await writeFile(temporaryPath, `${JSON.stringify(nextFile, null, 2)}\n`, "utf8");
          await rename(temporaryPath, document.tasksPath);
        } finally {
          await unlink(temporaryPath).catch(() => undefined);
        }
        await refreshTabGap(document.directoryName, document.gapId);
    }

    function findTask(document: TasksDocument, taskId: string): { stage: string; task: GapTask } {
        for (const [stage, tasks] of Object.entries(document.stages)) {
          const task = tasks.find((item) => item.id === taskId);
          if (task) return { stage, task };
        }
        throw new Error(`Tarefa ${taskId} não existe em ${TASKS_FILE} de ${document.gapId}.`);
    }

    function tasksReceipt(document: TasksDocument): WizardToolResult {
        const receipt = {
          gapId: document.gapId,
          tasksPath: path.relative(resolvedWorkspaceRoot, document.tasksPath).split(path.sep).join("/"),
          stages: Object.fromEntries(Object.entries(document.stages).map(([stage, tasks]) => [
            stage,
            {
              total: tasks.length,
              automaticas: tasks.filter((task) => task.execution === "auto").length,
              concluidas: tasks.filter((task) => task.status === "concluido").length
            }
          ]))
        };
        return {
          content: [{ type: "text" as const, text: JSON.stringify(receipt, null, 2) }],
          structuredContent: receipt
        };
    }

    async function saveGapTasks({ gapId, mode, planSource, context, stages, updates }: z.infer<typeof SaveGapTasksSchema>): Promise<WizardToolResult> {
        const document = await loadTasksDocument(gapId);
        const knownStages = new Set(document.gap.stages.map((stage) => stage.number));
        const previous = new Map(Object.values(document.stages).flat().map((task) => [task.id, task]));

        if (context) document.context = { ...document.context, ...context };

        if (mode === "replace") {
          for (const [stage, tasks] of Object.entries(stages ?? {})) {
            if (knownStages.size && !knownStages.has(stage)) {
              throw new Error(`A etapa ${stage} não existe no gap.json de ${gapId}. Nenhum arquivo foi alterado.`);
            }
            document.stages[stage] = tasks.map((task) => {
              const before = previous.get(task.id);
              if (task.status === "concluido" && before?.status !== "concluido" && (task.execution === "auto" || !task.evidence)) {
                throw new Error(`A tarefa ${task.id} só pode entrar como concluida se já estava confirmada ou se for manual com evidência. Use aguardando_confirmacao. Nenhum arquivo foi alterado.`);
              }
              if (task.status === "validando" && before?.status !== "validando") {
                throw new Error(`A tarefa ${task.id} só entra em validando pela confirmação do usuário na aba. Nenhum arquivo foi alterado.`);
              }
              const keepConfirmation = task.status === "concluido" && before?.status === "concluido";
              return {
                ...task,
                development_requested_at: task.status === "pendente" ? undefined : before?.development_requested_at,
                validation_requested_at: task.status === "validando" ? before?.validation_requested_at : undefined,
                confirmed_at: keepConfirmation ? before?.confirmed_at : undefined,
                confirmed_by: keepConfirmation ? before?.confirmed_by : undefined
              };
            });
          }
        } else {
          const missing = (updates ?? []).filter((update) => !previous.has(update.id)).map((update) => update.id);
          if (missing.length) {
            throw new Error(`Tarefas inexistentes em ${TASKS_FILE}: ${missing.join(", ")}. Nenhum arquivo foi alterado.`);
          }
          const reopened = (updates ?? []).filter((update) => previous.get(update.id)!.status === "concluido").map((update) => update.id);
          if (reopened.length) {
            throw new Error(`Tarefas já confirmadas pelo usuário não podem ser alteradas pelo agente: ${reopened.join(", ")}. Nenhum arquivo foi alterado.`);
          }
          const unconfirmed = (updates ?? []).filter((update) => update.status === "concluido" && previous.get(update.id)!.status !== "validando").map((update) => update.id);
          if (unconfirmed.length) {
            throw new Error(`concluido só pode ser gravado pelo agente na validação pedida pelo usuário (status validando): ${unconfirmed.join(", ")}. Ao entregar, use aguardando_confirmacao. Nenhum arquivo foi alterado.`);
          }
          for (const update of updates ?? []) {
            const task = previous.get(update.id)!;
            if (update.status === "concluido") {
              if (!update.evidence) throw new Error(`A validação da tarefa ${update.id} precisa de evidence com o que foi lido no SAP. Nenhum arquivo foi alterado.`);
              task.confirmed_at = new Date().toISOString();
              task.confirmed_by = "usuario (Factory Wizard) + validação da IA no SAP";
            }
            task.status = update.status;
            if (update.detail !== undefined) task.detail = update.detail;
            if (update.evidence !== undefined) task.evidence = update.evidence;
          }
        }

        await writeTasksDocument(document, planSource);
        return tasksReceipt(document);
    }

    function bullet(items: string[] | undefined, prefix = "- "): string {
        return (items ?? []).map((item) => `${prefix}${item}`).join("\n");
    }

    type PromptKind = "develop" | "continue" | "adjust" | "validate";

    const PROMPT_TITLES: Record<PromptKind, string> = {
        develop: "Realizar tarefa",
        continue: "Continuar tarefa",
        adjust: "Ajustar tarefa",
        validate: "Validar no SAP a tarefa manual"
    };

    function buildTaskPrompt(document: TasksDocument, stage: string, task: GapTask, kind: PromptKind, note?: string): string {
        const guide = task.guide;
        const allTasks = Object.values(document.stages).flat();
        const stageName = document.gap.stages.find((item) => item.number === stage)?.name ?? `Etapa ${stage}`;
        const dependencies = (task.dependsOn ?? []).map((id) => allTasks.find((item) => item.id === id)).filter((item): item is GapTask => Boolean(item));
        const sapSystem = document.context.sap_system ?? (typeof document.gapJson.sistema_sap === "string" ? document.gapJson.sistema_sap : undefined);
        const gapLines = [
          `- GAP: ${document.gapId} (${document.gap.relativePath})`,
          sapSystem && `- Sistema SAP: ${sapSystem}`,
          document.context.transport_request && `- Request: ${document.context.transport_request}`,
          document.context.package && `- Pacote: ${document.context.package}`,
          document.gap.specPath && `- Especificação: ${document.gap.relativePath}/${document.gap.specPath}`,
          `- Plano aprovado: ${document.gap.relativePath}/${String((document.existing.plan as { source?: unknown } | undefined)?.source ?? "01_analise/DEVELOPMENT_PLAN.md")}`
        ].filter(Boolean).join("\n");
        const objects = (guide?.objects ?? []).map((object) =>
          `- ${object.action === "create" ? "Criar" : object.action === "change" ? "Alterar" : "Ler"} ${object.type} \`${object.name}\`${object.package ? ` (pacote ${object.package})` : ""}${object.description ? `: ${object.description}` : ""}`
        ).join("\n");
        const dependencyLines = dependencies.map((item) =>
          `- ${item.id} ${item.title}: ${item.status}${item.evidence ? ` · evidência: ${item.evidence}` : ""}`
        ).join("\n");
        const currentState = [
          task.detail && `- Situação registrada: ${task.detail}`,
          task.evidence && `- Evidência até agora: ${task.evidence}`,
          task.adjustment_note && kind !== "adjust" && `- Último ajuste pedido pelo usuário: ${task.adjustment_note}`
        ].filter(Boolean).join("\n");
        const footer = `- Depois, atualize a interface em uso e volte a aguardar com ${waitTool}.`;

        if (kind === "validate") {
          const checks = task.verification?.length
            ? task.verification
            : guide?.acceptance.length
              ? guide.acceptance
              : [`Derive do título "${task.title}" e dos objetos citados o que precisa existir no SAP e confira cada item.`];
          return [
            `# ${PROMPT_TITLES.validate} ${task.id} · ${task.title}`,
            "komatsu_factory_wizard_task_validate",
            "O usuário confirmou na aba que realizou esta tarefa manual. Valide no SAP se ela de fato foi feita. Use só leitura (adt_execute_sql_query, adt_read_source, adt_list_package_objects e similares): não crie, grave nem ative nada.",
            `## Contexto do GAP\n${gapLines}`,
            `## Etapa\n${stage} · ${stageName}`,
            currentState ? `## Situação registrada\n${currentState}` : "",
            objects ? `## Objetos esperados\n${objects}` : "",
            `## O que conferir\n${bullet(checks, "- [ ] ")}`,
            [
              "## Resultado",
              `- Se tudo estiver no SAP, chame ${saveTasksTool} (mode: "update") com { id: "${task.id}", status: "concluido", evidence: "<tabela/objeto e valores lidos>" }.`,
              `- Se faltar algo, chame ${saveTasksTool} (mode: "update") com { id: "${task.id}", status: "pendente", detail: "<o que falta, com o que foi lido>" } e explique no chat.`,
              footer
            ].join("\n")
          ].filter(Boolean).join("\n\n");
        }

        if (!guide) throw new Error(`A tarefa ${task.id} não tem guia de desenvolvimento.`);
        const intro = kind === "continue"
          ? "Esta tarefa já foi iniciada. Antes de alterar qualquer coisa, leia no SAP o estado atual dos objetos abaixo (versão ativa e inativa, o que já existe). Não recrie nem sobrescreva o que já está pronto: complete só o que falta para os critérios de aceite."
          : "Este contexto foi levantado na análise do factory_orchestrator e no plano aprovado. Não refaça a leitura do ambiente, da spec ou do plano: consulte esses arquivos só se uma informação abaixo faltar ou estiver em conflito com o sistema. Leia no SAP apenas os objetos que for alterar (read antes de save).";

        const sections = [
          `# ${PROMPT_TITLES[kind]} ${task.id} · ${task.title}`,
          `komatsu_factory_wizard_task_${kind}`,
          kind === "adjust" ? `## Ajuste solicitado na revisão manual\n${note}` : "",
          intro,
          `## Contexto do GAP\n${gapLines}`,
          `## Etapa\n${stage} · ${stageName}`,
          `## Objetivo\n${guide.goal}`,
          currentState ? `## Estado atual\n${currentState}` : "",
          objects ? `## Objetos SAP\n${objects}` : "",
          `## Passos\n${guide.steps.map((step, index) => `${index + 1}. ${step}`).join("\n")}`,
          guide.constraints.length || document.context.notes?.length
            ? `## Restrições\n${bullet([...guide.constraints, ...(document.context.notes ?? [])])}`
            : "",
          guide.tools.length ? `## Tools MCP previstas\n${bullet(guide.tools)}` : "",
          guide.references.length ? `## Referências (consultar só se necessário)\n${bullet(guide.references)}` : "",
          dependencyLines ? `## Dependências\n${dependencyLines}` : "",
          `## Critérios de aceite\n${bullet(guide.acceptance, "- [ ] ")}`,
          [
            "## Ao terminar",
            "- Siga AGENTS.md, workbook, data-elements e clean-core; não amplie o escopo do plano aprovado.",
            `- Se parar no meio, chame ${saveTasksTool} (mode: "update") com { id: "${task.id}", status: "em_andamento", detail: "<o que já foi feito e o que falta>" } para a próxima execução continuar daí.`,
            `- Se não conseguir avançar, use status "bloqueado" com o motivo em detail e explique no chat.`,
            `- Ao entregar, chame ${saveTasksTool} (mode: "update") com { id: "${task.id}", status: "aguardando_confirmacao", evidence: "<objetos ativados, testes, ATC>" }.`,
            "- Não marque como concluido: a conclusão só acontece depois da análise do usuário na aba Etapas GAP.",
            footer
          ].join("\n")
        ];
        return sections.filter(Boolean).join("\n\n");
    }

    async function requestTaskDevelopment({ gapId, taskId }: z.infer<typeof TaskActionSchema>): Promise<WizardToolResult> {
        const document = await loadTasksDocument(gapId);
        const { stage, task } = findTask(document, taskId);
        if (task.execution !== "auto" || !task.guide) throw new Error(`A tarefa ${taskId} é manual e não pode ser desenvolvida pela IA.`);
        if (task.status === "concluido" || task.status === "aguardando_confirmacao" || task.status === "validando") {
          throw new Error(`A tarefa ${taskId} já foi entregue (${task.status}).`);
        }
        const kind: PromptKind = task.status === "pendente" ? "develop" : "continue";
        const allTasks = Object.values(document.stages).flat();
        const pendingDependencies = (task.dependsOn ?? []).filter((id) => allTasks.find((item) => item.id === id)?.status !== "concluido");
        if (pendingDependencies.length) {
          throw new Error(`A tarefa ${taskId} depende de ${pendingDependencies.join(", ")}, ainda não confirmada(s).`);
        }

        task.status = "em_andamento";
        task.development_requested_at = new Date().toISOString();
        await writeTasksDocument(document);
        tab.pushMessage(buildTaskPrompt(document, stage, task, kind));
        return tasksReceipt(document);
    }

    async function requestTaskAdjustment({ gapId, taskId, note }: z.infer<typeof TaskAdjustmentSchema>): Promise<WizardToolResult> {
        const document = await loadTasksDocument(gapId);
        const { stage, task } = findTask(document, taskId);
        if (task.execution !== "auto" || !task.guide) throw new Error(`A tarefa ${taskId} é manual.`);
        if (task.status !== "aguardando_confirmacao") throw new Error(`A tarefa ${taskId} não está aguardando confirmação.`);

        task.status = "em_andamento";
        task.adjustment_requested_at = new Date().toISOString();
        task.adjustment_note = note;
        await writeTasksDocument(document);
        tab.pushMessage(buildTaskPrompt(document, stage, task, "adjust", note));
        return tasksReceipt(document);
    }

    async function confirmTask({ gapId, taskId }: z.infer<typeof TaskActionSchema>): Promise<WizardToolResult> {
        const document = await loadTasksDocument(gapId);
        const { stage, task } = findTask(document, taskId);
        if (task.status === "concluido") throw new Error(`A tarefa ${taskId} já está concluída.`);
        if (task.status === "validando") throw new Error(`A IA já está validando a tarefa ${taskId} no SAP.`);
        if (task.execution === "auto" && task.status !== "aguardando_confirmacao") {
          throw new Error(`A tarefa ${taskId} só pode ser confirmada depois que a IA entregar o desenvolvimento.`);
        }

        if (task.execution === "manual") {
          task.status = "validando";
          task.validation_requested_at = new Date().toISOString();
          await writeTasksDocument(document);
          tab.pushMessage(buildTaskPrompt(document, stage, task, "validate"));
          return tasksReceipt(document);
        }

        task.status = "concluido";
        task.confirmed_at = new Date().toISOString();
        task.confirmed_by = "usuario (Factory Wizard)";
        await writeTasksDocument(document);
        tab.pushMessage([
          `komatsu_factory_wizard_task_confirmed`,
          `GAP ${gapId}: o usuário confirmou na aba a tarefa ${task.id} · ${task.title}.`,
          task.evidence ? `Evidência registrada: ${task.evidence}` : "",
          "Atualize a interface em uso se houver estado novo e volte a aguardar com " + waitTool + "."
        ].filter(Boolean).join("\n"));
        return tasksReceipt(document);
    }

    async function refreshTabGap(directoryName: string, gapId: string): Promise<void> {
        if (isTower) {
          tab.refreshControlTower();
          return;
        }
        const current = tab.currentState() as { gaps?: GapSummary[] } | undefined;
        if (!current || !Array.isArray(current.gaps) || !current.gaps.some((gap) => gap.gapId === gapId)) return;
        const fresh = await readGapSummary(
          resolvedWorkspaceRoot,
          path.join(resolvedWorkspaceRoot, "KOMATSU", "projetos"),
          directoryName
        );
        if (!fresh) return;
        const next = {
          ...current,
          tasksRefresh: true,
          gaps: current.gaps.map((gap) => gap.gapId === gapId ? { ...gap, stages: fresh.stages } : gap)
        };
        tab.publish({
          content: [{ type: "text", text: JSON.stringify(next, null, 2) }],
          structuredContent: next
        });
    }
  
    return server;
  }
