import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { bindApproval } from '@/tools/approval-session.js';
import { updateArtifactContent } from '@/tools/artifact-content.js';
import { type ChangeSummary, summarizeArtifactUpdate } from '@/tools/change-summary.js';
import { proposeOrExecute } from '@/tools/mutation-gate.js';
import { mutationRemote, registerHandler } from '@/tools/register.js';
import { runTool } from '@/tools/respond.js';
import { allowProductionField, approvalTokenField, approvedByField, artifactFilesField, toArtifactFiles } from '@/tools/schemas.js';
import { type ToolContext, defaultToolContext } from '@/tools/tool-context.js';
import type { ToolResult } from '@/types/tool-output.js';

const schema = z
    .object({
        id: z.string().describe('iFlow id'),
        files: artifactFilesField,
        autoDeploy: z.boolean().describe('Save a new version and deploy after the update when true'),
        autoLayout: z.boolean().optional().default(false).describe('Reorganize the BPMN diagram after updating the files. Default false.'),
        allowProduction: allowProductionField,
        approval_token: approvalTokenField,
        approved_by: approvedByField
    })
    .strict();

export async function updateIflow(args: z.input<typeof schema>, context: ToolContext): Promise<ToolResult> {
    const files = toArtifactFiles(args.files.map((file) => ({ ...file, appendMode: file.appendMode ?? false })));
    return runTool(() =>
        proposeOrExecute({
            tool: 'update_iflow',
            artifact: args.id,
            args,
            allowProduction: args.allowProduction,
            context,
            summarize: () => summarizeUpdate(args, files, context),
            execute: () =>
                updateArtifactContent({
                    kind: 'iflow',
                    id: args.id,
                    files,
                    autoDeploy: args.autoDeploy,
                    autoLayout: args.autoLayout,
                    allowProduction: args.allowProduction,
                    context,
                    resultKey: 'iflowUpdate',
                    swallowDeployError: false
                })
        })
    );
}

export function registerUpdateIflow(server: McpServer, context: ToolContext = defaultToolContext()): void {
    const bound = bindApproval(context, server);
    registerHandler(server, {
        name: 'update_iflow',
        title: 'Update iFlow files',
        description:
            'Replace or append files inside an existing iFlow bundle and upload it. Requires CPI_WRITE_ENABLED=true and human approval. ' +
            'The first step shows a diff of the files being changed. Send the full file unless appendMode is true. Keep every file the user did not ask to change. ' +
            'When the main process grows past about 8 steps, group the extra steps into Local Integration Processes called by a Process Call. ' +
            'Pass autoLayout: true to reorganize the BPMN diagram after the file update. ' +
            'Mappings live in src/main/resources/mapping, XSDs in src/main/resources/xsd, scripts in src/main/resources/scripts, ' +
            'and the iFlow XML in src/main/resources/scenarioflows/integrationflow/<id>.iflw.',
        schema,
        annotations: mutationRemote,
        handle: (args) => updateIflow(args, bound)
    });
}

const summarizeUpdate = async (
    args: { id: string; autoDeploy: boolean; autoLayout?: boolean },
    files: ReturnType<typeof toArtifactFiles>,
    context: ToolContext
): Promise<ChangeSummary> => {
    const summary = await summarizeArtifactUpdate({ kind: 'iflow', id: args.id, files, autoDeploy: args.autoDeploy, context });
    if (!args.autoLayout) {
        return summary;
    }
    return {
        full: `${summary.full}\nO layout também será reorganizado.`,
        overview: `${summary.overview}\nO layout também será reorganizado.`
    };
};
