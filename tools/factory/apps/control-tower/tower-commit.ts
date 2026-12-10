import { execFile } from "node:child_process";
import { promisify } from "node:util";

export type CommitScope = "gaps" | "all";
export type GapChanges = { gapId: string; gapPath: string; files: string[] };
export type PendingChanges = { gaps: GapChanges[]; others: string[] };

const run = promisify(execFile);

async function changedFiles(root: string): Promise<string[]> {
  const { stdout } = await run("git", ["status", "--porcelain=v1", "-z", "--untracked-files=all"], { cwd: root, maxBuffer: 16 * 1024 * 1024 });
  const entries = stdout.split("\0");
  const files: string[] = [];
  for (let index = 0; index < entries.length; index += 1) {
    const entry = entries[index];
    if (entry.length < 4) continue;
    files.push(entry.slice(3));
    // Renomeações trazem o caminho de origem na entrada seguinte.
    if (entry[0] === "R" || entry[0] === "C") index += 1;
  }
  return files;
}

export async function readPendingChanges(root: string, gaps: Array<{ gapId: string; relativePath: string }>): Promise<PendingChanges> {
  const files = await changedFiles(root);
  const grouped = gaps.map(({ gapId, relativePath }) => {
    const gapPath = relativePath.replaceAll("\\", "/").replace(/\/$/, "");
    return { gapId, gapPath, files: files.filter((file) => file.startsWith(gapPath + "/")) };
  });
  const inGap = new Set(grouped.flatMap((gap) => gap.files));
  return { gaps: grouped, others: files.filter((file) => !inGap.has(file)) };
}
