import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { guardProductionCall } from '@/tools/mutation-gate.js';
import { registerHandler } from '@/tools/register.js';
import { runTool } from '@/tools/respond.js';
import { jsonPathExists } from '@/tools/run-iflow-test-cases/json-path.js';
import { correlateMpl, durationMs, messageStatus } from '@/tools/run-iflow-test-cases/mpl.js';
import type { RuntimeResult } from '@/tools/runtime-http-client.js';
import { allowProductionField } from '@/tools/schemas.js';
import { type ToolContext, defaultToolContext } from '@/tools/tool-context.js';
import { ERROR_MESSAGE_STATUSES } from '@/types/cpi-models.js';
import type { ToolResult } from '@/types/tool-output.js';

const MPL_HEADER = 'SAP_MessageProcessingLogID';

const expectedField = z
    .object({
        httpStatus: z.number().optional().describe('Expected HTTP status'),
        text: z.string().optional().describe('Text that must appear in the response body'),
        jsonPath: z.string().optional().describe('Simple JSONPath that must exist, for example $.customer or $.items[0].name'),
        exception: z.boolean().optional().describe('True when the call must fail or land in an MPL error status')
    })
    .strict();

const schema = z
    .object({
        iflowId: z.string().describe('iFlow id used to read the message processing log'),
        endpoint: z.string().describe('Runtime path only, for example /http/myendpoint'),
        cases: z
            .array(
                z
                    .object({
                        name: z.string().describe('Case name'),
                        payload: z.string().optional().describe('Request body'),
                        headers: z
                            .array(z.object({ key: z.string(), value: z.string() }))
                            .optional()
                            .describe('Extra headers'),
                        expected: expectedField
                    })
                    .strict()
            )
            .min(1),
        allowProduction: allowProductionField
    })
    .strict();

type TestCase = z.infer<typeof schema>['cases'][number];

interface CaseResult {
    name: string;
    passed: boolean;
    reason: string;
    httpStatus?: number;
    mplStatus?: string;
    durationMs?: number;
}

export interface RunOptions {
    sleep?: (ms: number) => Promise<void>;
}

export async function runIflowTestCases(args: z.infer<typeof schema>, context: ToolContext, options: RunOptions = {}): Promise<ToolResult> {
    return runTool(async () => {
        await guardProductionCall(context, 'run_iflow_test_cases', args.iflowId, args.allowProduction);
        const results: CaseResult[] = [];
        const used = new Set<string>();
        for (const testCase of args.cases) {
            results.push(await runCase(args, testCase, context, used, options));
        }
        return JSON.stringify({ results, averageDurationMs: average(results) });
    });
}

const runCase = async (args: z.infer<typeof schema>, testCase: TestCase, context: ToolContext, used: Set<string>, options: RunOptions): Promise<CaseResult> => {
    const startedAt = new Date();
    let response: RuntimeResult;
    try {
        response = await sendCase(args, testCase, context);
    } catch (error) {
        return failure(testCase, errorMessage(error));
    }
    const correlated = await correlateSafe(args, response, context, startedAt, used, options);
    const result = judge(testCase, response, correlated.message);
    return correlated.error && !result.passed ? { ...result, reason: `${result.reason}; MPL não lido: ${correlated.error}` } : result;
};

const sendCase = (args: z.infer<typeof schema>, testCase: TestCase, context: ToolContext): Promise<RuntimeResult> =>
    context.runtime().send({
        path: args.endpoint,
        method: 'POST',
        contentType: 'application/json',
        body: testCase.payload,
        headers: testCase.headers,
        throwOnServerError: false
    });

const correlateSafe = async (
    args: z.infer<typeof schema>,
    response: RuntimeResult,
    context: ToolContext,
    startedAt: Date,
    used: Set<string>,
    options: RunOptions
): Promise<{ message?: Record<string, unknown>; error?: string }> => {
    try {
        return {
            message: await correlateMpl({
                iflowId: args.iflowId,
                mplId: response.headers?.[MPL_HEADER],
                startedAt,
                used,
                getMessages: (filter) => context.client().getMessages(filter),
                sleep: options.sleep
            })
        };
    } catch (error) {
        return { error: errorMessage(error) };
    }
};

const failure = (testCase: TestCase, reason: string): CaseResult => ({
    name: testCase.name,
    passed: false,
    reason: `chamada falhou: ${reason}`
});

const errorMessage = (error: unknown): string => (error instanceof Error ? error.message : String(error));

const judge = (testCase: TestCase, response: { status: number; response: string }, message: Record<string, unknown> | undefined): CaseResult => {
    const reasons: string[] = [];
    const mplStatus = messageStatus(message);
    const duration = durationMs(message);
    collect(reasons, testCase.expected.httpStatus, response.status, `HTTP ${response.status}, esperado ${testCase.expected.httpStatus}`);
    if (testCase.expected.text && !response.response.includes(testCase.expected.text)) {
        reasons.push(`resposta sem o texto esperado`);
    }
    collectPath(reasons, testCase.expected.jsonPath, response.response);
    if (testCase.expected.exception === true && !isException(response.status, mplStatus)) {
        reasons.push(`esperava exceção e o MPL está ${mplStatus}`);
    }
    if (testCase.expected.exception === false && isException(response.status, mplStatus)) {
        reasons.push(`não esperava exceção (HTTP ${response.status}, MPL ${mplStatus})`);
    }
    return {
        name: testCase.name,
        passed: reasons.length === 0,
        reason: reasons.length === 0 ? 'ok' : reasons.join('; '),
        httpStatus: response.status,
        mplStatus,
        durationMs: duration
    };
};

const collect = (reasons: string[], expected: number | undefined, actual: number, reason: string): void => {
    if (expected !== undefined && expected !== actual) {
        reasons.push(reason);
    }
};

const collectPath = (reasons: string[], path: string | undefined, body: string): void => {
    if (!path) {
        return;
    }
    try {
        if (!jsonPathExists(body, path)) {
            reasons.push(`JSONPath ${path} não encontrado`);
        }
    } catch (ignore) {
        void ignore;
        reasons.push(`JSONPath ${path} inválido ou corpo não é JSON`);
    }
};

const isException = (status: number, mplStatus: string): boolean => status >= 400 || (ERROR_MESSAGE_STATUSES as readonly string[]).includes(mplStatus);

const average = (results: CaseResult[]): number | null => {
    const times = results.map((result) => result.durationMs).filter((value): value is number => typeof value === 'number');
    if (times.length === 0) {
        return null;
    }
    return Math.round(times.reduce((sum, value) => sum + value, 0) / times.length);
};

export function registerRunIflowTestCases(server: McpServer, context: ToolContext = defaultToolContext()): void {
    registerHandler(server, {
        name: 'run_iflow_test_cases',
        title: 'Run iFlow test cases',
        description:
            'POST each case to a runtime endpoint (same call as send_http_message) and confirm the message processing log. ' +
            'The MPL is correlated to the call through the SAP_MessageProcessingLogID response header, or by LogStart after the call (polling up to 10s). ' +
            'Does not change design-time artifacts. On a production tenant, pass allowProduction: true. CSRF-protected POST endpoints are not supported. ' +
            'JSONPath supports $.a.b and $.items[0].name.',
        schema,
        annotations: {
            readOnlyHint: false,
            destructiveHint: false,
            idempotentHint: false,
            openWorldHint: true
        },
        handle: (args) => runIflowTestCases(args, context)
    });
}
