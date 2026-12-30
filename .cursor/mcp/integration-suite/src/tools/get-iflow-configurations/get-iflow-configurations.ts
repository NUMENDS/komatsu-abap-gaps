import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { redactSecrets } from '@/tools/redact-secrets.js';
import { readOnlyRemote, registerHandler } from '@/tools/register.js';
import { runTool } from '@/tools/respond.js';
import { type ToolContext, defaultToolContext } from '@/tools/tool-context.js';
import type { ToolResult } from '@/types/tool-output.js';

const schema = z.object({ iflowId: z.string().describe('iFlow id') }).strict();

export async function getIflowConfigurations(args: z.infer<typeof schema>, context: ToolContext): Promise<ToolResult> {
    return runTool(async () => JSON.stringify({ iflowConfiguration: redactSecrets(await context.client().getIflowConfigurations(args.iflowId)) }));
}

export function registerGetIflowConfigurations(server: McpServer, context: ToolContext = defaultToolContext()): void {
    registerHandler(server, {
        name: 'get_iflow_configurations',
        title: 'Get iFlow externalized parameters',
        description:
            'Read externalized parameters of an iFlow. Password, secret, token and key values are masked. Many iFlows store values directly in the flow and return an empty list.',
        schema,
        annotations: readOnlyRemote,
        handle: (args) => getIflowConfigurations(args, context)
    });
}
