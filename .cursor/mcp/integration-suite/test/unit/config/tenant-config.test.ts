import { describe, expect, it } from 'vitest';

import { approvalOverrideWarning, isProduction, loadTenantConfig, requireRuntimeCredentials } from '@/config/tenant-config.js';
import { ConfigError } from '@/types/errors.js';

const oauthEnv = {
    CPI_BASE_URL: 'https://tenant.example/api/v1/',
    CPI_TOKEN_URL: 'https://auth.example/oauth/token',
    CPI_CLIENT_ID: 'cid',
    CPI_CLIENT_SECRET: 'secret'
};

describe('loadTenantConfig', () => {
    it('reads OAuth settings and strips the api path', () => {
        const config = loadTenantConfig(oauthEnv);
        expect(config.baseUrl).toBe('https://tenant.example');
        expect(config.runtimeBaseUrl).toBe('https://tenant.example');
        expect(config.environment).toBe('development');
        expect(config.clientId).toBe('cid');
        expect(config.writeEnabled).toBe(false);
        expect(config.approvalRequired).toBe(true);
        expect(config.auditLogPath).toContain('mcp-integration-suite/audit.jsonl');
    });

    it('turns approval off only with false or 0', () => {
        expect(loadTenantConfig({ ...oauthEnv, CPI_APPROVAL_REQUIRED: 'false' }).approvalRequired).toBe(false);
        expect(loadTenantConfig({ ...oauthEnv, IS_APPROVAL_REQUIRED: '0' }).approvalRequired).toBe(false);
        expect(loadTenantConfig({ ...oauthEnv, CPI_APPROVAL_REQUIRED: 'no' }).approvalRequired).toBe(true);
        expect(loadTenantConfig(oauthEnv).approvalRequired).toBe(true);
    });

    it('always requires approval on production and warns about the ignored flag', () => {
        const env = { ...oauthEnv, CPI_ENV: 'production', CPI_APPROVAL_REQUIRED: 'false' };
        expect(loadTenantConfig(env).approvalRequired).toBe(true);
        expect(approvalOverrideWarning(env)).toContain('always required');
        expect(approvalOverrideWarning({ ...oauthEnv, CPI_APPROVAL_REQUIRED: 'false' })).toBeUndefined();
    });

    it('accepts IS aliases, runtime host and production', () => {
        const config = loadTenantConfig({
            IS_BASE_URL: 'https://design.example',
            IS_TOKEN_URL: 'https://auth.example/token',
            IS_CLIENT_ID: 'id',
            IS_CLIENT_SECRET: 'pw',
            IS_ENV: 'production',
            IS_RUNTIME_BASE_URL: 'https://runtime.example/',
            IS_RUNTIME_CLIENT_ID: 'rt',
            IS_RUNTIME_CLIENT_SECRET: 'rt-secret',
            IS_RUNTIME_TOKEN_URL: 'https://auth.example/runtime',
            IS_WRITE_ENABLED: 'true',
            IS_AUDIT_LOG_PATH: '/tmp/cpi-audit.jsonl'
        });
        expect(config.writeEnabled).toBe(true);
        expect(config.auditLogPath).toBe('/tmp/cpi-audit.jsonl');
        expect(config.environment).toBe('production');
        expect(config.runtimeBaseUrl).toBe('https://runtime.example');
        expect(isProduction(config)).toBe(true);
        expect(requireRuntimeCredentials(config).clientId).toBe('rt');
    });

    it('accepts basic authentication', () => {
        const config = loadTenantConfig({
            CPI_BASE_URL: 'https://tenant.example',
            CPI_USER: 'user',
            CPI_PASSWORD: 'pass'
        });
        expect(config.username).toBe('user');
        expect(config.tokenUrl).toBeUndefined();
    });

    it('rejects a missing base url', () => {
        expect(() => loadTenantConfig({})).toThrow(ConfigError);
    });

    it('rejects partial OAuth', () => {
        expect(() => loadTenantConfig({ CPI_BASE_URL: 'https://tenant.example', CPI_CLIENT_ID: 'only' })).toThrow(/Incomplete OAuth/);
    });

    it('rejects an unknown environment', () => {
        expect(() => loadTenantConfig({ ...oauthEnv, CPI_ENV: 'qa' })).toThrow(/Invalid CPI_ENV/);
    });

    it('requires runtime credentials only when asked', () => {
        expect(() => requireRuntimeCredentials(loadTenantConfig(oauthEnv))).toThrow(/Runtime HTTP credentials/);
    });
});
