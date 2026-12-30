import { describe, expect, it } from 'vitest';

import { summarizeArtifactUpdate } from '@/tools/change-summary.js';
import type { ToolContext } from '@/tools/tool-context.js';

const SECRET = 'super-secret-value';

const workspace = (files: Record<string, string>): ToolContext['workspace'] =>
    ({
        materialize: async () => '/tmp/fake',
        readAsText: async () => '',
        readRelative: async (_folder: string, path: string) => files[path] ?? '',
        readBundle: async () => [],
        patchFiles: async () => undefined,
        pack: async () => Buffer.from(''),
        packDirectory: async () => Buffer.from(''),
        remove: async () => undefined
    }) as unknown as ToolContext['workspace'];

const context = (files: Record<string, string>): ToolContext =>
    ({
        config: () => ({
            environment: 'development',
            writeEnabled: true,
            approvalRequired: true,
            auditLogPath: '/tmp/a.jsonl',
            baseUrl: 'https://tenant.example',
            runtimeBaseUrl: 'https://tenant.example'
        }),
        client: () => ({ downloadArtifact: async () => Buffer.from('') }),
        workspace: workspace(files)
    }) as unknown as ToolContext;

describe('change summary', () => {
    it('counts added and removed lines per file', async () => {
        const summary = await summarizeArtifactUpdate({
            kind: 'iflow',
            id: 'flow',
            files: [{ filepath: 'src/main/resources/script/a.groovy', content: 'linha 1\nlinha 3', appendMode: false }],
            autoDeploy: false,
            context: context({ 'src/main/resources/script/a.groovy': 'linha 1\nlinha 2' })
        });
        expect(summary.overview).toContain('src/main/resources/script/a.groovy: +1 −1 linhas');
        expect(summary.overview.split('\n')[0]).toBe('Atualizar flow.');
        expect(summary.full).toContain('+ linha 3');
        expect(summary.full).toContain('- linha 2');
    });

    it('flags a removed fixed credential on the file line', async () => {
        const summary = await summarizeArtifactUpdate({
            kind: 'iflow',
            id: 'flow',
            files: [{ filepath: 'src/main/resources/script/a.groovy', content: 'def url = "https://example.com"', appendMode: false }],
            autoDeploy: false,
            context: context({ 'src/main/resources/script/a.groovy': `def password = "${SECRET}"` })
        });
        expect(summary.overview).toContain('credencial fixa removida');
        expect(summary.full).not.toContain(SECRET);
    });
});
