import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { readOnlyRemote, registerHandler } from '@/tools/register.js';
import { runTool } from '@/tools/respond.js';
import { type ToolContext, defaultToolContext } from '@/tools/tool-context.js';
import type { ToolResult } from '@/types/tool-output.js';

const schema = z
    .object({
        iflowId: z.string().optional().describe('iFlow id. Omit to list every service endpoint.')
    })
    .strict();

export async function getIflowEndpoints(args: z.infer<typeof schema>, context: ToolContext): Promise<ToolResult> {
    return runTool(async () => JSON.stringify({ type: 'success', endpoints: await context.client().listEndpoints(args.iflowId) }));
}

export function registerGetIflowEndpoints(server: McpServer, context: ToolContext = defaultToolContext()): void {
    registerHandler(server, {
        name: 'get_iflow_endpoints',
        title: 'Get iFlow endpoints',
        description:
            'List service endpoints and a best-effort public URL. The URL path is prefixed by protocol: REST uses /http/, AS2 uses /as2/as2/, SOAP uses /cfx/soapapi/. ' +
            'Set CPI_RUNTIME_BASE_URL when the runtime host differs from the design-time host. If a call returns 404, read the iFlow and parse the adapter address.',
        schema,
        annotations: readOnlyRemote,
        handle: (args) => getIflowEndpoints(args, context)
    });
}
