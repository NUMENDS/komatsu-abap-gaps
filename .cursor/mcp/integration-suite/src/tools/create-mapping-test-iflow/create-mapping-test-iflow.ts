import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { bindApproval } from '@/tools/approval-session.js';
import { createEchoMappingIflow } from '@/tools/artifact-content.js';
import { proposeOrExecute } from '@/tools/mutation-gate.js';
import { mutationRemote, registerHandler } from '@/tools/register.js';
import { runTool } from '@/tools/respond.js';
import { allowProductionField, approvalTokenField, approvedByField } from '@/tools/schemas.js';
import { type ToolContext, defaultToolContext } from '@/tools/tool-context.js';
import type { ToolResult } from '@/types/tool-output.js';

const schema = z
    .object({
        pkgId: z.string().describe('Package that will own if_echo_mapping'),
        allowProduction: allowProductionField,
        approval_token: approvalTokenField,
        approved_by: approvedByField
    })
    .strict();

const SUCCESS_MESSAGE =
    'iFlow if_echo_mapping created. Apply your mapping with update_iflow, deploy it, then call get_iflow_endpoints and send_http_message. Run this tool again to reset the iFlow.';

export async function createMappingTestIflow(args: z.infer<typeof schema>, context: ToolContext): Promise<ToolResult> {
    return runTool(() =>
        proposeOrExecute({
            tool: 'create_mapping_test_iflow',
            artifact: 'if_echo_mapping',
            args,
            allowProduction: args.allowProduction,
            context,
            summarize: async () => `Recriar o iFlow if_echo_mapping no pacote ${args.pkgId}.`,
            execute: async () => {
                await createEchoMappingIflow(args.pkgId, args.allowProduction, context);
                return JSON.stringify({ status: 'SUCCESS', message: SUCCESS_MESSAGE });
            }
        })
    );
}

export function registerCreateMappingTestIflow(server: McpServer, context: ToolContext = defaultToolContext()): void {
    const bound = bindApproval(context, server);
    registerHandler(server, {
        name: 'create_mapping_test_iflow',
        title: 'Create mapping test iFlow',
        description:
            'Reset and create the if_echo_mapping iFlow, which returns the mapped payload. Requires CPI_WRITE_ENABLED=true and human approval. Run it before each mapping test.',
        schema,
        annotations: mutationRemote,
        handle: (args) => createMappingTestIflow(args, bound)
    });
}
