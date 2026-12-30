import AdmZip from 'adm-zip';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, describe, expect, it } from 'vitest';

import { createEchoMappingIflow, readIflowText, updateArtifactContent } from '@/tools/artifact-content.js';
import { createBundleWorkspace } from '@/tools/bundle-workspace.js';
import { createCatalog } from '@/tools/catalog.js';
import { resolvePackageRoot } from '@/tools/paths.js';
import { createRuntimeHttpClient } from '@/tools/runtime-http-client.js';
import type { ToolContext } from '@/tools/tool-context.js';
import { CpiError } from '@/types/errors.js';
import type { TenantConfig } from '@/types/tenant-config.js';

import { jsonResponse, scriptedFetch } from '@tests/helpers/http.js';

const folders: string[] = [];

afterEach(async () => {
    await Promise.all(folders.splice(0).map(async (folder) => rm(folder, { recursive: true, force: true })));
});

describe('bundle workspace', () => {
    it('round-trips files and rejects paths that escape the root', async () => {
        const workspace = createBundleWorkspace();
        const source = await mkdtemp(join(tmpdir(), 'is-src-'));
        folders.push(source);
        await writeFile(join(source, 'note.txt'), 'hello');
        const zip = await workspace.packDirectory(source);
        const extracted = await workspace.materialize('flow 1', zip);
        folders.push(extracted);
        expect(await workspace.readAsText(extracted)).toContain('note.txt');
        await workspace.patchFiles(extracted, [{ filepath: 'src/main/resources/extra.txt', content: 'v2', appendMode: false }]);
        await workspace.patchFiles(extracted, [{ filepath: 'src/main/resources/extra.txt', content: '!', appendMode: true }]);
        const packed = await workspace.pack(extracted);
        const again = await workspace.materialize('flow', packed);
        folders.push(again);
        expect(await readFile(join(again, 'src/main/resources/extra.txt'), 'utf8')).toBe('v2!');
        await expect(workspace.patchFiles(extracted, [{ filepath: '../outside.txt', content: 'x', appendMode: false }])).rejects.toBeInstanceOf(CpiError);
        await workspace.remove(extracted);
    });
});

describe('catalog', () => {
    it('lists shipped examples and the discover catalog', async () => {
        const catalog = createCatalog(resolvePackageRoot());
        expect(catalog.iflowExamples().map((example) => example.name)).toContain('simple_http_srv_to_http');
        expect(catalog.mappingExamples().map((example) => example.name)).toContain('mm_simple_1_to_1');
        const example = await catalog.readExample('iflow', 'if_simple_http_message_mapping');
        expect(example).toContain('---begin-of-file---');
        expect(await catalog.readDiscoverPackages()).toContain('{');
        await expect(catalog.readExample('mapping', 'missing')).rejects.toThrow(/Unknown example/);
        await expect(catalog.readDoc('../package.json')).rejects.toThrow(/escapes/);
        try {
            const matches = await catalog.searchDocs(['iflow'], false);
            expect(Object.keys(matches).length).toBeGreaterThan(0);
        } catch (error) {
            expect(error).toBeInstanceOf(CpiError);
            expect((error as Error).message).toMatch(/snapshot|Narrow the keywords/);
        }
    });
});

