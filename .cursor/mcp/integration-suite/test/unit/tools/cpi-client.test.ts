import { describe, expect, it } from 'vitest';

import { createCpiClient } from '@/tools/cpi-client.js';
import { AuthError, ODataError } from '@/types/errors.js';
import type { TenantConfig } from '@/types/tenant-config.js';

import { jsonResponse, scriptedFetch } from '@tests/helpers/http.js';

const config: TenantConfig = {
    baseUrl: 'https://tenant.example',
    tokenUrl: 'https://auth.example/oauth/token',
    clientId: 'cid',
    clientSecret: 'secret',
    environment: 'development',
    writeEnabled: false,
    approvalRequired: true,
    auditLogPath: '/tmp/cpi-audit.jsonl',
    runtimeBaseUrl: 'https://runtime.example'
};

const token = () => jsonResponse({ access_token: 'jwt', expires_in: 3600 });
const csrf = () => jsonResponse({}, 200, { 'x-csrf-token': 'csrf-token', 'set-cookie': 'JSESSIONID=abc; Path=/' });

describe('createCpiClient', () => {
    it('lists packages with a cached token', async () => {
        const script = scriptedFetch([() => token(), () => jsonResponse({ d: { results: [{ Id: 'PKG' }] } }), () => jsonResponse({ d: { Id: 'PKG' } })]);
        const client = createCpiClient(config, { fetch: script.fetch });
        await expect(client.listPackages()).resolves.toEqual([{ Id: 'PKG' }]);
        await expect(client.getPackage('PKG')).resolves.toEqual({ Id: 'PKG' });
        expect(script.calls.filter((call) => call.url.includes('oauth'))).toHaveLength(1);
        expect(script.calls[1].url).toBe('https://tenant.example/api/v1/IntegrationPackages');
    });

    it('creates a package after the CSRF handshake and retries a stale token', async () => {
        const script = scriptedFetch([
            () => token(),
            () => csrf(),
            () => jsonResponse({ error: 'expired' }, 401),
            () => token(),
            () => csrf(),
            () => jsonResponse({ d: { Id: 'NEW' } }, 201)
        ]);
        const client = createCpiClient(config, { fetch: script.fetch });
        await client.createPackage({ id: 'NEW', shortText: 'Hello' });
        const post = script.calls.find((call) => call.init?.method === 'POST' && call.url.endsWith('/IntegrationPackages'));
        expect(post?.init?.headers?.['X-CSRF-Token']).toBe('csrf-token');
        expect(post?.init?.headers?.Cookie).toBe('JSESSIONID=abc');
        expect(post?.init?.body).toContain('"ShortText":"Hello"');
    });

    it('refreshes CSRF once after a 403', async () => {
        const script = scriptedFetch([
            () => token(),
            () => csrf(),
            () => jsonResponse('forbidden', 403),
            () => jsonResponse({}, 200, { 'x-csrf-token': 'next', 'set-cookie': 'JSESSIONID=next' }),
            () => jsonResponse({}, 204)
        ]);
        const client = createCpiClient(config, { fetch: script.fetch });
        await client.deleteArtifact('iflow', 'old');
        expect(script.calls.filter((call) => call.init?.headers?.['X-CSRF-Token'] === 'Fetch')).toHaveLength(2);
    });

    it('surfaces OData and authentication failures without the secret', async () => {
        const denied = scriptedFetch([() => jsonResponse('nope', 401)]);
        await expect(createCpiClient(config, { fetch: denied.fetch }).listPackages()).rejects.toBeInstanceOf(AuthError);
        const badJson = scriptedFetch([() => jsonResponse('not-json', 200)]);
        await expect(createCpiClient(config, { fetch: badJson.fetch }).listPackages()).rejects.toBeInstanceOf(AuthError);
        const emptyToken = scriptedFetch([() => jsonResponse({ expires_in: 1 }, 200)]);
        await expect(createCpiClient(config, { fetch: emptyToken.fetch }).listPackages()).rejects.toBeInstanceOf(AuthError);
        const missingCsrf = scriptedFetch([() => token(), () => jsonResponse({}, 200, { 'x-csrf-token': 'Required' })]);
        const client = createCpiClient(config, { fetch: missingCsrf.fetch });
        await expect(client.createPackage({ id: 'X' })).rejects.toBeInstanceOf(ODataError);
        const broken = scriptedFetch([() => token(), () => jsonResponse('<error>missing</error>', 404)]);
        await expect(createCpiClient(config, { fetch: broken.fetch }).getPackage('missing')).rejects.toThrow(/HTTP 404/);
        await expect(createCpiClient(config, { fetch: denied.fetch }).listPackages()).rejects.toThrow(/service key/);
    });

    it('uses basic authentication when OAuth is absent', async () => {
        const script = scriptedFetch([() => jsonResponse({ d: { results: [] } })]);
        const basic = createCpiClient(
            {
                baseUrl: 'https://tenant.example',
                username: 'user',
                password: 'pass',
                environment: 'test',
                writeEnabled: false,
                approvalRequired: true,
                auditLogPath: '/tmp/cpi-audit.jsonl',
                runtimeBaseUrl: 'https://tenant.example'
            },
            { fetch: script.fetch }
        );
        await basic.listPackages();
        expect(script.calls[0].init?.headers?.Authorization).toBe(`Basic ${Buffer.from('user:pass').toString('base64')}`);
    });

    it('uploads, versions and deploys an artifact', async () => {
        const script = scriptedFetch([
            () => token(),
            () => jsonResponse({ d: { Version: '1.0.0' } }),
            () => csrf(),
            () => jsonResponse({}, 200),
            () => jsonResponse({ d: { TaskId: 'task-1' } }, 202),
            () => jsonResponse({ d: { Status: 'DEPLOYING' } }),
            () => jsonResponse({ d: { Status: 'SUCCESS' } })
        ]);
        const client = createCpiClient(config, { fetch: script.fetch, sleep: async () => undefined });
        expect(await client.readArtifactVersion('iflow', 'flow')).toBe('1.0.0');
        await client.uploadArtifact('mapping', 'map', 'YmFzZTY0');
        const uploadBody = String(script.calls.find((call) => String(call.init?.body ?? '').includes('ArtifactContent'))?.init?.body);
        expect(uploadBody).toContain('"Name":"map"');
        expect(uploadBody).not.toContain('"Id"');
        expect(await client.deployArtifact('iflow', 'flow')).toBe('task-1');
        await expect(client.waitDeployStatus('task-1')).resolves.toBe('SUCCESS');
    });

    it('returns the last deploy status when polling times out and reads runtime errors', async () => {
        const polling = scriptedFetch([() => token(), () => jsonResponse({ d: { Status: 'DEPLOYING' } })]);
        const client = createCpiClient(config, { fetch: polling.fetch, sleep: async () => undefined });
        await expect(client.waitDeployStatus('task')).resolves.toBe('DEPLOYING');
        const emptyStatus = scriptedFetch([() => token(), () => jsonResponse({ d: {} })]);
        await expect(createCpiClient(config, { fetch: emptyStatus.fetch }).waitDeployStatus('task')).rejects.toThrow(/deployment status/);
        const noVersion = scriptedFetch([() => token(), () => jsonResponse({ d: {} })]);
        await expect(createCpiClient(config, { fetch: noVersion.fetch }).readArtifactVersion('iflow', 'flow')).rejects.toThrow(/version/);
        const errorText = scriptedFetch([() => token(), () => jsonResponse('adapter failed')]);
        const errorClient = createCpiClient(config, { fetch: errorText.fetch });
        await expect(errorClient.getDeployError('flow')).resolves.toBe('adapter failed');
        expect(errorText.calls.at(-1)?.init?.headers?.Accept).toBe('application/xml');
        const noError = scriptedFetch([() => token(), () => jsonResponse('   ')]);
        await expect(createCpiClient(config, { fetch: noError.fetch }).getDeployError('flow')).resolves.toBeNull();
    });

    it('lists endpoints, iflows, mappings and configurations', async () => {
        const script = scriptedFetch([
            () => token(),
            () => jsonResponse({ d: { results: [{ Id: 'Name=orders', Protocol: 'REST', Name: 'flow' }] } }),
            () => jsonResponse({ d: { results: [{ Id: 'FLOW' }] } }),
            () => jsonResponse({ d: { results: [{ ParameterKey: 'User' }] } }),
            () => jsonResponse({ d: { results: [{ Id: 'MAP' }] } })
        ]);
        const client = createCpiClient(config, { fetch: script.fetch });
        const endpoints = await client.listEndpoints('flow');
        expect(endpoints[0].URL).toBe('https://runtime.example/http/orders');
        expect(script.calls[1].url).toContain('$filter=');
        await expect(client.listIflows('PKG')).resolves.toEqual([{ Id: 'FLOW' }]);
        await expect(client.getIflowConfigurations('FLOW')).resolves.toEqual([{ ParameterKey: 'User' }]);
        await expect(client.listMessageMappings()).resolves.toEqual([{ Id: 'MAP' }]);
        const plainTask = scriptedFetch([() => token(), () => csrf(), () => jsonResponse('plain-task', 202)]);
        await expect(createCpiClient(config, { fetch: plainTask.fetch }).deployArtifact('mapping', 'map')).resolves.toBe('plain-task');
    });

    it('enriches message logs and counts them', async () => {
        const attachment = { Id: 'att-1', Name: 'body.xml' };
        const script = scriptedFetch([
            () => token(),
            () => jsonResponse({ d: { results: [{ MessageGuid: 'guid-1', Status: 'FAILED' }] } }),
            () => jsonResponse({ d: { Adapter: 'HTTP' } }),
            () => jsonResponse({ d: { results: [{ Name: 'po' }] } }),
            () => jsonResponse({ d: { results: [attachment] } }),
            () => jsonResponse('payload'),
            () => jsonResponse({ d: { results: [{ Text: 'boom' }] } }),
            () => jsonResponse('boom text'),
            () => jsonResponse('2')
        ]);
        const client = createCpiClient(config, { fetch: script.fetch });
        const messages = (await client.getMessages({ status: ['FAILED'], integrationFlowId: 'flow' })) as Array<Record<string, unknown>>;
        expect(messages[0].errorInformationValue).toBe('boom text');
        expect(messages[0].messageAttachmentFiles).toEqual([{ description: 'body.xml', data: 'payload' }]);
        await expect(client.countMessages({})).resolves.toBe(2);
        const badCount = scriptedFetch([() => token(), () => jsonResponse('nope')]);
        await expect(createCpiClient(config, { fetch: badCount.fetch }).countMessages({})).rejects.toThrow(/not a number/);
    });

    it('skips message enrichment when a navigation fails and ignores messages without a guid', async () => {
        const script = scriptedFetch([
            () => token(),
            () => jsonResponse({ d: { results: [{ Status: 'COMPLETED' }, { MessageGuid: 'guid-2', Status: 'COMPLETED' }] } }),
            () => jsonResponse('missing', 404),
            () => jsonResponse('missing', 404),
            () => jsonResponse('missing', 404)
        ]);
        const client = createCpiClient(config, { fetch: script.fetch });
        const messages = (await client.getMessages({})) as Array<Record<string, unknown>>;
        expect(messages).toHaveLength(2);
        expect(messages[1].adapterAttributes).toBeUndefined();
    });

    it('downloads an artifact as a buffer and creates one with content', async () => {
        const bytes = Buffer.from('PK');
        const script = scriptedFetch([
            () => token(),
            () => ({
                status: 200,
                headers: { get: () => null, getSetCookie: () => [] },
                text: async () => '',
                arrayBuffer: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)
            }),
            () => csrf(),
            () => jsonResponse({}, 201)
        ]);
        const client = createCpiClient(config, { fetch: script.fetch });
        const downloaded = await client.downloadArtifact('iflow', 'flow');
        expect(downloaded.equals(bytes)).toBe(true);
        await client.createArtifact('iflow', { id: 'flow', packageId: 'PKG', artifactContentBase64: 'UEs=' });
        expect(script.calls.at(-1)?.init?.body).toContain('ArtifactContent');
    });
});
