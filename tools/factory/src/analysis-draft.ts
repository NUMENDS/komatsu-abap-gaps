const ANALYSIS_DRAFT_STORAGE_PREFIX = "komatsu-factory-wizard:analysis-draft:";

function analysisDraftStorageKey(gapId: string | null): string {
  return `${ANALYSIS_DRAFT_STORAGE_PREFIX}${encodeURIComponent(gapId ?? "new")}`;
}

export function readAnalysisDraft(gapId: string | null): Record<string, string> {
  try {
    const serialized = window.localStorage.getItem(analysisDraftStorageKey(gapId));
    if (!serialized) return {};
    const value: unknown = JSON.parse(serialized);
    if (!value || typeof value !== "object" || Array.isArray(value)) return {};
    return Object.fromEntries(
      Object.entries(value).filter((entry): entry is [string, string] => typeof entry[1] === "string")
    );
  } catch {
    return {};
  }
}

export function writeAnalysisDraft(gapId: string | null, answers: Record<string, string>): void {
  try {
    window.localStorage.setItem(analysisDraftStorageKey(gapId), JSON.stringify(answers));
  } catch {
    // The host may disable browser storage; in-memory form state still works for this render.
  }
}

export function clearAnalysisDraft(gapId: string | null): void {
  try {
    window.localStorage.removeItem(analysisDraftStorageKey(gapId));
  } catch {
    // The host may disable browser storage.
  }
}
