import type { BundleWorkspace } from '@/tools/bundle-workspace.js';
import { layoutIflow } from '@/tools/iflow-layout/layout-iflow.js';
import { CpiError } from '@/types/errors.js';

export async function applyLayoutToFolder(folder: string, workspace: BundleWorkspace): Promise<{ shapesMoved: number; edgesMoved: number }> {
    const files = await workspace.readBundle(folder);
    const updates: Array<{ filepath: string; content: string; appendMode: boolean }> = [];
    let shapesMoved = 0;
    let edgesMoved = 0;
    for (const file of files) {
        if (!file.path.endsWith('.iflw')) {
            continue;
        }
        const laid = layoutIflow(file.content);
        if (!laid.applied) {
            throw new CpiError(laid.reason ?? 'Could not layout the iFlow.');
        }
        shapesMoved += laid.shapesMoved;
        edgesMoved += laid.edgesMoved;
        updates.push({ filepath: file.path, content: laid.xml, appendMode: false });
    }
    if (updates.length === 0) {
        throw new CpiError('The bundle has no .iflw file.');
    }
    await workspace.patchFiles(folder, updates);
    return { shapesMoved, edgesMoved };
}
