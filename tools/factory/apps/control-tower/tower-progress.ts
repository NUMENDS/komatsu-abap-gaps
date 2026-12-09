import { lstat, readdir } from "node:fs/promises";
import path from "node:path";

type StageInput = {
  number: string;
  name: string;
  status: string;
  tasks: Array<{ status: string; evidence?: string; development_requested_at?: string }>;
};

type StageReference = { number: string; name: string };
type ArtifactStage = StageReference & { files: string[] };
export type StageTaskProgress = { total: number; completed: number; active: number };
export type TowerProgress = {
  laterActivity: (StageReference & { source: "orchestrator" | "tasks" }) | null;
  artifacts: ArtifactStage[];
  blockers: string[];
  humanReason: string | null;
  gatePassed: boolean | null;
  tasksByStage: Record<string, StageTaskProgress>;
};

const activeTaskStatus = new Set(["em_andamento", "aguardando_confirmacao", "validando"]);
const trackedStatus = new Set([...activeTaskStatus, "concluido"]);
const artifactRules = [
  { number: "2", name: "Dev (TDD)", directory: "02_dev", match: /\.(?:abap|asddls|asddl|asbdef)$/i },
  { number: "3", name: "Revisão", directory: "03_review", match: /^(?:review|revisao|revisão)[-_. ].*\.(?:md|pdf|docx)$/i },
  { number: "4", name: "ATC", directory: "04_atc", match: /^atc[-_. ].*\.(?:md|pdf|docx|xml|json)$/i },
  { number: "5", name: "Testes + bugs", directory: "05_testes", match: /^rt[-_. ].*\.(?:md|pdf|docx)$/i },
  { number: "6", name: "Documentação", directory: "06_doc", match: /^(?:et|co)[-_. ].*\.(?:md|pdf|docx)$/i }
];

function statusKey(status: string): string {
  return status.normalize("NFD").replace(/\p{Diacritic}/gu, "").trim().toLowerCase().replace(/[\s-]+/g, "_");
}

function hasTaskActivity(task: StageInput["tasks"][number]): boolean {
  const status = statusKey(task.status);
  return trackedStatus.has(status) || (status === "bloqueado" && Boolean(task.evidence || task.development_requested_at));
}

function latestActivity(stages: StageInput[], currentStage: number | null): TowerProgress["laterActivity"] {
  const laterStages = stages.filter((stage) => Number(stage.number) > (currentStage ?? -1))
    .sort((left, right) => Number(right.number) - Number(left.number));
  for (const stage of laterStages) {
    const { number, name, status, tasks } = stage;
    if (trackedStatus.has(statusKey(status))) return { number, name, source: "orchestrator" };
    if (tasks.some(hasTaskActivity)) return { number, name, source: "tasks" };
  }
  return null;
}

function taskProgressByStage(stages: StageInput[]): TowerProgress["tasksByStage"] {
  return Object.fromEntries(stages.map(({ number, tasks }) => {
    const statuses = tasks.map((task) => statusKey(task.status));
    return [number, {
      total: statuses.length,
      completed: statuses.filter((status) => status === "concluido").length,
      active: statuses.filter((status) => activeTaskStatus.has(status)).length
    }];
  }));
}

async function findArtifacts(gapRoot: string, rule: typeof artifactRules[number]): Promise<string[]> {
  const directory = path.join(gapRoot, rule.directory);
  try {
    if (!(await lstat(directory)).isDirectory()) return [];
    return (await readdir(directory, { withFileTypes: true }))
      .filter((entry) => entry.isFile() && rule.match.test(entry.name))
      .map((entry) => rule.directory + "/" + entry.name)
      .sort();
  } catch (failure) {
    if ((failure as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw failure;
  }
}

export async function readTowerProgress(
  gapRoot: string,
  gap: { currentStage: number | null; stages: StageInput[]; gateBlockers: string[]; humanReason: string | null; gatePassed: boolean | null }
): Promise<TowerProgress> {
  const evidence = await Promise.all(artifactRules.map(async (rule) => ({
    number: rule.number,
    name: gap.stages.find((stage) => stage.number === rule.number)?.name ?? rule.name,
    files: await findArtifacts(gapRoot, rule)
  })));
  return {
    laterActivity: latestActivity(gap.stages, gap.currentStage),
    artifacts: evidence.filter((stage) => stage.files.length > 0),
    blockers: gap.gateBlockers,
    humanReason: gap.humanReason,
    gatePassed: gap.gatePassed,
    tasksByStage: taskProgressByStage(gap.stages)
  };
}
