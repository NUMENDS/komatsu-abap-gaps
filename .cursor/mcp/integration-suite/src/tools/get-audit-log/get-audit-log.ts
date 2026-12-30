import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { readOnlyLocal, registerHandler } from '@/tools/register.js';
import { runTool } from '@/tools/respond.js';
import { type ToolContext, defaultToolContext } from '@/tools/tool-context.js';
import type { ToolResult } from '@/types/tool-output.js';

const schema = z
    .object({
        from: z.string().optional().describe('Inclusive start. Date YYYY-MM-DD or full ISO timestamp.'),
        to: z.string().optional().describe('Inclusive end. Date YYYY-MM-DD or full ISO timestamp.'),
        artifact: z.string().optional().describe('Substring matched against the artifact id.')
    })
    .strict();

export async function getAuditLog(args: z.infer<typeof schema>, context: ToolContext): Promise<ToolResult> {
    return runTool(async () => JSON.stringify({ entries: await context.audit.read(args) }));
}

export function registerGetAuditLog(server: McpServer, context: ToolContext = defaultToolContext()): void {
    registerHandler(server, {
        name: 'get_audit_log',
        title: 'Get audit log',
        description: 'Read the local JSONL audit log. Filter by from, to and artifact. Does not return secrets.',
        schema,
        annotations: readOnlyLocal,
        handle: (args) => getAuditLog(args, context)
    });
}
