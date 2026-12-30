import { describe, expect, it } from 'vitest';

import { createMcpServer } from '@/server/mcp-server.js';

const TOOL_NAMES = [
    'list_packages',
    'get_package',
    'create_package',
    'get_iflow',
    'create_empty_iflow',
    'update_iflow',
    'list_iflows',
    'get_iflow_configurations',
    'get_iflow_endpoints',
    'deploy_iflow',
    'get_deploy_error',
    'get_message_mapping',
    'update_message_mapping',
    'deploy_message_mapping',
    'create_empty_mapping',
    'list_message_mappings',
    'create_mapping_test_iflow',
    'send_http_message',
    'get_messages',
    'count_messages',
    'discover_packages',
    'format_iflow_layout',
    'list_iflow_examples',
    'get_iflow_example',
    'list_mapping_examples',
    'get_mapping_example',
    'get_docs',
    'search_docs',
    'get_audit_log',
    'review_iflow',
    'run_iflow_test_cases'
];

describe('createMcpServer', () => {
    it('registers the Integration Suite tools', () => {
        const server = createMcpServer();
        const tools = (server as unknown as { _registeredTools: Record<string, unknown> })._registeredTools;
        expect(Object.keys(tools).sort()).toEqual([...TOOL_NAMES].sort());
    });
});
