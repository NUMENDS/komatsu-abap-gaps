import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { z } from 'zod';

import { guardProductionCall } from '@/tools/mutation-gate.js';
import { registerHandler } from '@/tools/register.js';
import { runTool } from '@/tools/respond.js';
import { httpRequestSchema } from '@/tools/schemas.js';
import { type ToolContext, defaultToolContext } from '@/tools/tool-context.js';
import type { ToolResult } from '@/types/tool-output.js';

export async function sendHttpMessage(args: z.infer<typeof httpRequestSchema>, context: ToolContext): Promise<ToolResult> {
    return runTool(async () => {
        await guardProductionCall(context, 'send_http_message', args.path, args.allowProduction);
        return JSON.stringify(await context.runtime().send(args));
    });
}

export function registerSendHttpMessage(server: McpServer, context: ToolContext = defaultToolContext()): void {
    registerHandler(server, {
        name: 'send_http_message',
        title: 'Send HTTP message',
        description:
            'Call a runtime sender endpoint. Pass only the path, for example /http/myendpoint, not the host. ' +
            'Resolve the path with get_iflow_endpoints. Requires CPI_RUNTIME_CLIENT_ID and CPI_RUNTIME_CLIENT_SECRET (integration-flow plan). ' +
            'CSRF-protected POST endpoints are not supported. Use get_messages when the response is an error. ' +
            'On a production tenant, pass allowProduction: true. The refusal is written to the audit log.',
        schema: httpRequestSchema,
        annotations: {
            readOnlyHint: false,
            destructiveHint: false,
            idempotentHint: false,
            openWorldHint: true
        },
        handle: (args) => sendHttpMessage(args, context)
    });
}
