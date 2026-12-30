import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { readOnlyRemote, registerHandler } from '@/tools/register.js';
import { runTool } from '@/tools/respond.js';
import { type ToolContext, defaultToolContext } from '@/tools/tool-context.js';
import type { ToolResult } from '@/types/tool-output.js';

const schema = z.object({ id: z.string().describe('Artifact id (iFlow, message mapping, or other runtime artifact)') }).strict();

export async function getDeployError(args: z.infer<typeof schema>, context: ToolContext): Promise<ToolResult> {
    return runTool(async () => JSON.stringify(await context.client().getDeployError(args.id)));
}

export function registerGetDeployError(server: McpServer, context: ToolContext = defaultToolContext()): void {
    registerHandler(server, {
        name: 'get_deploy_error',
        title: 'Get deployment error',
        description: 'Read the runtime error text of an artifact. An empty result means there is no deployment error.',
        schema,
        annotations: readOnlyRemote,
        handle: (args) => getDeployError(args, context)
    });
}
