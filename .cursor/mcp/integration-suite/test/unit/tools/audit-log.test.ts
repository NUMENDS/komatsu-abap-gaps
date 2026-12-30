import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, describe, expect, it } from 'vitest';

import { createAuditLog } from '@/tools/audit-log.js';
import { getAuditLog } from '@/tools/get-audit-log/get-audit-log.js';
import type { ToolContext } from '@/tools/tool-context.js';

const folders: string[] = [];

afterEach(async () => {
    await Promise.all(folders.splice(0).map(async (folder) => rm(folder, { recursive: true, force: true })));
});

describe('audit log', () => {
    it('filters by day and artifact', async () => {
        const folder = await mkdtemp(join(tmpdir(), 'cpi-audit-'));
        folders.push(folder);
        const log = createAuditLog(() => join(folder, 'audit.jsonl'));
        await log.append({
            ts: '2026-01-02T10:00:00.000Z',
            tool: 'deploy_iflow',
            tenant: 'tenant.example',
            artifact: 'flow-a',
            result: 'executed',
            approved_by: 'Ana',
            approval_mode: 'elicitation'
        });
        await log.append({ ts: '2026-02-02T10:00:00.000Z', tool: 'deploy_iflow', tenant: 'tenant.example', artifact: 'flow-b', result: 'refused', reason: 'blocked' });
        const context = { audit: log } as unknown as ToolContext;
        const result = JSON.parse((await getAuditLog({ from: '2026-01-01', to: '2026-01-31', artifact: 'flow-a' }, context)).content[0].text) as {
            entries: Array<{ artifact: string }>;
        };
        expect(result.entries).toHaveLength(1);
        expect(result.entries[0].artifact).toBe('flow-a');
        expect((await log.read()).length).toBe(2);
    });
});
