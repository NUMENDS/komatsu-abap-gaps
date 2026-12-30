import { buildEndpointUrl } from '@/tools/endpoint-url.js';
import { type HttpClient, type HttpResponse, nodeFetchClient } from '@/tools/http.js';
import { buildMessageFilter } from '@/tools/message-filter.js';
import { artifactKey, asRecord, entityKey, odataString, readString, snippet, unwrapOData } from '@/tools/odata.js';
import { type ArtifactKind, ERROR_MESSAGE_STATUSES, type MessageFilter, type ServiceEndpointRecord } from '@/types/cpi-models.js';
import { AuthError, ODataError } from '@/types/errors.js';
import type { TenantConfig } from '@/types/tenant-config.js';

const ARTIFACT_SET: Record<ArtifactKind, string> = {
    iflow: 'IntegrationDesigntimeArtifacts',
    mapping: 'MessageMappingDesigntimeArtifacts'
};

const DEPLOY_ACTION: Record<ArtifactKind, string> = {
    iflow: 'DeployIntegrationDesigntimeArtifact',
    mapping: 'DeployMessageMappingDesigntimeArtifact'
};

const SAVE_ACTION: Record<ArtifactKind, string> = {
    iflow: 'IntegrationDesigntimeArtifactSaveAsVersion',
    mapping: 'MessageMappingDesigntimeArtifactSaveAsVersion'
};

const MAX_POLLS = 60;
const POLL_MS = 1000;
const MESSAGE_TOP = 50;

const messageQuery = (filter: MessageFilter, withTop: boolean): string => {
    const parts: string[] = [];
    const clause = buildMessageFilter(filter);
    if (clause) {
        parts.push(`$filter=${encodeURIComponent(clause)}`);
    }
    if (withTop) {
        parts.push(`$top=${MESSAGE_TOP}`);
    }
    return parts.length > 0 ? `?${parts.join('&')}` : '';
};

const readOptional = async <T>(work: () => Promise<T>): Promise<T | undefined> => {
    try {
        return await work();
    } catch (ignore) {
        void ignore;
        return undefined;
    }
};

export interface CpiClientDeps {
    fetch?: HttpClient;
    sleep?: (ms: number) => Promise<void>;
}

export interface CpiClient {
    listPackages: () => Promise<unknown>;
    getPackage: (id: string) => Promise<unknown>;
    createPackage: (input: { id: string; name?: string; shortText?: string }) => Promise<unknown>;
    downloadArtifact: (kind: ArtifactKind, id: string) => Promise<Buffer>;
    uploadArtifact: (kind: ArtifactKind, id: string, artifactContentBase64: string) => Promise<void>;
    createArtifact: (kind: ArtifactKind, input: { id: string; packageId: string; artifactContentBase64?: string }) => Promise<void>;
    deleteArtifact: (kind: ArtifactKind, id: string) => Promise<void>;
    readArtifactVersion: (kind: ArtifactKind, id: string) => Promise<string>;
    saveArtifactVersion: (kind: ArtifactKind, id: string, version: string) => Promise<void>;
    deployArtifact: (kind: ArtifactKind, id: string) => Promise<string>;
    waitDeployStatus: (taskId: string) => Promise<string>;
    getDeployError: (id: string) => Promise<string | null>;
    listEndpoints: (iflowId?: string) => Promise<ServiceEndpointRecord[]>;
    getIflowConfigurations: (iflowId: string) => Promise<unknown>;
    listIflows: (packageId: string) => Promise<unknown>;
    listMessageMappings: () => Promise<unknown>;
    getMessages: (filter: MessageFilter) => Promise<unknown>;
    countMessages: (filter: MessageFilter) => Promise<number>;
}

interface TokenCache {
    value: string;
    expiresAt: number;
}

const apiRoot = (baseUrl: string): string => `${baseUrl.replace(/\/+$/, '')}/api/v1`;

const defaultSleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

