import { requireRuntimeCredentials } from '@/config/tenant-config.js';
import type { HttpClient } from '@/tools/http.js';
import { nodeFetchClient } from '@/tools/http.js';
import { AuthError, ODataError } from '@/types/errors.js';
import type { TenantConfig } from '@/types/tenant-config.js';

export interface RuntimeRequest {
    path: string;
    method: string;
    contentType: string;
    body?: string;
    headers?: Array<{ key: string; value: string }>;
    throwOnServerError?: boolean;
}

export interface RuntimeResult {
    status: number;
    response: string;
    headers?: Record<string, string>;
}

export interface RuntimeHttpClient {
    send: (request: RuntimeRequest) => Promise<RuntimeResult>;
}

const MPL_HEADER = 'SAP_MessageProcessingLogID';

const readMplHeader = (response: { headers: { get: (name: string) => string | null } }): Record<string, string> | undefined => {
    const value = response.headers.get(MPL_HEADER);
    return value ? { [MPL_HEADER]: value } : undefined;
};

interface TokenCache {
    value: string;
    expiresAt: number;
}

export function createRuntimeHttpClient(config: TenantConfig, fetchImpl: HttpClient = nodeFetchClient()): RuntimeHttpClient {
    const credentials = requireRuntimeCredentials(config);
    let token: TokenCache | null = null;

    const ensureToken = async (): Promise<string> => {
        const now = Date.now();
        if (token && token.expiresAt > now + 5 * 60 * 1000) {
            return token.value;
        }
        const body = new URLSearchParams({
            grant_type: 'client_credentials',
            client_id: credentials.clientId,
            client_secret: credentials.clientSecret
        });
        const response = await fetchImpl(credentials.tokenUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: body.toString()
        });
        const text = await response.text();
        if (response.status !== 200) {
            throw new AuthError(`Runtime authentication failed (HTTP ${response.status}). Check the integration-flow service key.`);
        }
        let accessToken = '';
        let expiresIn = 0;
        try {
            const parsed = JSON.parse(text) as { access_token?: string; expires_in?: number };
            accessToken = parsed.access_token ?? '';
            expiresIn = parsed.expires_in ?? 0;
        } catch {
            throw new AuthError('Invalid response from the runtime OAuth token URL.');
        }
        if (!accessToken) {
            throw new AuthError('Invalid response from the runtime OAuth token URL.');
        }
        token = { value: accessToken, expiresAt: now + expiresIn * 1000 };
        return accessToken;
    };

    return {
        send: async (request) => {
            const headers: Record<string, string> = {
                'Content-Type': request.contentType
            };
            for (const header of request.headers ?? []) {
                headers[header.key] = header.value;
            }
            headers.Authorization = `Bearer ${await ensureToken()}`;
            const path = request.path.startsWith('/') ? request.path : `/${request.path}`;
            const response = await fetchImpl(`${credentials.baseUrl}${path}`, {
                method: request.method,
                headers,
                body: request.method === 'GET' || request.method === 'DELETE' ? undefined : request.body
            });
            if (request.throwOnServerError !== false && response.status >= 500) {
                throw new ODataError(`Runtime request failed (HTTP ${response.status}).`, response.status);
            }
            const mplHeaders = readMplHeader(response);
            return {
                status: response.status,
                response: await response.text(),
                ...(mplHeaders ? { headers: mplHeaders } : {})
            };
        }
    };
}
