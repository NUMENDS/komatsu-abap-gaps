import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { readOnlyLocal, registerHandler } from '@/tools/register.js';
import { runTool } from '@/tools/respond.js';
import { type ToolContext, defaultToolContext } from '@/tools/tool-context.js';
import type { ToolResult } from '@/types/tool-output.js';

const schema = z
    .object({
        keywords: z.array(z.string()).min(1).describe('Keywords that must occur in the markdown'),
        matchAll: z.boolean().describe('True requires every keyword. False requires one keyword.')
    })
    .strict();

export async function searchDocs(args: z.infer<typeof schema>, context: ToolContext): Promise<ToolResult> {
    return runTool(async () => JSON.stringify(await context.catalog.searchDocs(args.keywords, args.matchAll)));
}

export function registerSearchDocs(server: McpServer, context: ToolContext = defaultToolContext()): void {
    registerHandler(server, {
        name: 'search_docs',
        title: 'Search Integration Suite docs',
        description: 'Search the local documentation snapshot. Narrow the keywords when the combined pages exceed one million characters.',
        schema,
        annotations: readOnlyLocal,
        handle: (args) => searchDocs(args, context)
    });
}
