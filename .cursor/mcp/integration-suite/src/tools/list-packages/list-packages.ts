import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { readOnlyRemote, registerHandler } from '@/tools/register.js';
import { runTool } from '@/tools/respond.js';
import { type ToolContext, defaultToolContext } from '@/tools/tool-context.js';
import type { ToolResult } from '@/types/tool-output.js';

export async function listPackages(context: ToolContext): Promise<ToolResult> {
    return runTool(async () => JSON.stringify(await context.client().listPackages()));
}

export function registerListPackages(server: McpServer, context: ToolContext = defaultToolContext()): void {
    registerHandler(server, {
        name: 'list_packages',
        title: 'List integration packages',
        description: 'Get all integration packages from the Cloud Integration tenant.',
        schema: z.object({}).strict(),
        annotations: readOnlyRemote,
        handle: () => listPackages(context)
    });
}
