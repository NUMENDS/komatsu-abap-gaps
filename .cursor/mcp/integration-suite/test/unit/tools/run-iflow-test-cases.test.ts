import { describe, expect, it } from 'vitest';

import type { AuditEvent } from '@/tools/audit-log.js';
import { jsonPathExists } from '@/tools/run-iflow-test-cases/json-path.js';
import { correlateMpl, durationMs, parseMplDate } from '@/tools/run-iflow-test-cases/mpl.js';
import { runIflowTestCases } from '@/tools/run-iflow-test-cases/run-iflow-test-cases.js';
import type { ToolContext } from '@/tools/tool-context.js';
import type { MessageFilter } from '@/types/cpi-models.js';

describe('json path', () => {
    it('reads object and array paths', () => {
        expect(jsonPathExists('{"customer":{"id":"ALFKI"}}', '$.customer.id')).toBe(true);
        expect(jsonPathExists('{"items":[{"name":"Luke"}]}', '$.items[0].name')).toBe(true);
        expect(jsonPathExists('{"customer":null}', '$.customer')).toBe(false);
    });
});

describe('mpl helpers', () => {
    it('reads the OData /Date(...)/ and ISO formats', () => {
        expect(parseMplDate('/Date(1733000000000)/')).toBe(1733000000000);
        expect(parseMplDate('/Date(1733000000000+0000)/')).toBe(1733000000000);
        expect(parseMplDate('2026-12-01T10:00:05.000Z')).toBe(Date.parse('2026-12-01T10:00:05.000Z'));
        expect(parseMplDate('not a date')).toBeUndefined();
    });

    it('computes the duration from LogStart and LogEnd in both formats', () => {
        expect(durationMs({ LogStart: '/Date(1000)/', LogEnd: '/Date(2500)/' })).toBe(1500);
        expect(durationMs({ logStart: '2026-12-01T10:00:00.000Z', logEnd: '2026-12-01T10:00:02.500Z' })).toBe(2500);
        expect(durationMs({ ProcessingTime: 33 })).toBe(33);
        expect(durationMs({})).toBeUndefined();
    });

    it('subtracts a 5s clock margin from the LogStart filter', async () => {
        const filters: MessageFilter[] = [];
        const startedAt = new Date('2026-12-01T10:00:00.000Z');
        await correlateMpl({
            iflowId: 'flow',
            startedAt,
            used: new Set<string>(),
            getMessages: async (filter: MessageFilter) => {
                filters.push(filter);
                return [];
            },
            sleep: async () => undefined
        });
        expect(filters[0].logStart).toBe('2026-12-01T09:59:55');
    });

    it('polls the msgGuid when the MPL only shows up on the third attempt', async () => {
        const filters: MessageFilter[] = [];
        let attempts = 0;
        const message = await correlateMpl({
            iflowId: 'flow',
            mplId: 'mpl-target',
            startedAt: new Date('2026-12-01T10:00:00.000Z'),
            used: new Set<string>(),
            getMessages: async (filter: MessageFilter) => {
                filters.push(filter);
                attempts += 1;
                return attempts < 3 ? [] : [{ MessageGuid: 'mpl-target', Status: 'FAILED' }];
            },
            sleep: async () => undefined
        });
        expect(message?.MessageGuid).toBe('mpl-target');
        expect(filters).toHaveLength(3);
        expect(filters.every((filter) => filter.msgGuid === 'mpl-target')).toBe(true);
    });

    it('does not accept a different guid on the exact lookup', async () => {
        const message = await correlateMpl({
            iflowId: 'flow',
            mplId: 'mpl-target',
            startedAt: new Date('2026-12-01T10:00:00.000Z'),
            used: new Set<string>(),
            getMessages: async (filter: MessageFilter) => {
                if (filter.msgGuid) {
                    return [{ MessageGuid: 'mpl-other', Status: 'COMPLETED', LogStart: '/Date(1000)/' }];
                }
                return [{ MessageGuid: 'mpl-target', Status: 'FAILED', LogStart: '/Date(2000)/' }];
            },
            sleep: async () => undefined
        });
        expect(message?.MessageGuid).toBe('mpl-target');
    });
});

