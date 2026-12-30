import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { readOnlyRemote, registerHandler } from '@/tools/register.js';
import { runTool } from '@/tools/respond.js';
import { type ToolContext, defaultToolContext } from '@/tools/tool-context.js';
import type { ToolResult } from '@/types/tool-output.js';

const schema = z.object({ pkgId: z.string().describe('Package id') }).strict();

export async function listIflows(args: z.infer<typeof schema>, context: ToolContext): Promise<ToolResult> {
    return runTool(async () => JSON.stringify({ iflows: await context.client().listIflows(args.pkgId) }));
}

export function registerListIflows(server: McpServer, context: ToolContext = defaultToolContext()): void {
    registerHandler(server, {
        name: 'list_iflows',
        title: 'List iFlows in a package',
        description: 'List design-time iFlows that belong to one integration package. For every package, call list_packages first.',
        schema,
        annotations: readOnlyRemote,
        handle: (args) => listIflows(args, context)
    });
}
