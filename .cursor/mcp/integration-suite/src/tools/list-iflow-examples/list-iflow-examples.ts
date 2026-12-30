import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { readOnlyLocal, registerHandler } from '@/tools/register.js';
import { runTool } from '@/tools/respond.js';
import { type ToolContext, defaultToolContext } from '@/tools/tool-context.js';
import type { ToolResult } from '@/types/tool-output.js';

export async function listIflowExamples(context: ToolContext): Promise<ToolResult> {
    return runTool(async () => JSON.stringify(context.catalog.iflowExamples()));
}

export function registerListIflowExamples(server: McpServer, context: ToolContext = defaultToolContext()): void {
    registerHandler(server, {
        name: 'list_iflow_examples',
        title: 'List iFlow examples',
        description: 'List local iFlow examples. Read one with get_iflow_example before designing a new flow.',
        schema: z.object({}).strict(),
        annotations: readOnlyLocal,
        handle: () => listIflowExamples(context)
    });
}
