import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { readOnlyLocal, registerHandler } from '@/tools/register.js';
import { runTool } from '@/tools/respond.js';
import { type ToolContext, defaultToolContext } from '@/tools/tool-context.js';
import type { ToolResult } from '@/types/tool-output.js';

const schema = z
    .object({
        docPath: z.string().optional().describe('Path inside resources/docs, for example 50-Development/some-page.md. Omit to read index.md.')
    })
    .strict();

export async function getDocs(args: z.infer<typeof schema>, context: ToolContext): Promise<ToolResult> {
    return runTool(async () => JSON.stringify(await context.catalog.readDoc(args.docPath)));
}

export function registerGetDocs(server: McpServer, context: ToolContext = defaultToolContext()): void {
    registerHandler(server, {
        name: 'get_docs',
        title: 'Get Integration Suite docs',
        description: 'Read one page from the local Integration Suite documentation snapshot under resources/docs. Omit docPath to open index.md.',
        schema,
        annotations: readOnlyLocal,
        handle: (args) => getDocs(args, context)
    });
}
