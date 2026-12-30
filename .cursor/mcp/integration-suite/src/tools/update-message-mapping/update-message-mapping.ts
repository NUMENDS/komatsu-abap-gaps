import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { bindApproval } from '@/tools/approval-session.js';
import { updateArtifactContent } from '@/tools/artifact-content.js';
import { summarizeArtifactUpdate } from '@/tools/change-summary.js';
import { proposeOrExecute } from '@/tools/mutation-gate.js';
import { mutationRemote, registerHandler } from '@/tools/register.js';
import { runTool } from '@/tools/respond.js';
import { allowProductionField, approvalTokenField, approvedByField, artifactFilesField, toArtifactFiles } from '@/tools/schemas.js';
import { type ToolContext, defaultToolContext } from '@/tools/tool-context.js';
import type { ToolResult } from '@/types/tool-output.js';

const schema = z
    .object({
        id: z.string().describe('Message mapping id'),
        files: artifactFilesField,
        autoDeploy: z.boolean().describe('Save a new version and deploy after the update when true'),
        allowProduction: allowProductionField,
        approval_token: approvalTokenField,
        approved_by: approvedByField
    })
    .strict();

export async function updateMessageMapping(args: z.infer<typeof schema>, context: ToolContext): Promise<ToolResult> {
    const files = toArtifactFiles(args.files);
    return runTool(() =>
        proposeOrExecute({
            tool: 'update_message_mapping',
            artifact: args.id,
            args,
            allowProduction: args.allowProduction,
            context,
            summarize: () => summarizeArtifactUpdate({ kind: 'mapping', id: args.id, files, autoDeploy: args.autoDeploy, context }),
            execute: () =>
                updateArtifactContent({
                    kind: 'mapping',
                    id: args.id,
                    files,
                    autoDeploy: args.autoDeploy,
                    allowProduction: args.allowProduction,
                    context,
                    resultKey: 'messageMappingUpdate',
                    swallowDeployError: true
                })
        })
    );
}

export function registerUpdateMessageMapping(server: McpServer, context: ToolContext = defaultToolContext()): void {
    const bound = bindApproval(context, server);
    registerHandler(server, {
        name: 'update_message_mapping',
        title: 'Update message mapping',
        description:
            'Replace or append files inside a message mapping bundle and upload it. Requires CPI_WRITE_ENABLED=true and human approval. ' +
            'Most mappings live inside an iFlow; use this only for a standalone mapping. Look at list_mapping_examples when an update fails.',
        schema,
        annotations: mutationRemote,
        handle: (args) => updateMessageMapping(args, bound)
    });
}
