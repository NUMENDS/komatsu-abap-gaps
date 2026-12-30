#!/usr/bin/env node

import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';

import { approvalOverrideWarning } from '@/config/tenant-config.js';
import { createMcpServer } from '@/server/mcp-server.js';

async function main(): Promise<void> {
    const warning = approvalOverrideWarning();
    if (warning) {
        console.error(warning);
    }
    const server = createMcpServer();
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error('integration-suite MCP server running on stdio');
}

main().catch(console.error);
