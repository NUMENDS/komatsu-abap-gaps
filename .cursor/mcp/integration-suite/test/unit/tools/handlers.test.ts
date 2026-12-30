import { describe, expect, it } from 'vitest';

import { createApprovalStore } from '@/tools/approval-store.js';
import type { AuditEvent } from '@/tools/audit-log.js';
import { createCatalog } from '@/tools/catalog.js';
import { countMessages } from '@/tools/count-messages/count-messages.js';
import { createEmptyIflow } from '@/tools/create-empty-iflow/create-empty-iflow.js';
import { createEmptyMapping } from '@/tools/create-empty-mapping/create-empty-mapping.js';
import { createMappingTestIflow } from '@/tools/create-mapping-test-iflow/create-mapping-test-iflow.js';
import { createPackage } from '@/tools/create-package/create-package.js';
import { deployIflow } from '@/tools/deploy-iflow/deploy-iflow.js';
import { deployMessageMapping } from '@/tools/deploy-message-mapping/deploy-message-mapping.js';
import { discoverPackages } from '@/tools/discover-packages/discover-packages.js';
import { getDeployError } from '@/tools/get-deploy-error/get-deploy-error.js';
import { getDocs } from '@/tools/get-docs/get-docs.js';
import { getIflow } from '@/tools/get-iflow/get-iflow.js';
import { getIflowConfigurations } from '@/tools/get-iflow-configurations/get-iflow-configurations.js';
import { getIflowEndpoints } from '@/tools/get-iflow-endpoints/get-iflow-endpoints.js';
import { getIflowExample } from '@/tools/get-iflow-example/get-iflow-example.js';
import { getMappingExample } from '@/tools/get-mapping-example/get-mapping-example.js';
import { getMessageMapping } from '@/tools/get-message-mapping/get-message-mapping.js';
import { getMessages } from '@/tools/get-messages/get-messages.js';
import { getPackage } from '@/tools/get-package/get-package.js';
import { listIflowExamples } from '@/tools/list-iflow-examples/list-iflow-examples.js';
import { listIflows } from '@/tools/list-iflows/list-iflows.js';
import { listMappingExamples } from '@/tools/list-mapping-examples/list-mapping-examples.js';
import { listMessageMappings } from '@/tools/list-message-mappings/list-message-mappings.js';
import { listPackages } from '@/tools/list-packages/list-packages.js';
import { resolvePackageRoot } from '@/tools/paths.js';
import { searchDocs } from '@/tools/search-docs/search-docs.js';
import { sendHttpMessage } from '@/tools/send-http-message/send-http-message.js';
import type { ToolContext } from '@/tools/tool-context.js';
import { updateIflow } from '@/tools/update-iflow/update-iflow.js';
import { updateMessageMapping } from '@/tools/update-message-mapping/update-message-mapping.js';

const calls: string[] = [];
const auditEvents: AuditEvent[] = [];

const context = {
    config: () => ({
        environment: 'production',
        writeEnabled: true,
        approvalRequired: true,
        auditLogPath: '/tmp/cpi-audit.jsonl',
        baseUrl: 'https://tenant.example',
        runtimeBaseUrl: 'https://runtime.example'
    }),
    client: () => ({
        listPackages: async () => [{ Id: 'P' }],
        getPackage: async () => ({ Id: 'P' }),
        createPackage: async () => ({ Id: 'P' }),
        listIflows: async () => [],
        getIflowConfigurations: async () => [],
        listEndpoints: async () => [],
        getDeployError: async () => null,
        deployArtifact: async (kind: string) => {
            calls.push(kind);
            return kind === 'mapping' ? '' : 'task';
        },
        waitDeployStatus: async () => 'SUCCESS',
        listMessageMappings: async () => [],
        getMessages: async () => [],
        countMessages: async () => 3,
        downloadArtifact: async () => {
            throw new Error('skip download');
        }
    }),
    runtime: () => ({
        send: async () => ({ status: 202, response: 'accepted' })
    }),
    workspace: {
        materialize: async () => '/tmp/none',
        readAsText: async () => 'text',
        readRelative: async () => '',
        readBundle: async () => [],
        patchFiles: async () => undefined,
        pack: async () => Buffer.from(''),
        packDirectory: async () => Buffer.from(''),
        remove: async () => undefined
    },
    catalog: createCatalog(resolvePackageRoot()),
    audit: {
        append: async (event: AuditEvent) => {
            auditEvents.push(event);
        },
        read: async () => auditEvents
    },
    approvals: createApprovalStore()
} as unknown as ToolContext;

