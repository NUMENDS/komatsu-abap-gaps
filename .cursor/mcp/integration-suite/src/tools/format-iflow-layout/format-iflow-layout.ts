import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { bindApproval } from '@/tools/approval-session.js';
import { applyLayoutToFolder } from '@/tools/iflow-layout/apply.js';
import { layoutIflow } from '@/tools/iflow-layout/layout-iflow.js';
import { proposeOrExecute } from '@/tools/mutation-gate.js';
import { mutationRemote, registerHandler } from '@/tools/register.js';
import { runTool } from '@/tools/respond.js';
import { allowProductionField, approvalTokenField, approvedByField } from '@/tools/schemas.js';
import { type ToolContext, defaultToolContext } from '@/tools/tool-context.js';
import { CpiError } from '@/types/errors.js';
import type { ToolResult } from '@/types/tool-output.js';

const schema = z
    .object({
        id: z.string().describe('iFlow id'),
        allowProduction: allowProductionField,
        approval_token: approvalTokenField,
        approved_by: approvedByField
    })
    .strict();

export async function formatIflowLayout(args: z.infer<typeof schema>, context: ToolContext): Promise<ToolResult> {
    return runTool(() =>
        proposeOrExecute({
            tool: 'format_iflow_layout',
            artifact: args.id,
            args,
            allowProduction: args.allowProduction,
            context,
            summarize: () => summarizeLayout(args.id, context),
            execute: () => executeLayout(args.id, context)
        })
    );
}

const summarizeLayout = async (id: string, context: ToolContext): Promise<string> => {
    const counts = await withBundle(id, context, async (folder) => countLayout(folder, context));
    return `Reorganizar o layout de ${id}: ${counts.shapesMoved} caixas e ${counts.edgesMoved} setas.`;
};

const executeLayout = async (id: string, context: ToolContext): Promise<string> => {
    const client = context.client();
    const zip = await client.downloadArtifact('iflow', id);
    const folder = await context.workspace.materialize(id, zip);
    try {
        await applyLayoutToFolder(folder, context.workspace);
        const packed = await context.workspace.pack(folder);
        await client.uploadArtifact('iflow', id, packed.toString('base64'));
        return JSON.stringify({ type: 'server response', content: { iflowUpdate: { status: 200, text: 'successfully updated' } } });
    } finally {
        await context.workspace.remove(folder);
    }
};

const countLayout = async (folder: string, context: ToolContext): Promise<{ shapesMoved: number; edgesMoved: number }> => {
    const files = (await context.workspace.readBundle(folder)).filter((file) => file.path.endsWith('.iflw'));
    if (files.length === 0) {
        throw new CpiError('The bundle has no .iflw file.');
    }
    return files.reduce(
        (totals, file) => {
            const laid = layoutIflow(file.content);
            if (!laid.applied) {
                throw new CpiError(laid.reason ?? 'Could not layout the iFlow.');
            }
            return { shapesMoved: totals.shapesMoved + laid.shapesMoved, edgesMoved: totals.edgesMoved + laid.edgesMoved };
        },
        { shapesMoved: 0, edgesMoved: 0 }
    );
};

const withBundle = async <T>(id: string, context: ToolContext, read: (folder: string) => Promise<T>): Promise<T> => {
    const zip = await context.client().downloadArtifact('iflow', id);
    const folder = await context.workspace.materialize(id, zip);
    try {
        return await read(folder);
    } finally {
        await context.workspace.remove(folder);
    }
};

export function registerFormatIflowLayout(server: McpServer, context: ToolContext = defaultToolContext()): void {
    const bound = bindApproval(context, server);
    registerHandler(server, {
        name: 'format_iflow_layout',
        title: 'Format iFlow layout',
        description:
            'Download an iFlow, reorganize only its BPMN diagram and upload the bundle. Requires CPI_WRITE_ENABLED=true and human approval. ' +
            'Does not change step ids, properties or the flow logic. The approval summary reports how many shapes and edges moved.',
        schema,
        annotations: mutationRemote,
        handle: (args) => formatIflowLayout(args, bound)
    });
}
