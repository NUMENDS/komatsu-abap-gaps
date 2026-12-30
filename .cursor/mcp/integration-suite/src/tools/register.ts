import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { ZodTypeAny } from 'zod';

import type { ToolAnnotations, ToolResult } from '@/types/tool-output.js';

export const readOnlyRemote: ToolAnnotations = {
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: true
};

export const readOnlyLocal: ToolAnnotations = {
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false
};

export const mutationRemote: ToolAnnotations = {
    readOnlyHint: false,
    destructiveHint: true,
    idempotentHint: false,
    openWorldHint: true
};

export function registerHandler<TSchema extends ZodTypeAny>(
    server: McpServer,
    options: {
        name: string;
        title: string;
        description: string;
        schema: TSchema;
        annotations: ToolAnnotations;
        handle: (args: TSchema['_output']) => Promise<ToolResult>;
    }
): void {
    server.registerTool(
        options.name,
        {
            title: options.title,
            description: options.description,
            inputSchema: options.schema,
            annotations: options.annotations
        },
        options.handle as never
    );
}