const cookieHeader = (response: HttpResponse): string => {
    const raw = response.headers.getSetCookie?.() ?? [];
    const fromHeader = response.headers.get('set-cookie');
    const parts = raw.length > 0 ? raw : fromHeader ? [fromHeader] : [];
    return parts
        .map((cookie) => cookie.split(';')[0])
        .filter((cookie) => cookie.length > 0)
        .join('; ');
};

const readTaskId = (text: string): string => {
    const trimmed = text.trim();
    if (!trimmed.startsWith('{') && !trimmed.startsWith('[')) {
        return trimmed.replace(/^"|"$/g, '');
    }
    try {
        const parsed = JSON.parse(trimmed) as { TaskId?: string; d?: { TaskId?: string } };
        return parsed.TaskId ?? parsed.d?.TaskId ?? trimmed;
    } catch {
        return trimmed;
    }
};

export function createCpiClient(config: TenantConfig, deps: CpiClientDeps = {}): CpiClient {
    const http = deps.fetch ?? nodeFetchClient();
    const sleep = deps.sleep ?? defaultSleep;
    const root = apiRoot(config.baseUrl);
    let token: TokenCache | null = null;
    let csrf: { token: string; cookie: string } | null = null;

    const authorization = async (): Promise<string> => {
        if (config.username && config.password && !(config.clientId && config.clientSecret && config.tokenUrl)) {
            const encoded = Buffer.from(`${config.username}:${config.password}`).toString('base64');
            return `Basic ${encoded}`;
        }
        return `Bearer ${await ensureToken()}`;
    };

    const ensureToken = async (): Promise<string> => {
        const now = Date.now();
        if (token && token.expiresAt > now + 5 * 60 * 1000) {
            return token.value;
        }
        if (!config.tokenUrl || !config.clientId || !config.clientSecret) {
            throw new AuthError('OAuth client credentials are not configured.');
        }
        const body = new URLSearchParams({
            grant_type: 'client_credentials',
            client_id: config.clientId,
            client_secret: config.clientSecret
        });
        const response = await http(config.tokenUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: body.toString()
        });
        const text = await response.text();
        if (response.status !== 200) {
            throw new AuthError(`Authentication failed (HTTP ${response.status}). Check the service key.`);
        }
        let accessToken = '';
        let expiresIn = 0;
        try {
            const parsed = JSON.parse(text) as { access_token?: string; expires_in?: number };
            accessToken = parsed.access_token ?? '';
            expiresIn = parsed.expires_in ?? 0;
        } catch {
            throw new AuthError('Invalid response from the OAuth token URL.');
        }
        if (!accessToken) {
            throw new AuthError('Invalid response from the OAuth token URL.');
        }
        token = { value: accessToken, expiresAt: now + expiresIn * 1000 };
        return accessToken;
    };

    const ensureCsrf = async (): Promise<void> => {
        if (csrf) {
            return;
        }
        const response = await http(`${root}/`, {
            method: 'GET',
            headers: {
                Authorization: await authorization(),
                'X-CSRF-Token': 'Fetch',
                Accept: 'application/json'
            }
        });
        const header = response.headers.get('x-csrf-token');
        if (!header || header.toLowerCase() === 'required') {
            throw new ODataError('CSRF handshake failed.', response.status);
        }
        csrf = { token: header, cookie: cookieHeader(response) };
    };

    const request = async (method: string, path: string, body?: string, accept = 'application/json', attempt = 0): Promise<HttpResponse> => {
        const mutating = method !== 'GET';
        if (mutating) {
            await ensureCsrf();
        }
        const headers: Record<string, string> = {
            Authorization: await authorization(),
            Accept: accept
        };
        if (mutating && csrf) {
            headers['X-CSRF-Token'] = csrf.token;
            if (csrf.cookie) {
                headers.Cookie = csrf.cookie;
            }
            headers['Content-Type'] = 'application/json';
        }
        const response = await http(`${root}/${path}`, { method, headers, body });
        if (response.status === 401 && attempt < 1 && config.tokenUrl) {
            token = null;
            return request(method, path, body, accept, attempt + 1);
        }
        if (response.status === 403 && mutating && attempt < 1) {
            csrf = null;
            return request(method, path, body, accept, attempt + 1);
        }
        if (response.status >= 400) {
            const text = await response.text();
            throw new ODataError(`OData request failed (HTTP ${response.status}) on ${path}: ${snippet(text) || response.status}`, response.status);
        }
        return response;
    };

    const getJson = async (path: string): Promise<unknown> => {
        const response = await request('GET', path);
        const text = await response.text();
        if (!text) {
            return {};
        }
        return JSON.parse(text) as unknown;
    };

    const sendJson = async (method: string, path: string, payload: unknown): Promise<unknown> => {
        const response = await request(method, path, JSON.stringify(payload));
        const text = await response.text();
        if (!text) {
            return {};
        }
        try {
            return JSON.parse(text) as unknown;
        } catch {
            return { raw: text };
        }
    };

    const artifactPath = (kind: ArtifactKind, id: string): string => `${ARTIFACT_SET[kind]}${artifactKey(id)}`;

    const enrichMessage = async (message: Record<string, unknown>): Promise<Record<string, unknown>> => {
        const guid = readString(message, 'MessageGuid', 'messageGuid');
        if (!guid) {
            return message;
        }
        const base = `MessageProcessingLogs${entityKey(guid)}`;
        const adapterAttributes = await readOptional(() => getJson(`${base}/AdapterAttributes`));
        const customHeaderProperties = await readOptional(async () => unwrapOData<unknown>(await getJson(`${base}/CustomHeaderProperties`)));
        const attachments = await readOptional(async () => unwrapOData<unknown[]>(await getJson(`${base}/Attachments`)));
        const messageAttachmentFiles = await readAttachments(Array.isArray(attachments) ? attachments : []);
        const status = readString(message, 'Status', 'status');
        let errorInformation: unknown;
        let errorInformationValue: string | undefined;
        if (ERROR_MESSAGE_STATUSES.includes(status as (typeof ERROR_MESSAGE_STATUSES)[number])) {
            errorInformation = await readOptional(async () => unwrapOData<unknown>(await getJson(`${base}/ErrorInformation`)));
            errorInformationValue = await readOptional(async () => (await request('GET', `${base}/ErrorInformation/$value`, undefined, 'text/plain')).text());
        }
        return {
            ...message,
            adapterAttributes,
            customHeaderProperties,
            attachments,
            messageAttachmentFiles,
            errorInformation,
            errorInformationValue
        };
    };

    const readAttachments = async (attachments: unknown[]): Promise<Array<{ description?: string; data: string }>> => {
        const files: Array<{ description?: string; data: string }> = [];
        for (const attachment of attachments) {
            const record = asRecord(attachment);
            const id = readString(record, 'Id', 'id');
            if (!id) {
                continue;
            }
            const data = await readOptional(async () => (await request('GET', `MessageProcessingLogAttachments${entityKey(id)}/$value`, undefined, 'text/plain')).text());
            if (data !== undefined) {
                files.push({ description: readString(record, 'Name', 'name'), data });
            }
        }
        return files;
    };

    return {
        listPackages: async () => unwrapOData(await getJson('IntegrationPackages')),
        getPackage: async (id) => unwrapOData(await getJson(`IntegrationPackages${entityKey(id)}`)),
        createPackage: async ({ id, name, shortText }) => {
            const description = shortText ?? 'No description';
            return sendJson('POST', 'IntegrationPackages', {
                Id: id,
                Name: name ?? id,
                Description: description,
                ShortText: description
            });
        },
        downloadArtifact: async (kind, id) => {
            const response = await request('GET', `${artifactPath(kind, id)}/$value`, undefined, 'application/octet-stream');
            return Buffer.from(await response.arrayBuffer());
        },
        uploadArtifact: async (kind, id, artifactContentBase64) => {
            const payload =
                kind === 'mapping' ? { Name: id, ArtifactContent: artifactContentBase64 } : { Id: id, Name: id, Version: 'active', ArtifactContent: artifactContentBase64 };
            await sendJson('PUT', artifactPath(kind, id), payload);
        },
        createArtifact: async (kind, input) => {
            const payload: Record<string, string> = {
                Id: input.id,
                Name: input.id,
                PackageId: input.packageId
            };
            if (input.artifactContentBase64) {
                payload.ArtifactContent = input.artifactContentBase64;
            }
            await sendJson('POST', ARTIFACT_SET[kind], payload);
        },
        deleteArtifact: async (kind, id) => {
            await request('DELETE', artifactPath(kind, id));
        },
        readArtifactVersion: async (kind, id) => {
            const entity = asRecord(unwrapOData(await getJson(artifactPath(kind, id))));
            const version = readString(entity, 'Version', 'version');
            if (!version) {
                throw new ODataError(`Artifact ${id} did not return a version.`, 200);
            }
            return version;
        },
        saveArtifactVersion: async (kind, id, version) => {
            const path = `${SAVE_ACTION[kind]}?Id=${odataString(id)}&SaveAsVersion=${odataString(version)}`;
            await request('POST', path, '{}');
        },
        deployArtifact: async (kind, id) => {
            const path = `${DEPLOY_ACTION[kind]}?Id=${odataString(id)}&Version=${odataString('active')}`;
            const response = await request('POST', path, '{}');
            return readTaskId(await response.text());
        },
        waitDeployStatus: async (taskId) => {
            for (let attempt = 0; attempt < MAX_POLLS; attempt += 1) {
                const entity = asRecord(unwrapOData(await getJson(`BuildAndDeployStatus${entityKey(taskId)}`)));
                const status = readString(entity, 'Status', 'status');
                if (!status) {
                    throw new ODataError(`Error getting deployment status for ${taskId}.`, 200);
                }
                if (status !== 'DEPLOYING') {
                    return status;
                }
                await sleep(POLL_MS);
            }
            return 'DEPLOYING';
        },
        getDeployError: async (id) => {
            try {
                const response = await request('GET', `IntegrationRuntimeArtifacts${entityKey(id)}/ErrorInformation/$value`, undefined, 'application/xml');
                const text = (await response.text()).trim();
                return text.length > 0 ? text : null;
            } catch (error) {
                if (error instanceof ODataError && error.status === 404) {
                    return null;
                }
                throw error;
            }
        },
        listEndpoints: async (iflowId) => {
            const filter = iflowId ? `?$filter=${encodeURIComponent(`Name eq ${odataString(iflowId)}`)}` : '';
            const rows = unwrapOData<ServiceEndpointRecord[]>(await getJson(`ServiceEndpoints${filter}`));
            const list = Array.isArray(rows) ? rows : [];
            return list.map((endpoint) => {
                const record = asRecord(endpoint);
                const id = readString(record, 'Id', 'id');
                const protocol = readString(record, 'Protocol', 'protocol');
                return {
                    ...endpoint,
                    URL: buildEndpointUrl({ id, protocol }, config.runtimeBaseUrl)
                };
            });
        },
        getIflowConfigurations: async (iflowId) => unwrapOData(await getJson(`${artifactPath('iflow', iflowId)}/Configurations`)),
        listIflows: async (packageId) => unwrapOData(await getJson(`IntegrationPackages${entityKey(packageId)}/IntegrationDesigntimeArtifacts`)),
        listMessageMappings: async () => unwrapOData(await getJson('MessageMappingDesigntimeArtifacts')),
        getMessages: async (filter) => {
            const query = messageQuery(filter, true);
            const rows = unwrapOData<unknown[]>(await getJson(`MessageProcessingLogs${query}`));
            const list = Array.isArray(rows) ? rows : [];
            return Promise.all(list.map(async (row) => enrichMessage(asRecord(row))));
        },
        countMessages: async (filter) => {
            const response = await request('GET', `MessageProcessingLogs/$count${messageQuery(filter, false)}`, undefined, 'text/plain');
            const count = Number((await response.text()).trim());
            if (Number.isNaN(count)) {
                throw new ODataError('Message count response was not a number.', 200);
            }
            return count;
        }
    };
}
