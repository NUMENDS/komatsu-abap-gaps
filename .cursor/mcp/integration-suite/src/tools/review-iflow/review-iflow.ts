import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { readOnlyLocal, registerHandler } from '@/tools/register.js';
import { runTool } from '@/tools/respond.js';
import { reviewBundle } from '@/tools/review-iflow/rules/index.js';
import { type ToolContext, defaultToolContext } from '@/tools/tool-context.js';
import type { ToolResult } from '@/types/tool-output.js';

const schema = z
    .object({
        iflowId: z.string().optional().describe('iFlow id. The tool downloads the active bundle.'),
        bundlePath: z.string().optional().describe('Local directory or zip. A tenant export can replace this folder without code changes.')
    })
    .strict()
    .refine((value) => Number(Boolean(value.iflowId)) + Number(Boolean(value.bundlePath)) === 1, {
        message: 'Provide exactly one of iflowId or bundlePath.'
    });

export async function reviewIflow(args: z.infer<typeof schema>, context: ToolContext): Promise<ToolResult> {
    return runTool(async () => {
        const parsed = schema.parse(args);
        return JSON.stringify(reviewBundle(await loadBundle(parsed, context)));
    });
}

const loadBundle = async (args: z.infer<typeof schema>, context: ToolContext): Promise<Array<{ path: string; content: string }>> => {
    if (args.bundlePath) {
        return context.workspace.readBundle(args.bundlePath);
    }
    const id = args.iflowId ?? '';
    const folder = await context.workspace.materialize(id, await context.client().downloadArtifact('iflow', id));
    try {
        return await context.workspace.readBundle(folder);
    } finally {
        await context.workspace.remove(folder);
    }
};

export function registerReviewIflow(server: McpServer, context: ToolContext = defaultToolContext()): void {
    registerHandler(server, {
        name: 'review_iflow',
        title: 'Review iFlow',
        description:
            'Read-only review of an iFlow bundle (by id or local path). Returns findings with severity bloqueante, alerta or sugestão, the broken rule, the location, a suggested fix, counts and a score from 0 to 10. ' +
            'Credential literals are masked.',
        schema,
        annotations: readOnlyLocal,
        handle: (args) => reviewIflow(args, context)
    });
}
