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
        id: z.string().describe('iFlow id and name'),
        allowProduction: allowProductionField,
        approval_token: approvalTokenField,
        approved_by: approvedByField
    })
    .strict();

export async function createEmptyIflow(args: z.infer<typeof schema>, context: ToolContext): Promise<ToolResult> {
    return runTool(() =>
        proposeOrExecute({
            tool: 'create_empty_iflow',
            artifact: args.id,
            args,
            allowProduction: args.allowProduction,
            context,
            summarize: async () => `Criar o iFlow vazio ${args.id} no pacote ${args.packageId}.`,
            execute: async () => {
                await context.client().createArtifact('iflow', { id: args.id, packageId: args.packageId });
                return 'iFlow created. Read it with get_iflow, then upload changes with update_iflow.';
            }
        })
    );
}

export function registerCreateEmptyIflow(server: McpServer, context: ToolContext = defaultToolContext()): void {
    const bound = bindApproval(context, server);
    registerHandler(server, {
        name: 'create_empty_iflow',
        title: 'Create empty iFlow',
        description: 'Create an empty iFlow in a package. Requires CPI_WRITE_ENABLED=true and human approval. Add content afterwards with get_iflow and update_iflow.',
        schema,
        annotations: mutationRemote,
        handle: (args) => createEmptyIflow(args, bound)
    });
}
