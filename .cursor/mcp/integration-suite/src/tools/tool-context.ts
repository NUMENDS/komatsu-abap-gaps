import { loadTenantConfig } from '@/config/tenant-config.js';
import { type ApprovalSession } from '@/tools/approval-session.js';
import { type ApprovalStore, createApprovalStore } from '@/tools/approval-store.js';
import { type AuditLog, createAuditLog } from '@/tools/audit-log.js';
import { type BundleWorkspace, createBundleWorkspace } from '@/tools/bundle-workspace.js';
import { type ContentCatalog, createCatalog } from '@/tools/catalog.js';
import { type CpiClient, createCpiClient } from '@/tools/cpi-client.js';
import { resolvePackageRoot } from '@/tools/paths.js';
import { type RuntimeHttpClient, createRuntimeHttpClient } from '@/tools/runtime-http-client.js';
import type { TenantConfig } from '@/types/tenant-config.js';

export interface ToolContext {
    config: () => TenantConfig;
    client: () => CpiClient;
    runtime: () => RuntimeHttpClient;
    workspace: BundleWorkspace;
    catalog: ContentCatalog;
    audit: AuditLog;
    approvals: ApprovalStore;
    approval?: ApprovalSession;
}

export function createToolContext(overrides?: Partial<ToolContext>): ToolContext {
    let configCache: TenantConfig | undefined;
    let clientCache: CpiClient | undefined;
    let runtimeCache: RuntimeHttpClient | undefined;
    const loadConfig = (): TenantConfig => {
        if (!configCache) {
            configCache = loadTenantConfig();
        }
        return configCache;
    };
    const base: ToolContext = {
        config: loadConfig,
        client: () => {
            if (!clientCache) {
                clientCache = createCpiClient(loadConfig());
            }
            return clientCache;
        },
        runtime: () => {
            if (!runtimeCache) {
                runtimeCache = createRuntimeHttpClient(loadConfig());
            }
            return runtimeCache;
        },
        workspace: createBundleWorkspace(),
        catalog: createCatalog(resolvePackageRoot()),
        audit: createAuditLog(() => loadConfig().auditLogPath),
        approvals: createApprovalStore()
    };
    return { ...base, ...overrides };
}

let shared: ToolContext | undefined;

export function defaultToolContext(): ToolContext {
    if (!shared) {
        shared = createToolContext();
    }
    return shared;
}
