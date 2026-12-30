import { redactText } from '@/tools/redact-secrets.js';
import type { ToolContext } from '@/tools/tool-context.js';
import type { ArtifactFile, ArtifactKind } from '@/types/cpi-models.js';

const DIFF_LIMIT = 4000;
const OVERVIEW_LIMIT = 1500;
const DEPLOY_NOTE = 'Também grava uma versão nova e faz deploy.';
const MASK = '***';

export interface ChangeSummary {
    full: string;
    overview: string;
}

interface FileCount {
    filepath: string;
    added: number;
    removed: number;
    removedSecret: boolean;
}

export async function summarizeArtifactUpdate(options: {
    kind: ArtifactKind;
    id: string;
    files: ArtifactFile[];
    autoDeploy: boolean;
    context: ToolContext;
}): Promise<ChangeSummary> {
    const zip = await options.context.client().downloadArtifact(options.kind, options.id);
    const folder = await options.context.workspace.materialize(options.id, zip);
    try {
        return await renderUpdates(folder, options);
    } finally {
        await options.context.workspace.remove(folder);
    }
}

const renderUpdates = async (folder: string, options: { id: string; files: ArtifactFile[]; autoDeploy: boolean; context: ToolContext }): Promise<ChangeSummary> => {
    const action = `Atualizar ${options.id}.`;
    const diffs: string[] = [];
    const counts: FileCount[] = [];
    for (const file of options.files) {
        const before = await options.context.workspace.readRelative(folder, file.filepath);
        const after = file.appendMode ? `${before}${file.content}` : file.content;
        const safeBefore = redactText(before);
        const safeAfter = redactText(after);
        diffs.push(compactDiff(file.filepath, safeBefore, safeAfter));
        counts.push(countLines(file.filepath, safeBefore, safeAfter));
    }
    const fullParts = [action, ...diffs];
    if (options.autoDeploy) {
        fullParts.push(DEPLOY_NOTE);
    }
    return { full: clip(fullParts.join('\n'), DIFF_LIMIT), overview: renderOverview(action, counts, options.autoDeploy) };
};

const renderOverview = (action: string, counts: FileCount[], autoDeploy: boolean): string => {
    const lines = [action, ...counts.map((file) => fileLine(file))];
    if (autoDeploy) {
        lines.push(DEPLOY_NOTE);
    }
    return clip(lines.join('\n'), OVERVIEW_LIMIT);
};

const fileLine = (file: FileCount): string => {
    const note = file.removedSecret ? ` — credencial fixa removida` : '';
    return `${file.filepath}: +${file.added} −${file.removed} linhas${note}`;
};

const countLines = (filepath: string, before: string, after: string): FileCount => {
    const beforeLines = before.split('\n');
    const afterLines = after.split('\n');
    const limit = Math.max(beforeLines.length, afterLines.length);
    let added = 0;
    let removed = 0;
    let masked = 0;
    for (let index = 0; index < limit; index += 1) {
        const previous = beforeLines[index];
        const next = afterLines[index];
        if (previous === next) {
            continue;
        }
        if (previous !== undefined) {
            removed += 1;
            masked += previous.includes(MASK) ? 1 : 0;
        }
        if (next !== undefined) {
            added += 1;
        }
    }
    return { filepath, added, removed, removedSecret: masked > 0 && countMask(after) < countMask(before) };
};

const countMask = (text: string): number => text.split(MASK).length - 1;

const compactDiff = (filepath: string, before: string, after: string): string => {
    if (before === after) {
        return `${filepath}: sem mudança`;
    }
    const beforeLines = before.split('\n');
    const afterLines = after.split('\n');
    const lines = [filepath];
    const limit = Math.max(beforeLines.length, afterLines.length);
    for (let index = 0; index < limit && lines.join('\n').length < DIFF_LIMIT; index += 1) {
        pushChanged(lines, beforeLines[index], afterLines[index]);
    }
    return clip(lines.join('\n'), DIFF_LIMIT);
};

const pushChanged = (lines: string[], before?: string, after?: string): void => {
    if (before === after) {
        return;
    }
    if (before !== undefined) {
        lines.push(`- ${before}`);
    }
    if (after !== undefined) {
        lines.push(`+ ${after}`);
    }
};

const clip = (text: string, limit: number): string => (text.length > limit ? `${text.slice(0, limit)}\n…` : text);
