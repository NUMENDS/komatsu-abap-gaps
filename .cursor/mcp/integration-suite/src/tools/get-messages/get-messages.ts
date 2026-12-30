import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { readOnlyRemote, registerHandler } from '@/tools/register.js';
import { runTool } from '@/tools/respond.js';
import { messageFilterField, toMessageFilter } from '@/tools/schemas.js';
import { type ToolContext, defaultToolContext } from '@/tools/tool-context.js';
import type { ToolResult } from '@/types/tool-output.js';

const schema = z.object({ filterProps: messageFilterField }).strict();

export async function getMessages(args: z.infer<typeof schema>, context: ToolContext): Promise<ToolResult> {
    return runTool(async () => JSON.stringify({ messages: await context.client().getMessages(toMessageFilter(args.filterProps)) }));
}

export function registerGetMessages(server: McpServer, context: ToolContext = defaultToolContext()): void {
    registerHandler(server, {
        name: 'get_messages',
        title: 'Get message processing logs',
        description:
            'Read up to 50 message processing logs, including error text, adapter attributes and attachment text when the tenant returns them. ' +
            'Use count_messages for larger selections that do not need payloads.',
        schema,
        annotations: readOnlyRemote,
        handle: (args) => getMessages(args, context)
    });
}
