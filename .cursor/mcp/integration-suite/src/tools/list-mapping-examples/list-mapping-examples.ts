import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { readOnlyLocal, registerHandler } from '@/tools/register.js';
import { runTool } from '@/tools/respond.js';
import { type ToolContext, defaultToolContext } from '@/tools/tool-context.js';
import type { ToolResult } from '@/types/tool-output.js';

export async function listMappingExamples(context: ToolContext): Promise<ToolResult> {
    return runTool(async () => JSON.stringify(context.catalog.mappingExamples()));
}

export function registerListMappingExamples(server: McpServer, context: ToolContext = defaultToolContext()): void {
    registerHandler(server, {
        name: 'list_mapping_examples',
        title: 'List message mapping examples',
        description: 'List local message mapping examples. A mapping folder contains a .mmap file and may include XSDs and scripts under src/main/resources/.',
        schema: z.object({}).strict(),
        annotations: readOnlyLocal,
        handle: () => listMappingExamples(context)
    });
}
