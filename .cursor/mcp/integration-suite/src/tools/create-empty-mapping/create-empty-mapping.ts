import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { bindApproval } from '@/tools/approval-session.js';
import { proposeOrExecute } from '@/tools/mutation-gate.js';
import { mutationRemote, registerHandler } from '@/tools/register.js';
import { runTool } from '@/tools/respond.js';
import { allowProductionField, approvalTokenField, approvedByField } from '@/tools/schemas.js';
import { type ToolContext, defaultToolContext } from '@/tools/tool-context.js';
import type { ToolResult } from '@/types/tool-output.js';

const schema = z
    .object({
        packageId: z.string().describe('Package id'),
        id: z.string().describe('Message mapping id and name'),
        allowProduction: allowProductionField,
        approval_token: approvalTokenField,
        approved_by: approvedByField
    })
    .strict();

export async function createEmptyMapping(args: z.infer<typeof schema>, context: ToolContext): Promise<ToolResult> {
    return runTool(() =>
        proposeOrExecute({
            tool: 'create_empty_mapping',
            artifact: args.id,
            args,
            allowProduction: args.allowProduction,
            context,
            summarize: async () => `Criar o message mapping vazio ${args.id} no pacote ${args.packageId}.`,
            execute: async () => {
                await context.client().createArtifact('mapping', { id: args.id, packageId: args.packageId });
                return 'Message mapping created. Read it with get_message_mapping, then upload changes with update_message_mapping.';
            }
        })
    );
}

export function registerCreateEmptyMapping(server: McpServer, context: ToolContext = defaultToolContext()): void {
    const bound = bindApproval(context, server);
    registerHandler(server, {
        name: 'create_empty_mapping',
        title: 'Create empty message mapping',
        description:
            'Create a standalone message mapping. Requires CPI_WRITE_ENABLED=true and human approval. Prefer a mapping inside the iFlow unless a standalone artifact is required.',
        schema,
        annotations: mutationRemote,
        handle: (args) => createEmptyMapping(args, bound)
    });
}
