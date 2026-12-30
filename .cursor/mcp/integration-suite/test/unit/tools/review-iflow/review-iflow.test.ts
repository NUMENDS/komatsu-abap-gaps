import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, describe, expect, it } from 'vitest';

import { createBundleWorkspace } from '@/tools/bundle-workspace.js';
import { reviewIflow } from '@/tools/review-iflow/review-iflow.js';
import { reviewBundle } from '@/tools/review-iflow/rules/index.js';
import type { ToolContext } from '@/tools/tool-context.js';

const folders: string[] = [];

afterEach(async () => {
    await Promise.all(folders.splice(0).map(async (folder) => rm(folder, { recursive: true, force: true })));
});

describe('review_iflow', () => {
    it('scores one blocking finding as 8', () => {
        const report = reviewBundle([{ path: 'flow.iflw', content: '<bpmn2:process/>' }]);
        expect(report.summary.bloqueante).toBe(1);
        expect(report.score).toBe(8);
    });

    it('reviews a local folder and a downloaded bundle', async () => {
        const folder = await mkdtemp(join(tmpdir(), 'cpi-review-'));
        folders.push(folder);
        await writeFile(join(folder, 'flow.iflw'), '<bpmn2:process/>');
        const workspace = createBundleWorkspace();
        const context = {
            workspace,
            client: () => ({
                downloadArtifact: async () => workspace.packDirectory(folder)
            })
        } as unknown as ToolContext;
        const local = JSON.parse((await reviewIflow({ bundlePath: folder }, context)).content[0].text) as { score: number };
        expect(local.score).toBe(8);
        const remote = JSON.parse((await reviewIflow({ iflowId: 'flow' }, context)).content[0].text) as { findings: unknown[] };
        expect(remote.findings).toHaveLength(1);
        expect((await reviewIflow({}, context)).isError).toBe(true);
        expect((await reviewIflow({ iflowId: 'flow', bundlePath: folder }, context)).isError).toBe(true);
    });
});
