import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { readOnlyLocal, registerHandler } from '@/tools/register.js';
import { runTool } from '@/tools/respond.js';
import { type ToolContext, defaultToolContext } from '@/tools/tool-context.js';
import type { ToolResult } from '@/types/tool-output.js';

const schema = z.object({ name: z.string().describe('Example name from list_iflow_examples') }).strict();

export async function getIflowExample(args: z.infer<typeof schema>, context: ToolContext): Promise<ToolResult> {
    return runTool(() => context.catalog.readExample('iflow', args.name));
}

export function registerGetIflowExample(server: McpServer, context: ToolContext = defaultToolContext()): void {
    registerHandler(server, {
        name: 'get_iflow_example',
        title: 'Get iFlow example',
        description: 'Return the files of a local iFlow example. Call list_iflow_examples for the available names.',
        schema,
        annotations: readOnlyLocal,
        handle: (args) => getIflowExample(args, context)
    });
}