interface Fixture {
    context: ToolContext;
    events: AuditEvent[];
    filters: MessageFilter[];
    requests: Array<Record<string, unknown>>;
}

const fixture = (options: {
    mplIds?: string[];
    messages: Array<(filter: MessageFilter) => unknown>;
    environment?: 'development' | 'production';
    responses?: Array<{ status: number; response: string; headers?: Record<string, string> } | Error>;
}): Fixture => {
    const events: AuditEvent[] = [];
    const filters: MessageFilter[] = [];
    const requests: Array<Record<string, unknown>> = [];
    let sendCount = 0;
    const context = {
        config: () => ({
            environment: options.environment ?? 'development',
            writeEnabled: false,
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
        runtime: () => ({
            send: async (request: Record<string, unknown>) => {
                requests.push(request);
                const index = sendCount;
                const scripted = options.responses?.[index];
                sendCount += 1;
                if (scripted instanceof Error) {
                    throw scripted;
                }
                if (scripted) {
                    return scripted;
                }
                const id = options.mplIds?.[index];
                return { status: 200, response: '{"ok":true}', headers: id ? { SAP_MessageProcessingLogID: id } : undefined };
            }
        }),
        client: () => ({
            getMessages: async (filter: MessageFilter) => {
                filters.push(filter);
                const index = Math.min(filters.length - 1, options.messages.length - 1);
                return options.messages[index](filter);
            }
        })
    } as unknown as ToolContext;
    return { context, events, filters, requests };
};

const parse = (result: {
    content: Array<{ text: string }>;
}): { results: Array<{ name: string; passed: boolean; reason: string; httpStatus?: number; mplStatus?: string; durationMs?: number }>; averageDurationMs: number | null } =>
    JSON.parse(result.content[0].text);

describe('run_iflow_test_cases', () => {
    it('correlates each case with its own MPL by the response header', async () => {
        const { context, filters } = fixture({
            mplIds: ['mpl-1', 'mpl-2'],
            messages: [
                (filter) => (filter.msgGuid === 'mpl-1' ? [{ MessageGuid: 'mpl-1', Status: 'COMPLETED', LogStart: '/Date(1000)/', LogEnd: '/Date(1040)/' }] : []),
                (filter) => (filter.msgGuid === 'mpl-2' ? [{ MessageGuid: 'mpl-2', Status: 'FAILED', LogStart: '/Date(2000)/', LogEnd: '/Date(2020)/' }] : [])
            ]
        });
        const result = parse(
            await runIflowTestCases(
                {
                    iflowId: 'northwind-swapi',
                    endpoint: '/http/northwind-swapi',
                    cases: [
                        { name: 'sucesso', payload: '{"customerId":"ALFKI"}', expected: { httpStatus: 200 } },
                        { name: 'payload invalido', payload: '', expected: { exception: true } }
                    ]
                },
                context
            )
        );
        expect(filters.map((filter) => filter.msgGuid)).toEqual(['mpl-1', 'mpl-2']);
        expect(result.results.map((item) => item.mplStatus)).toEqual(['COMPLETED', 'FAILED']);
        expect(result.results.map((item) => item.passed)).toEqual([true, true]);
        expect(result.averageDurationMs).toBe(30);
    });

    it('polls by LogStart after the call when no header is exposed', async () => {
        const seenAt = new Date().toISOString();
        const { context, filters } = fixture({
            messages: [() => [], () => [{ MessageGuid: 'new', Status: 'FAILED', LogStart: seenAt, LogEnd: seenAt }]]
        });
        const result = parse(
            await runIflowTestCases({ iflowId: 'flow', endpoint: '/http/flow', cases: [{ name: 'a', expected: { exception: true } }] }, context, { sleep: async () => undefined })
        );
        expect(filters.every((filter) => filter.logStart)).toBe(true);
        expect(filters[0].msgGuid).toBeUndefined();
        expect(filters[1].logStart).toBe(filters[0].logStart);
        expect(result.results[0]).toMatchObject({ passed: true, mplStatus: 'FAILED' });
    });

    it('records a missing MPL and only fails when the case expected an exception', async () => {
        const { context } = fixture({ messages: [() => []] });
        const result = parse(
            await runIflowTestCases(
                {
                    iflowId: 'flow',
                    endpoint: '/http/flow',
                    cases: [
                        { name: 'só http', expected: { httpStatus: 200 } },
                        { name: 'exceção', expected: { exception: true } }
                    ]
                },
                context,
                { sleep: async () => undefined }
            )
        );
        expect(result.results.map((item) => item.mplStatus)).toEqual(['não encontrado', 'não encontrado']);
        expect(result.results.map((item) => item.passed)).toEqual([true, false]);
        expect(result.averageDurationMs).toBeNull();
    });

    it('refuses a production run without allowProduction', async () => {
        const { context, events } = fixture({ environment: 'production', messages: [() => []] });
        const blocked = await runIflowTestCases({ iflowId: 'flow', endpoint: '/http/flow', cases: [{ name: 'a', expected: { httpStatus: 200 } }] }, context);
        expect(blocked.isError).toBe(true);
        expect(events[0]).toMatchObject({ tool: 'run_iflow_test_cases', artifact: 'flow', result: 'refused' });
    });

    it('judges a 500 case together with a success case instead of aborting', async () => {
        const { context, requests } = fixture({
            messages: [
                () => [{ MessageGuid: 'mpl-ok', Status: 'COMPLETED', LogStart: '/Date(1000)/', LogEnd: '/Date(1040)/' }],
                () => [{ MessageGuid: 'mpl-500', Status: 'FAILED', LogStart: '/Date(2000)/', LogEnd: '/Date(2020)/' }]
            ],
            responses: [
                { status: 200, response: '{"customer":{"CustomerID":"ALFKI"}}' },
                { status: 500, response: 'Internal Server Error', headers: { SAP_MessageProcessingLogID: 'mpl-500' } }
            ]
        });
        const result = parse(
            await runIflowTestCases(
                {
                    iflowId: 'northwind-swapi',
                    endpoint: '/http/northwind-swapi',
                    cases: [
                        { name: 'sucesso', payload: '{"customerId":"ALFKI"}', expected: { httpStatus: 200, jsonPath: '$.customer' } },
                        { name: 'payload invalido', payload: '', expected: { exception: true } }
                    ]
                },
                context,
                { sleep: async () => undefined }
            )
        );
        expect(result.results).toHaveLength(2);
        expect(result.results.map((item) => item.passed)).toEqual([true, true]);
        expect(result.results[1]).toMatchObject({ httpStatus: 500, mplStatus: 'FAILED', reason: 'ok' });
        expect(requests.every((request) => request.throwOnServerError === false)).toBe(true);
    });

    it('fails only the case whose call throws and keeps judging the next one', async () => {
        const { context } = fixture({
            messages: [() => [{ MessageGuid: 'mpl-ok', Status: 'COMPLETED', LogStart: '/Date(1000)/' }]],
            responses: [new Error('fetch failed'), { status: 200, response: '{"ok":true}' }]
        });
        const result = parse(
            await runIflowTestCases(
                {
                    iflowId: 'flow',
                    endpoint: '/http/flow',
                    cases: [
                        { name: 'rede', expected: { exception: true } },
                        { name: 'seguinte', expected: { httpStatus: 200 } }
                    ]
                },
                context,
                { sleep: async () => undefined }
            )
        );
        expect(result.results.map((item) => item.passed)).toEqual([false, true]);
        expect(result.results[0].reason).toContain('fetch failed');
        expect(result.results[1].httpStatus).toBe(200);
    });
});
