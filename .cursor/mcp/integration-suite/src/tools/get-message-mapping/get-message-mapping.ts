import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { readMappingText } from '@/tools/artifact-content.js';
import { readOnlyRemote, registerHandler } from '@/tools/register.js';
import { runTool } from '@/tools/respond.js';
import { type ToolContext, defaultToolContext } from '@/tools/tool-context.js';
import type { ToolResult } from '@/types/tool-output.js';

const schema = z.object({ id: z.string().describe('Message mapping id') }).strict();

export async function getMessageMapping(args: z.infer<typeof schema>, context: ToolContext): Promise<ToolResult> {
    return runTool(async () => JSON.stringify({ type: 'success', messageMappingContent: await readMappingText(args.id, context) }));
}

export function registerGetMessageMapping(server: McpServer, context: ToolContext = defaultToolContext()): void {
    registerHandler(server, {
        name: 'get_message_mapping',
        title: 'Get message mapping',
        description:
            'Download a message mapping bundle. The mapping XML is src/main/resources/mapping/<id>.mmap. XSDs live in src/main/resources/xsd and scripts in src/main/resources/scripts.',
        schema,
        annotations: readOnlyRemote,
        handle: (args) => getMessageMapping(args, context)
    });
}
