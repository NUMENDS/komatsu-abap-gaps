export type TenantEnvironment = 'development' | 'test' | 'production';

export interface TenantConfig {
    baseUrl: string;
    tokenUrl?: string;
    clientId?: string;
    clientSecret?: string;
    username?: string;
    password?: string;
    environment: TenantEnvironment;
    writeEnabled: boolean;
    approvalRequired: boolean;
    auditLogPath: string;
    runtimeBaseUrl: string;
    runtimeTokenUrl?: string;
    runtimeClientId?: string;
    runtimeClientSecret?: string;
}

export interface RuntimeCredentials {
    baseUrl: string;
    tokenUrl: string;
    clientId: string;
    clientSecret: string;
}