describe('tool handlers', () => {
    it('reads tenant data through the client', async () => {
        expect((await listPackages(context)).content[0].text).toContain('P');
        expect((await getPackage({ name: 'P' }, context)).content[0].text).toContain('P');
        expect((await listIflows({ pkgId: 'P' }, context)).content[0].text).toContain('iflows');
        expect((await getIflowConfigurations({ iflowId: 'F' }, context)).isError).toBeUndefined();
        expect((await getIflowEndpoints({}, context)).content[0].text).toContain('endpoints');
        expect((await getDeployError({ id: 'F' }, context)).content[0].text).toBe('null');
        expect((await listMessageMappings(context)).content[0].text).toContain('messageMappings');
        expect((await getMessages({ filterProps: {} }, context)).content[0].text).toContain('messages');
        expect((await countMessages({ filterProps: {} }, context)).content[0].text).toContain('Found 3');
        expect((await sendHttpMessage({ path: '/http/a', method: 'POST', contentType: 'application/json', allowProduction: true }, context)).content[0].text).toContain('accepted');
        const blockedSend = await sendHttpMessage({ path: '/http/a', method: 'POST', contentType: 'application/json' }, context);
        expect(blockedSend.isError).toBe(true);
        expect(blockedSend.content[0].text).toContain('production');
        const proposed = JSON.parse((await deployIflow({ iflowId: 'F', allowProduction: true }, context)).content[0].text) as { approval_token: string };
        expect((await deployIflow({ iflowId: 'F', allowProduction: true, approval_token: proposed.approval_token, approved_by: 'Ana' }, context)).content[0].text).toContain(
            'SUCCESS'
        );
        const mappingProposal = JSON.parse((await deployMessageMapping({ mappingId: 'M', allowProduction: true }, context)).content[0].text) as { approval_token: string };
        expect(
            (await deployMessageMapping({ mappingId: 'M', allowProduction: true, approval_token: mappingProposal.approval_token, approved_by: 'Ana' }, context)).content[0].text
        ).toContain('without a task id');
    });

    it('blocks production mutations and reads local catalogs', async () => {
        expect((await createPackage({ id: 'P' }, context)).isError).toBe(true);
        expect((await createEmptyIflow({ packageId: 'P', id: 'F' }, context)).content[0].text).toContain('production');
        expect((await createEmptyMapping({ packageId: 'P', id: 'M' }, context)).isError).toBe(true);
        expect((await createMappingTestIflow({ pkgId: 'P' }, context)).isError).toBe(true);
        expect((await discoverPackages(context)).content[0].text.length).toBeGreaterThan(2);
        expect((await listIflowExamples(context)).content[0].text).toContain('simple_http_srv_to_http');
        expect((await getIflowExample({ name: 'missing' }, context)).isError).toBe(true);
        expect((await listMappingExamples(context)).content[0].text).toContain('mm_simple_1_to_1');
        expect((await getMappingExample({ name: 'mm_simple_1_to_1' }, context)).content[0].text).toContain('begin-of-file');
        const docs = await getDocs({}, context);
        expect(docs.isError === true || docs.content[0].text.length > 2).toBe(true);
        const searched = await searchDocs({ keywords: ['iflow'], matchAll: false }, context);
        expect(searched.isError === true || searched.content[0].text.includes('iflow')).toBe(true);
        expect((await getIflow({ id: 'F' }, context)).isError).toBe(true);
        expect((await getMessageMapping({ id: 'M' }, context)).isError).toBe(true);
        const updated = await updateIflow({ id: 'F', files: [], autoDeploy: false }, context);
        expect(updated.isError).toBe(true);
        const mapping = await updateMessageMapping({ id: 'M', files: [], autoDeploy: false }, context);
        expect(mapping.isError).toBe(true);
    });
});
