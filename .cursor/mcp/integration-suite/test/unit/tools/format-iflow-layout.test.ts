import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

import type { ApprovalSession } from '@/tools/approval-session.js';
import { createApprovalStore } from '@/tools/approval-store.js';
import type { AuditEvent } from '@/tools/audit-log.js';
import { formatIflowLayout } from '@/tools/format-iflow-layout/format-iflow-layout.js';
import type { ToolContext } from '@/tools/tool-context.js';
import { updateIflow } from '@/tools/update-iflow/update-iflow.js';

const iflw = await readFile(
    join(dirname(fileURLToPath(import.meta.url)), '../../../demo/northwind-swapi/bundle/src/main/resources/scenarioflows/integrationflow/northwind-swapi.iflw'),
    'utf8'
);

const session = (elicit: ApprovalSession['elicit']): ApprovalSession => ({
    supportsElicitation: () => true,
    elicit
});

const context = (writeEnabled: boolean, approval?: ApprovalSession): ToolContext & { downloaded: number } => {
    const events: AuditEvent[] = [];
    const target = {
        downloaded: 0,
        config: () => ({
            environment: 'development' as const,
            writeEnabled,
            approvalRequired: true,
            auditLogPath: '/tmp/cpi-audit.jsonl',
            baseUrl: 'https://tenant.example',
            runtimeBaseUrl: 'https://runtime.example'
        }),
        audit: {
            append: async (event: AuditEvent) => {
                events.push(event);
            },
            read: async () => events
        },
        approvals: createApprovalStore(),
        approval,
        client: () => ({
            downloadArtifact: async () => {
                target.downloaded += 1;
                return Buffer.from('zip');
            }
        }),
        workspace: {
            materialize: async () => '/tmp/iflow',
            readBundle: async () => [{ path: 'src/flow.iflw', content: iflw }],
            readRelative: async () => 'antes',
            remove: async () => undefined,
            patchFiles: async () => undefined,
            pack: async () => Buffer.from('packed')
        }
    };
    return target as unknown as ToolContext & { downloaded: number };
};

describe('format_iflow_layout', () => {
    it('refuses while writes are off and does not download the bundle', async () => {
        const ctx = context(false);
        const result = await formatIflowLayout({ id: 'northwind-swapi-ensaio' }, ctx);
        expect(result.isError).toBe(true);
        expect(ctx.downloaded).toBe(0);
    });

    it('asks for approval with the number of moved shapes and edges', async () => {
        let seen = '';
        const ctx = context(
            true,
            session(async (summary) => {
                seen = summary;
                return { action: 'decline' };
            })
        );
        const result = await formatIflowLayout({ id: 'northwind-swapi-ensaio' }, ctx);
        expect(result.isError).toBe(true);
        expect(seen).toMatch(/Reorganizar o layout de northwind-swapi-ensaio: \d+ caixas e \d+ setas\./);
        expect(ctx.downloaded).toBe(1);
    });
});

describe('update_iflow autoLayout', () => {
    it('says the layout will also be reorganized', async () => {
        let seen = '';
        const ctx = context(
            true,
            session(async (summary) => {
                seen = summary;
                return { action: 'decline' };
            })
        );
        await updateIflow({ id: 'flow', files: [{ filepath: 'script.groovy', content: 'depois', appendMode: false }], autoDeploy: false, autoLayout: true }, ctx);
        expect(seen).toContain('O layout também será reorganizado.');
    });
});
