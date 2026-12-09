import { createHash } from "node:crypto";
import { open, unlink } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { setTimeout } from "node:timers/promises";
const WAIT_MS = 100;
const ATTEMPTS = 30;
export async function withTaskWriteLock(workspaceRoot, gapId, write) {
    const workspace = process.platform === "win32" ? workspaceRoot.toLowerCase() : workspaceRoot;
    const key = createHash("sha256").update(workspace).update("\0").update(gapId).digest("hex");
    const lockPath = path.join(tmpdir(), "komatsu-factory-task-" + key + ".lock");
    const lock = await acquire(lockPath, gapId);
    try {
        return await write();
    }
    finally {
        await lock.close();
        await unlink(lockPath);
    }
}
async function acquire(lockPath, gapId) {
    for (let attempt = 0; attempt < ATTEMPTS; attempt += 1) {
        try {
            return await open(lockPath, "wx");
        }
        catch (error) {
            if (error.code !== "EEXIST")
                throw error;
            if (attempt + 1 < ATTEMPTS)
                await setTimeout(WAIT_MS);
        }
    }
    throw new Error("As tarefas de " + gapId + " estão reservadas por outra gravação. Tente novamente. Arquivo de bloqueio: " + lockPath);
}
