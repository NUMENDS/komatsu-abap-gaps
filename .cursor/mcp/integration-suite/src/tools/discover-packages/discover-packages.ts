import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { readOnlyLocal, registerHandler } from '@/tools/register.js';
import { runTool } from '@/tools/respond.js';
import { type ToolContext, defaultToolContext } from '@/tools/tool-context.js';
import type { ToolResult } from '@/types/tool-output.js';

export async function discoverPackages(context: ToolContext): Promise<ToolResult> {
    return runTool(() => context.catalog.readDiscoverPackages());
}

export function registerDiscoverPackages(server: McpServer, context: ToolContext = defaultToolContext()): void {
    registerHandler(server, {
        name: 'discover_packages',
        title: 'Discover integration packages',
        description: 'Return the local Discover Center catalog of integration packages shipped with this MCP.',
        schema: z.object({}).strict(),
        annotations: readOnlyLocal,
        handle: () => discoverPackages(context)
    });
}
