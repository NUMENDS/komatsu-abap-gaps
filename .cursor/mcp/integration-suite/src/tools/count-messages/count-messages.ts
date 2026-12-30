import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { readOnlyRemote, registerHandler } from '@/tools/register.js';
import { runTool } from '@/tools/respond.js';
import { messageFilterField, toMessageFilter } from '@/tools/schemas.js';
import { type ToolContext, defaultToolContext } from '@/tools/tool-context.js';
import type { ToolResult } from '@/types/tool-output.js';

const schema = z.object({ filterProps: messageFilterField }).strict();

export async function countMessages(args: z.infer<typeof schema>, context: ToolContext): Promise<ToolResult> {
    return runTool(async () => {
        const msgCount = await context.client().countMessages(toMessageFilter(args.filterProps));
        return JSON.stringify({ success: `Found ${msgCount} messages with filter criteria` });
    });
}

export function registerCountMessages(server: McpServer, context: ToolContext = defaultToolContext()): void {
    registerHandler(server, {
        name: 'count_messages',
        title: 'Count message processing logs',
        description: 'Count message processing logs that match the filters, without downloading payloads.',
        schema,
        annotations: readOnlyRemote,
        handle: (args) => countMessages(args, context)
    });
}
