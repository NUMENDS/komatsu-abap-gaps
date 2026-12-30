import { applyLayoutToFolder } from '@/tools/iflow-layout/apply.js';
import { bumpPatch } from '@/tools/message-filter.js';
import { assertMutationAllowed } from '@/tools/production-guard.js';
import type { ToolContext } from '@/tools/tool-context.js';
import type { ArtifactFile, ArtifactKind } from '@/types/cpi-models.js';

const readText = async (kind: ArtifactKind, id: string, context: ToolContext): Promise<string> => {
    const zip = await context.client().downloadArtifact(kind, id);
    const folder = await context.workspace.materialize(id, zip);
    try {
        return await context.workspace.readAsText(folder);
    } finally {
        await context.workspace.remove(folder);
    }
};

export async function readIflowText(id: string, context: ToolContext): Promise<string> {
    return readText('iflow', id, context);
}

export async function readMappingText(id: string, context: ToolContext): Promise<string> {
    return readText('mapping', id, context);
}

export async function updateArtifactContent(options: {
    kind: ArtifactKind;
    id: string;
    files: ArtifactFile[];
    autoDeploy: boolean;
    autoLayout?: boolean;
    allowProduction?: boolean;
    context: ToolContext;
    resultKey: 'iflowUpdate' | 'messageMappingUpdate';
    swallowDeployError: boolean;
}): Promise<string> {
    const config = options.context.config();
    assertMutationAllowed(config, options.allowProduction);
    const client = options.context.client();
    const zip = await client.downloadArtifact(options.kind, options.id);
    const folder = await options.context.workspace.materialize(options.id, zip);
    try {
        await options.context.workspace.patchFiles(folder, options.files);
        if (options.autoLayout) {
            await applyLayoutToFolder(folder, options.context.workspace);
        }
        const packed = await options.context.workspace.pack(folder);
        await client.uploadArtifact(options.kind, options.id, packed.toString('base64'));
        const result: Record<string, unknown> = {
            [options.resultKey]: { status: 200, text: 'successfully updated' }
        };
        if (options.autoDeploy) {
            result.deployStatus = await deployUpdated(options, client);
        }
        return JSON.stringify({ type: 'server response', content: result });
    } finally {
        await options.context.workspace.remove(folder);
    }
}

const deployUpdated = async (options: { kind: ArtifactKind; id: string; swallowDeployError: boolean }, client: ReturnType<ToolContext['client']>): Promise<string> => {
    try {
        const version = await client.readArtifactVersion(options.kind, options.id);
        await client.saveArtifactVersion(options.kind, options.id, bumpPatch(version));
        const taskId = await client.deployArtifact(options.kind, options.id);
        if (!taskId) {
            return 'Deployment was triggered without a task id. Check get_deploy_error.';
        }
        return client.waitDeployStatus(taskId);
    } catch (error) {
        if (!options.swallowDeployError) {
            throw error;
        }
        return 'Unable to check deployment status for message mapping';
    }
};

export async function createEchoMappingIflow(packageId: string, allowProduction: boolean | undefined, context: ToolContext): Promise<void> {
    const config = context.config();
    assertMutationAllowed(config, allowProduction);
    const client = context.client();
    try {
        await client.deleteArtifact('iflow', 'if_echo_mapping');
    } catch (ignore) {
        void ignore;
    }
    const packed = await context.workspace.packDirectory(context.catalog.echoMappingDir());
    await client.createArtifact('iflow', {
        id: 'if_echo_mapping',
        packageId,
        artifactContentBase64: packed.toString('base64')
    });
}
