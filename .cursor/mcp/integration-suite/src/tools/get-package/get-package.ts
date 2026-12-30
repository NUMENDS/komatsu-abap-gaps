import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { readOnlyRemote, registerHandler } from '@/tools/register.js';
import { runTool } from '@/tools/respond.js';
import { type ToolContext, defaultToolContext } from '@/tools/tool-context.js';
import type { ToolResult } from '@/types/tool-output.js';

const schema = z.object({ name: z.string().describe('Package id') }).strict();

export async function getPackage(args: z.infer<typeof schema>, context: ToolContext): Promise<ToolResult> {
    return runTool(async () => JSON.stringify(await context.client().getPackage(args.name)));
}

export function registerGetPackage(server: McpServer, context: ToolContext = defaultToolContext()): void {
    registerHandler(server, {
        name: 'get_package',
        title: 'Get integration package',
        description: 'Get one integration package by id, including its metadata.',
        schema,
        annotations: readOnlyRemote,
        handle: (args) => getPackage(args, context)
    });
}
