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
        iflowId: z.string().describe('iFlow id'),
        allowProduction: allowProductionField,
        approval_token: approvalTokenField,
        approved_by: approvedByField
    })
    .strict();

export async function deployIflow(args: z.infer<typeof schema>, context: ToolContext): Promise<ToolResult> {
    return runTool(() =>
        proposeOrExecute({
            tool: 'deploy_iflow',
            artifact: args.iflowId,
            args,
            allowProduction: args.allowProduction,
            context,
            summarize: async () => `Deploy do iFlow ${args.iflowId}. Em produção, allowProduction continua obrigatório.`,
            execute: async () => {
                const client = context.client();
                const taskId = await client.deployArtifact('iflow', args.iflowId);
                const deployStatus = taskId ? await client.waitDeployStatus(taskId) : 'DEPLOYING';
                return JSON.stringify({ deployStatus, taskId });
            }
        })
    );
}

export function registerDeployIflow(server: McpServer, context: ToolContext = defaultToolContext()): void {
    const bound = bindApproval(context, server);
    registerHandler(server, {
        name: 'deploy_iflow',
        title: 'Deploy iFlow',
        description:
            'Deploy the active iFlow version and poll until the task leaves DEPLOYING. Requires CPI_WRITE_ENABLED=true and human approval. ' +
            'On a production tenant, allowProduction must also be true. On failure, call get_deploy_error.',
        schema,
        annotations: mutationRemote,
        handle: (args) => deployIflow(args, bound)
    });
}
