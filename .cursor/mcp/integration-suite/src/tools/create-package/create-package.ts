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
        id: z.string().describe('Package id'),
        name: z.string().optional().describe('Display name. Defaults to the id.'),
        shortText: z.string().optional().describe('Short description'),
        allowProduction: allowProductionField,
        approval_token: approvalTokenField,
        approved_by: approvedByField
    })
    .strict();

export async function createPackage(args: z.infer<typeof schema>, context: ToolContext): Promise<ToolResult> {
    return runTool(() =>
        proposeOrExecute({
            tool: 'create_package',
            artifact: args.id,
            args,
            allowProduction: args.allowProduction,
            context,
            summarize: async () => `Criar o pacote ${args.id} (${args.name ?? args.id}).`,
            execute: async () => JSON.stringify(await context.client().createPackage(args))
        })
    );
}

export function registerCreatePackage(server: McpServer, context: ToolContext = defaultToolContext()): void {
    const bound = bindApproval(context, server);
    registerHandler(server, {
        name: 'create_package',
        title: 'Create integration package',
        description: 'Create an integration package on the tenant. Requires CPI_WRITE_ENABLED=true and human approval before the package is created.',
        schema,
        annotations: mutationRemote,
        handle: (args) => createPackage(args, bound)
    });
}
