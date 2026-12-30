import { homedir } from 'node:os';
import { join } from 'node:path';

import { ConfigError } from '@/types/errors.js';
import type { RuntimeCredentials, TenantConfig, TenantEnvironment } from '@/types/tenant-config.js';

const ENVIRONMENTS: TenantEnvironment[] = ['development', 'test', 'production'];

const read = (env: NodeJS.ProcessEnv, ...keys: string[]): string | undefined => {
    for (const key of keys) {
        const value = env[key]?.trim();
        if (value) {
            return value;
        }
    }
    return undefined;
};

const stripTrailingSlash = (value: string): string => value.replace(/\/+$/, '');

const parseApprovalRequired = (value: string | undefined): boolean => {
    const normalized = value?.toLowerCase();
    return normalized !== 'false' && normalized !== '0';
};

const resolveApprovalRequired = (env: NodeJS.ProcessEnv, environment: TenantEnvironment): boolean => {
    const requested = parseApprovalRequired(read(env, 'CPI_APPROVAL_REQUIRED', 'IS_APPROVAL_REQUIRED'));
    return environment === 'production' ? true : requested;
};

export function approvalOverrideWarning(env: NodeJS.ProcessEnv = process.env): string | undefined {
    if (parseApprovalRequired(read(env, 'CPI_APPROVAL_REQUIRED', 'IS_APPROVAL_REQUIRED'))) {
        return undefined;
    }
    if ((read(env, 'CPI_ENV', 'IS_ENV') ?? '').toLowerCase() !== 'production') {
        return undefined;
    }
    return 'CPI_APPROVAL_REQUIRED is off but ignored: human approval is always required on a production tenant.';
}

const normalizeDesignBase = (value: string): string => stripTrailingSlash(value).replace(/\/api\/v1$/i, '');

const parseEnvironment = (value: string | undefined): TenantEnvironment => {
    if (!value) {
        return 'development';
    }
    if (ENVIRONMENTS.includes(value as TenantEnvironment)) {
        return value as TenantEnvironment;
    }
    throw new ConfigError(`Invalid CPI_ENV "${value}". Use development, test or production.`);
};

const requireValue = (value: string | undefined, label: string): string => {
    if (!value) {
        throw new ConfigError(`Missing required environment variable ${label}.`);
    }
    return value;
};

export function loadTenantConfig(env: NodeJS.ProcessEnv = process.env): TenantConfig {
    const baseUrl = normalizeDesignBase(requireValue(read(env, 'CPI_BASE_URL', 'IS_BASE_URL'), 'CPI_BASE_URL (alias IS_BASE_URL)'));
    const clientId = read(env, 'CPI_CLIENT_ID', 'IS_CLIENT_ID');
    const clientSecret = read(env, 'CPI_CLIENT_SECRET', 'IS_CLIENT_SECRET');
    const tokenUrl = read(env, 'CPI_TOKEN_URL', 'IS_TOKEN_URL');
    const username = read(env, 'CPI_USER', 'IS_USER');
    const password = read(env, 'CPI_PASSWORD', 'IS_PASSWORD');
    const hasOAuth = Boolean(clientId && clientSecret && tokenUrl);
    const hasBasic = Boolean(username && password);
    const partialOAuth = Boolean(clientId || clientSecret || tokenUrl) && !hasOAuth;

    if (partialOAuth && !hasBasic) {
        throw new ConfigError('Incomplete OAuth configuration. Set CPI_CLIENT_ID, CPI_CLIENT_SECRET and CPI_TOKEN_URL together.');
    }
    if (!hasOAuth && !hasBasic) {
        throw new ConfigError('Missing authentication. Set CPI_CLIENT_ID, CPI_CLIENT_SECRET and CPI_TOKEN_URL, or CPI_USER and CPI_PASSWORD.');
    }

    const runtimeBaseUrl = stripTrailingSlash(read(env, 'CPI_RUNTIME_BASE_URL', 'IS_RUNTIME_BASE_URL') ?? baseUrl);
    const writeFlag = read(env, 'CPI_WRITE_ENABLED', 'IS_WRITE_ENABLED')?.toLowerCase();
    const environment = parseEnvironment(read(env, 'CPI_ENV', 'IS_ENV'));

    return {
        baseUrl,
        tokenUrl,
        clientId,
        clientSecret,
        username,
        password,
        environment,
        writeEnabled: writeFlag === 'true' || writeFlag === '1',
        approvalRequired: resolveApprovalRequired(env, environment),
        auditLogPath: read(env, 'CPI_AUDIT_LOG_PATH', 'IS_AUDIT_LOG_PATH') ?? join(homedir(), '.numen', 'mcp-integration-suite', 'audit.jsonl'),
        runtimeBaseUrl,
        runtimeTokenUrl: read(env, 'CPI_RUNTIME_TOKEN_URL', 'IS_RUNTIME_TOKEN_URL'),
        runtimeClientId: read(env, 'CPI_RUNTIME_CLIENT_ID', 'IS_RUNTIME_CLIENT_ID'),
        runtimeClientSecret: read(env, 'CPI_RUNTIME_CLIENT_SECRET', 'IS_RUNTIME_CLIENT_SECRET')
    };
}

export function isProduction(config: TenantConfig): boolean {
    return config.environment === 'production';
}

export function requireRuntimeCredentials(config: TenantConfig): RuntimeCredentials {
    const clientId = config.runtimeClientId;
    const clientSecret = config.runtimeClientSecret;
    const tokenUrl = config.runtimeTokenUrl ?? config.tokenUrl;
    if (!clientId || !clientSecret || !tokenUrl) {
        throw new ConfigError(
            'Runtime HTTP credentials are not configured. Set CPI_RUNTIME_CLIENT_ID and CPI_RUNTIME_CLIENT_SECRET (aliases IS_RUNTIME_*) from the integration-flow service key.'
        );
    }
    return {
        baseUrl: config.runtimeBaseUrl,
        tokenUrl,
        clientId,
        clientSecret
    };
}