describe('runtime http client', () => {
    const runtimeConfig: TenantConfig = {
        baseUrl: 'https://tenant.example',
        tokenUrl: 'https://auth.example/token',
        clientId: 'design',
        clientSecret: 'design-secret',
        environment: 'development',
        writeEnabled: false,
        approvalRequired: true,
        auditLogPath: '/tmp/cpi-audit.jsonl',
        runtimeBaseUrl: 'https://runtime.example',
        runtimeTokenUrl: 'https://auth.example/runtime',
        runtimeClientId: 'runtime',
        runtimeClientSecret: 'runtime-secret'
    };

    it('sends a message with a runtime token and caches it', async () => {
        const script = scriptedFetch([() => jsonResponse({ access_token: 'rt', expires_in: 3600 }), () => jsonResponse('ok', 200), () => jsonResponse('ok', 200)]);
        const client = createRuntimeHttpClient(runtimeConfig, script.fetch);
        const first = await client.send({ path: 'http/orders', method: 'POST', contentType: 'text/plain', body: 'a', headers: [{ key: 'X-Test', value: '1' }] });
        const second = await client.send({ path: '/http/orders', method: 'GET', contentType: 'application/json' });
        expect(first).toEqual({ status: 200, response: 'ok' });
        expect(second.status).toBe(200);
        expect(script.calls[1].url).toBe('https://runtime.example/http/orders');
        expect(script.calls.filter((call) => call.url === 'https://auth.example/runtime')).toHaveLength(1);
        expect(script.calls[1].init?.headers?.['X-Test']).toBe('1');
    });

    it('fails clearly when runtime credentials or the token endpoint reject the call', async () => {
        expect(() => createRuntimeHttpClient({ ...runtimeConfig, runtimeClientId: undefined })).toThrow(/Runtime HTTP credentials/);
        const denied = scriptedFetch([() => jsonResponse('no', 401)]);
        await expect(createRuntimeHttpClient(runtimeConfig, denied.fetch).send({ path: '/http/a', method: 'POST', contentType: 'application/json' })).rejects.toThrow(
            /Runtime authentication failed/
        );
        const garbage = scriptedFetch([() => jsonResponse('nope', 200)]);
        await expect(createRuntimeHttpClient(runtimeConfig, garbage.fetch).send({ path: '/http/a', method: 'GET', contentType: 'application/json' })).rejects.toThrow(
            /Invalid response/
        );
        const serverError = scriptedFetch([() => jsonResponse({ access_token: 'rt', expires_in: 10 }), () => jsonResponse('down', 503)]);
        await expect(createRuntimeHttpClient(runtimeConfig, serverError.fetch).send({ path: '/http/a', method: 'POST', contentType: 'application/json' })).rejects.toThrow(
            /HTTP 503/
        );
    });

    it('returns the response instead of throwing when throwOnServerError is false', async () => {
        const script = scriptedFetch([() => jsonResponse({ access_token: 'rt', expires_in: 3600 }), () => jsonResponse('boom', 500, { sap_messageprocessinglogid: 'mpl-500' })]);
        const result = await createRuntimeHttpClient(runtimeConfig, script.fetch).send({
            path: '/http/a',
            method: 'POST',
            contentType: 'application/json',
            throwOnServerError: false
        });
        expect(result).toEqual({ status: 500, response: 'boom', headers: { SAP_MessageProcessingLogID: 'mpl-500' } });
    });

    it('still throws on 500 when throwOnServerError is omitted', async () => {
        const script = scriptedFetch([() => jsonResponse({ access_token: 'rt', expires_in: 3600 }), () => jsonResponse('boom', 500)]);
        await expect(createRuntimeHttpClient(runtimeConfig, script.fetch).send({ path: '/http/a', method: 'POST', contentType: 'application/json' })).rejects.toThrow(/HTTP 500/);
    });
});

describe('artifact content', () => {
    it('updates an iFlow bundle and creates the echo mapping iFlow', async () => {
        const calls: string[] = [];
        const context = {
            config: () => ({ environment: 'development', writeEnabled: true, approvalRequired: true, baseUrl: 'https://tenant.example', runtimeBaseUrl: 'https://tenant.example' }),
            client: () => ({
                downloadArtifact: async () => {
                    calls.push('download');
                    const archive = new AdmZip();
                    archive.addFile('keep.txt', Buffer.from('keep'));
                    return archive.toBuffer();
                },
                uploadArtifact: async () => {
                    calls.push('upload');
                },
                readArtifactVersion: async () => '1.0.0',
                saveArtifactVersion: async (_kind: string, _id: string, version: string) => {
                    calls.push(version);
                },
                deployArtifact: async () => 'task',
                waitDeployStatus: async () => 'SUCCESS',
                deleteArtifact: async () => {
                    throw new Error('missing');
                },
                createArtifact: async () => {
                    calls.push('create');
                }
            }),
            workspace: createBundleWorkspace(),
            catalog: createCatalog(resolvePackageRoot()),
            runtime: () => ({ send: async () => ({ status: 200, response: '' }) })
        } as unknown as ToolContext;

        const updated = await updateArtifactContent({
            kind: 'iflow',
            id: 'flow',
            files: [{ filepath: 'src/added.txt', content: 'new', appendMode: false }],
            autoDeploy: true,
            context,
            resultKey: 'iflowUpdate',
            swallowDeployError: false
        });
        expect(updated).toContain('SUCCESS');
        expect(calls).toEqual(['download', 'upload', '1.0.1']);
        await createEchoMappingIflow('PKG', undefined, context);
        expect(calls).toContain('create');
    });

    it('reads an iFlow as text', async () => {
        const archive = new AdmZip();
        archive.addFile('src/main/resources/a.txt', Buffer.from('body'));
        const context = {
            client: () => ({ downloadArtifact: async () => archive.toBuffer() }),
            workspace: createBundleWorkspace()
        } as unknown as ToolContext;
        expect(await readIflowText('flow', context)).toContain('body');
    });
});
