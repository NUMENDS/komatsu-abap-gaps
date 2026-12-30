import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { readOnlyRemote, registerHandler } from '@/tools/register.js';
import { runTool } from '@/tools/respond.js';
import { type ToolContext, defaultToolContext } from '@/tools/tool-context.js';
import type { ToolResult } from '@/types/tool-output.js';

export async function listMessageMappings(context: ToolContext): Promise<ToolResult> {
    return runTool(async () => JSON.stringify({ messageMappings: await context.client().listMessageMappings() }));
}

export function registerListMessageMappings(server: McpServer, context: ToolContext = defaultToolContext()): void {
    registerHandler(server, {
        name: 'list_message_mappings',
        title: 'List message mappings',
        description: 'List standalone message mappings on the tenant.',
        schema: z.object({}).strict(),
        annotations: readOnlyRemote,
        handle: () => listMessageMappings(context)
    });
}
