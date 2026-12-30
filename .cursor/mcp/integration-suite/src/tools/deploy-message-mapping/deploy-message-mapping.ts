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
        mappingId: z.string().describe('Message mapping id'),
        allowProduction: allowProductionField,
        approval_token: approvalTokenField,
        approved_by: approvedByField
    })
    .strict();

export async function deployMessageMapping(args: z.infer<typeof schema>, context: ToolContext): Promise<ToolResult> {
    return runTool(() =>
        proposeOrExecute({
            tool: 'deploy_message_mapping',
            artifact: args.mappingId,
            args,
            allowProduction: args.allowProduction,
            context,
            summarize: async () => `Deploy do message mapping ${args.mappingId}. Em produção, allowProduction continua obrigatório.`,
            execute: () => deployMapping(args.mappingId, context)
        })
    );
}

const deployMapping = async (mappingId: string, context: ToolContext): Promise<string> => {
    const client = context.client();
    const taskId = await client.deployArtifact('mapping', mappingId);
    if (!taskId) {
        return JSON.stringify({ deployStatus: 'Deployment was triggered without a task id. Check get_deploy_error.' });
    }
    return JSON.stringify({ deployStatus: await client.waitDeployStatus(taskId), taskId });
};

export function registerDeployMessageMapping(server: McpServer, context: ToolContext = defaultToolContext()): void {
    const bound = bindApproval(context, server);
    registerHandler(server, {
        name: 'deploy_message_mapping',
        title: 'Deploy message mapping',
        description: 'Deploy a message mapping. Requires CPI_WRITE_ENABLED=true and human approval. If the tenant omits the task id, confirm the result with get_deploy_error.',
        schema,
        annotations: mutationRemote,
        handle: (args) => deployMessageMapping(args, bound)
    });
}
