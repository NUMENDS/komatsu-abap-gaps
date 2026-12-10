import type { GapStage } from "../../src/shared-gap-ui";
import { stageProgress } from "../../src/shared-gap-ui";
import { callFactoryTool } from "../../src/factory-api";
import type { WizardHost } from "../../src/wizard-host";
import type { TowerProgress } from "./tower-progress";
import type { CommitScope, PendingChanges } from "./tower-commit";

export type GapCardData = {
  gapId: string;
  slug: string;
  status: string | null;
  updatedAt: string | null;
  currentStage: number | null;
  jiraEpic: { key: string; url: string | null } | null;
  jiraStoryCount: number | null;
  planApproved: boolean | null;
  stages: GapStage[];
  hasTasks: boolean;
  progress?: TowerProgress;
};

type AnalysisQuestion = { id: string; label: string; details?: string; required: boolean };
export type GapDetailData = Omit<GapCardData, "hasTasks"> & {
  planMarkdown: string | null;
  revision: string | null;
  analysisQuestions: AnalysisQuestion[];
  specAnswers: Record<string, string>;
};

export type GapAction =
  | { action: "approve_development_plan"; revision: string; explicitApproval: true }
  | { action: "request_plan_changes"; revision: string; requestedChanges: string }
  | { action: "submit_analysis_answers"; answers: Record<string, string> };

export type GapFilter = "open" | "all" | "pending" | "approved";
export type GapSection = "overview" | "plan" | "analysis" | "tasks";

export function gapTitle(gap: GapCardData | GapDetailData): string {
  const name = gap.slug.replaceAll("-", " ").trim() || gap.gapId;
  return name.charAt(0).toLocaleUpperCase("pt-BR") + name.slice(1);
}

export function currentStageLabel(gap: GapCardData | GapDetailData): string {
  const stage = gap.stages.find((item) => Number(item.number) === gap.currentStage);
  if (stage) return stage.name;
  if (gap.currentStage === 1) return "Análise e plano";
  return gap.currentStage === null ? "Etapa não informada" : "Etapa " + gap.currentStage;
}

export function getTowerStages(gap: Pick<GapCardData, "stages" | "progress">) {
  return gap.stages.map((stage) => {
    const officialStatus = stageProgress(stage.status);
    const tasks = gap.progress?.tasksByStage?.[stage.number];
    let progress = officialStatus;
    let percent = null;
    if (tasks && tasks.total > 0) {
      if (tasks.completed === tasks.total) {
        progress = "completed";
        percent = 100;
      } else {
        if (officialStatus === "pending" && (tasks.active > 0 || tasks.completed > 0)) {
          progress = "inProgress";
        }
        percent = Math.min(99, Math.round((100 * tasks.completed) / tasks.total));
      }
    }
    return {
      number: stage.number,
      name: stage.name,
      officialStatus,
      progress,
      tasks,
      artifacts: gap.progress?.artifacts.find((entry) => entry.number === stage.number),
      percent
    };
  });
}

const normalize = (value: string) => value.toLocaleLowerCase("pt-BR").normalize("NFD").replace(/\p{Diacritic}/gu, "");

function matchesGapFilter(gap: GapCardData, filter: GapFilter): boolean {
  switch (filter) {
    case "open": {
      const status = normalize(gap.status?.trim() ?? "");
      return !["encerrado", "encerrada", "closed"].includes(status) && stageProgress(status) !== "completed";
    }
    case "pending": return gap.planApproved === false;
    case "approved": return gap.planApproved === true;
    case "all": return true;
  }
}

export function filterGaps(gaps: GapCardData[], query: string, filter: GapFilter): GapCardData[] {
  const pattern = normalize(query.trim());
  return gaps.filter((gap) => {
    if (!matchesGapFilter(gap, filter)) return false;
    if (!pattern) return true;
    const searchable = [gap.gapId, gapTitle(gap), gap.jiraEpic?.key].join(" ");
    return normalize(searchable).includes(pattern);
  });
}

export function formatDate(date: string | null): string {
  const value = date ? new Date(date) : null;
  return value && Number.isFinite(value.getTime()) ? value.toLocaleDateString("pt-BR") : "—";
}

async function call(host: WizardHost, name: string, args?: Record<string, unknown>): Promise<unknown> {
  return (await callFactoryTool(host, name, args)).structuredContent;
}

function isGap(value: unknown): value is GapCardData {
  if (!value || typeof value !== "object") return false;
  const gap = value as Partial<GapCardData>;
  return typeof gap.gapId === "string" && typeof gap.slug === "string" && Array.isArray(gap.stages);
}

export async function listGaps(host: WizardHost): Promise<GapCardData[]> {
  const data = await call(host, "list_control_tower_gaps");
  if (!Array.isArray(data) || !data.every(isGap)) throw new Error("A lista de GAPs está indisponível.");
  return data.sort((a, b) => (b.updatedAt ?? "").localeCompare(a.updatedAt ?? "") || a.gapId.localeCompare(b.gapId));
}

export async function loadGap(host: WizardHost, gapId: string): Promise<GapDetailData> {
  const data = await call(host, "load_control_tower_gap", { gapId });
  if (!isGap(data) || data.gapId !== gapId) throw new Error("O GAP selecionado está indisponível.");
  return data as GapDetailData & GapCardData;
}

export async function submitGapAction(host: WizardHost, gapId: string, input: GapAction): Promise<void> {
  await call(host, "submit_control_tower_action", { gapId, ...input });
}

export async function listPendingChanges(host: WizardHost): Promise<PendingChanges> {
  const data = await call(host, "list_control_tower_changes") as PendingChanges | undefined;
  if (!data || !Array.isArray(data.gaps) || !Array.isArray(data.others)) throw new Error("Não foi possível ler as alterações do repositório.");
  return data;
}

export async function requestCommit(host: WizardHost, scope: CommitScope, gapIds: string[]): Promise<void> {
  await call(host, "request_control_tower_commit", scope === "gaps" ? { scope, gapIds } : { scope });
}

export async function startGap(host: WizardHost): Promise<void> {
  await sendTowerAction(host, "new_gap", "Não foi possível solicitar um novo GAP.");
}

export async function closeTower(host: WizardHost): Promise<void> {
  await sendTowerAction(host, "close", "Não foi possível encerrar a Control Tower.");
}

async function sendTowerAction(host: WizardHost, action: "new_gap" | "close", error: string): Promise<void> {
  const result = await host.sendMessage({
    role: "user",
    content: [{ type: "text", text: JSON.stringify({ type: "komatsu_control_tower_submission", action }) }]
  });
  if (result.isError) throw new Error(error);
}
