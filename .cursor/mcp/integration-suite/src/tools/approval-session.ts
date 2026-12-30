import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';

import type { ToolContext } from '@/tools/tool-context.js';

export interface ElicitationOutcome {
    action: 'accept' | 'decline' | 'cancel';
    approvedBy?: string;
}

export interface ApprovalSession {
    supportsElicitation: () => boolean;
    elicit: (summary: string) => Promise<ElicitationOutcome>;
}

const approvalSchema = {
    type: 'object' as const,
    properties: {
        approved_by: {
            type: 'string' as const,
            title: 'Quem aprova',
            description: 'Nome de quem aprova esta mudança',
            minLength: 1
        }
    },
    required: ['approved_by']
};

export function createServerApprovalSession(server: McpServer): ApprovalSession {
    return {
        supportsElicitation: () => clientSupportsForm(server),
        elicit: (summary) => elicitApproval(server, summary)
    };
}

export function bindApproval(context: ToolContext, server: McpServer): ToolContext {
    if (context.approval) {
        return context;
    }
    return { ...context, approval: createServerApprovalSession(server) };
}

const clientSupportsForm = (server: McpServer): boolean => {
    const elicitation = server.server.getClientCapabilities()?.elicitation;
    if (!elicitation || typeof elicitation !== 'object') {
        return false;
    }
    if (Object.keys(elicitation).length === 0) {
        return true;
    }
    return 'form' in elicitation && Boolean(elicitation.form);
};

const elicitApproval = async (server: McpServer, summary: string): Promise<ElicitationOutcome> => {
    const result = await server.server.elicitInput({
        mode: 'form',
        message: summary,
        requestedSchema: approvalSchema
    });
    const approvedBy = result.content?.approved_by;
    return {
        action: result.action,
        approvedBy: typeof approvedBy === 'string' ? approvedBy : undefined
    };
};
