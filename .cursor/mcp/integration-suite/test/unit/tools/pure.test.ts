import { describe, expect, it } from 'vitest';

import { buildEndpointUrl } from '@/tools/endpoint-url.js';
import { buildMessageFilter, bumpPatch } from '@/tools/message-filter.js';
import { asRecord, entityKey, odataString, readString, snippet, unwrapOData } from '@/tools/odata.js';
import { assertMutationAllowed } from '@/tools/production-guard.js';
import { formatToolError, runTool } from '@/tools/respond.js';
import { CpiError, ProductionGuardError, WriteDisabledError } from '@/types/errors.js';
import type { TenantConfig } from '@/types/tenant-config.js';

const devConfig = { environment: 'development', writeEnabled: true } as TenantConfig;
const prodConfig = { environment: 'production', writeEnabled: true } as TenantConfig;
const readOnlyConfig = { environment: 'development', writeEnabled: false } as TenantConfig;

describe('odata helpers', () => {
    it('quotes and unwraps OData payloads', () => {
        expect(odataString("a'b")).toBe("'a''b'");
        expect(entityKey('pkg')).toBe("('pkg')");
        expect(unwrapOData<string[]>({ d: { results: ['a'] } })).toEqual(['a']);
        expect(unwrapOData<{ Id: string }>({ d: { Id: '1' } })).toEqual({ Id: '1' });
        expect(unwrapOData<number>(3)).toBe(3);
        expect(readString(asRecord({ Id: 'X' }), 'Name', 'Id')).toBe('X');
        expect(readString(asRecord(null), 'Id')).toBe('');
        expect(snippet('a'.repeat(20), 5)).toBe('aaaaa…');
    });
});

describe('message filter and version', () => {
    it('builds clauses and bumps a patch version', () => {
        const filter = buildMessageFilter({
            logStart: '2017-04-13T15:51:04',
            logEnd: '2017-04-14T15:51:04',
            integrationFlowId: 'flow',
            status: ['FAILED', 'COMPLETED'],
            sender: 'S',
            receiver: 'R',
            msgGuid: 'guid'
        });
        expect(filter).toContain("LogStart ge datetime'2017-04-13T15:51:04'");
        expect(filter).toContain("(Status eq 'FAILED' or Status eq 'COMPLETED')");
        expect(buildMessageFilter({})).toBeUndefined();
        expect(bumpPatch('1.2.3')).toBe('1.2.4');
    });

    it('rejects bad dates and versions', () => {
        expect(() => buildMessageFilter({ logStart: 'yesterday' })).toThrow(CpiError);
        expect(() => bumpPatch('active')).toThrow(CpiError);
    });
});

describe('endpoint url', () => {
    it('prefixes known protocols and skips unknown ones', () => {
        expect(buildEndpointUrl({ id: 'name=orders', protocol: 'REST' }, 'https://rt.example/')).toBe('https://rt.example/http/orders');
        expect(buildEndpointUrl({ id: 'name=edi', protocol: 'AS2' }, 'https://rt.example')).toBe('https://rt.example/as2/as2/edi');
        expect(buildEndpointUrl({ id: 'name=soap', protocol: 'SOAP' }, 'https://rt.example')).toBe('https://rt.example/cfx/soapapi/soap');
        expect(buildEndpointUrl({ id: 'broken', protocol: 'JMS' }, 'https://rt.example')).toBe('');
    });
});

describe('production guard', () => {
    it('blocks production mutations unless explicitly allowed', () => {
        expect(() => assertMutationAllowed(prodConfig, undefined)).toThrow(ProductionGuardError);
        expect(() => assertMutationAllowed(prodConfig, false)).toThrow(ProductionGuardError);
        expect(() => assertMutationAllowed(prodConfig, true)).not.toThrow();
        expect(() => assertMutationAllowed(devConfig, undefined)).not.toThrow();
        expect(() => assertMutationAllowed(readOnlyConfig, true)).toThrow(WriteDisabledError);
    });
});

describe('runTool', () => {
    it('returns text and maps thrown errors', async () => {
        await expect(runTool(async () => 'ok')).resolves.toEqual({ content: [{ type: 'text', text: 'ok' }] });
        const failed = await runTool(async () => {
            throw new Error('boom');
        });
        expect(failed.isError).toBe(true);
        expect(failed.content[0].text).toBe('boom');
        expect(formatToolError('plain')).toBe('plain');
    });
});
