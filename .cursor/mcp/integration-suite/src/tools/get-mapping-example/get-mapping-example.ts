import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { readOnlyLocal, registerHandler } from '@/tools/register.js';
import { runTool } from '@/tools/respond.js';
import { type ToolContext, defaultToolContext } from '@/tools/tool-context.js';
import type { ToolResult } from '@/types/tool-output.js';

const schema = z.object({ name: z.string().describe('Example name from list_mapping_examples') }).strict();

export async function getMappingExample(args: z.infer<typeof schema>, context: ToolContext): Promise<ToolResult> {
    return runTool(() => context.catalog.readExample('mapping', args.name));
}

export function registerGetMappingExample(server: McpServer, context: ToolContext = defaultToolContext()): void {
    registerHandler(server, {
        name: 'get_mapping_example',
        title: 'Get message mapping example',
        description: 'Return the files of a local message mapping example.',
        schema,
        annotations: readOnlyLocal,
        handle: (args) => getMappingExample(args, context)
    });
}
