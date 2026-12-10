import type { GapStage } from "../../src/shared-gap-ui";

export type Question = {
  id: string;
  label: string;
  details?: string;
  answer?: string;
  kind: "text" | "textarea" | "boolean" | "select";
  required: boolean;
  options?: string[];
};

export type Action = {
  id: string;
  label: string;
  description?: string;
  requiresConfirmation: boolean;
};

export type JiraEpic = {
  key: string;
  summary: string;
  issueType?: string;
  id?: string;
  status?: string;
  assignee?: string;
  url?: string;
};

export type ValidationMessage = {
  field?: string;
  message: string;
  severity: "error" | "warning" | "info";
  blocking: boolean;
  source?: string;
};

type Finding = {
  label: string;
  value?: string;
  status: "confirmed" | "missing" | "uncertain";
  source?: string;
};

export type Gap = {
  gapId: string;
  slug: string;
  relativePath: string;
  status: string | null;
  currentStage: number | null;
  specPath: string | null;
  jiraEpic: { key: string; summary: string | null; url: string | null } | null;
  planMarkdown: string | null;
  planApproved: boolean | null;
  specAnswers?: Record<string, string>;
  stages: GapStage[];
  documents: string[];
};

type Phase = "documents" | "analysis" | "plan_review" | "execution";
export type Screen = "start" | "documents" | "analysis" | "plan_review" | "execution";

export type WizardState = {
  mode: "new" | "continue";
  intakeOnly?: boolean;
  controlTowerUrl?: string;
  gaps: Gap[];
  selectedGapId: string | null;
  tasksRefresh?: boolean;
  workflow: {
    summary?: string;
    currentStage?: string;
    phase?: Phase;
    dependencies: string[];
    questions: Question[];
    availableActions: Action[];
    jiraCards?: JiraEpic[];
    jiraEpics?: JiraEpic[];
    jiraLookup?: {
      query: string;
      key?: string;
      summary?: string;
      issueType?: string;
      id?: string;
      status?: string;
      assignee?: string;
      url?: string;
      error?: string;
    };
    validationMessages: ValidationMessage[];
    findings: Finding[];
    planMarkdown?: string;
    planPath?: string;
    planApproved?: boolean;
    answers?: Record<string, string>;
  };
};

export type StagedFile = {
  name: string;
  relativePath: string;
  sizeBytes: number;
  mimeType: string;
  primary: boolean;
  role: "functional_spec" | "technical_spec" | "supporting";
};

export function isEpic(issueType?: string): boolean {
  return issueType?.trim().toLocaleLowerCase("pt-BR") === "epic" ||
    issueType?.trim().toLocaleLowerCase("pt-BR") === "épico";
}

export function jiraProjectKeys(gaps: Gap[]): string[] {
  const keys = gaps.map((gap) => /^([A-Z][A-Z0-9_]*)-\d+$/.exec(gap.jiraEpic?.key ?? "")?.[1]);
  return [...new Set(keys.filter((key): key is string => Boolean(key)))].sort();
}

export function isProjectEpic(key: string, projectKeys: string[]): boolean {
  return !projectKeys.length || projectKeys.includes(key.split("-")[0]);
}

export function assignedEpicsJql(projectKeys: string[]): string | null {
  if (!projectKeys.length) return null;
  return `project in (${projectKeys.join(", ")}) AND issuetype = Epic AND assignee = currentUser() AND statusCategory != Done ORDER BY updated DESC`;
}

export function phaseToScreen(phase?: Phase): Screen {
  if (phase === "analysis") return "analysis";
  if (phase === "plan_review") return "plan_review";
  if (phase === "execution") return "execution";
  return "documents";
}

export function restoredScreen(state: WizardState): Screen {
  const selectedGap = state.gaps.find((gap) => gap.gapId === state.selectedGapId);
  if ((selectedGap?.currentStage ?? 0) <= 1 && state.workflow.phase === "analysis") return "documents";
  if (state.workflow.phase) return phaseToScreen(state.workflow.phase);
  if (state.workflow.questions.length) return "analysis";
  if ((selectedGap?.currentStage ?? 0) > 1) return "execution";
  if (state.workflow.planMarkdown || selectedGap?.planMarkdown) return "plan_review";
  if (Object.keys(state.workflow.answers ?? {}).length) return "analysis";
  if (selectedGap?.specAnswers && Object.keys(selectedGap.specAnswers).length) return "analysis";
  return selectedGap ? "documents" : "start";
}

export function changedAnalysisAnswers(saved: Record<string, string>, draft: Record<string, string>): Record<string, string> {
  return Object.fromEntries(Object.keys({ ...saved, ...draft })
    .filter((key) => (draft[key] ?? "") !== (saved[key] ?? ""))
    .map((key) => [key, draft[key] ?? ""]));
}
