import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { readIflowText } from '@/tools/artifact-content.js';
import { readOnlyRemote, registerHandler } from '@/tools/register.js';
import { runTool } from '@/tools/respond.js';
import { type ToolContext, defaultToolContext } from '@/tools/tool-context.js';
import type { ToolResult } from '@/types/tool-output.js';

const schema = z.object({ id: z.string().describe('iFlow id') }).strict();

export async function getIflow(args: z.infer<typeof schema>, context: ToolContext): Promise<ToolResult> {
    return runTool(async () => JSON.stringify({ type: 'success', iflowContent: await readIflowText(args.id, context) }));
}

export function registerGetIflow(server: McpServer, context: ToolContext = defaultToolContext()): void {
    registerHandler(server, {
        name: 'get_iflow',
        title: 'Get iFlow content',
        description:
            'Download the active iFlow bundle and return every file as text. ' +
            'Referenced package artifacts are not inlined. ' +
            'Root is src/main/resources/. The iFlow XML lives at src/main/resources/scenarioflows/integrationflow/<id>.iflw.',
        schema,
        annotations: readOnlyRemote,
        handle: (args) => getIflow(args, context)
    });
}
