import { appendFile, mkdir, readFile } from 'node:fs/promises';
import { dirname } from 'node:path';

import type { TenantConfig } from '@/types/tenant-config.js';

export type AuditResult = 'refused' | 'proposed' | 'executed' | 'failed';
export type ApprovalMode = 'token' | 'elicitation' | 'disabled';

export interface AuditEvent {
    ts: string;
    tool: string;
    tenant: string;
    artifact: string;
    approved_by?: string;
    result: AuditResult;
    reason?: string;
    approval_mode?: ApprovalMode;
}

export interface AuditFilter {
    from?: string;
    to?: string;
    artifact?: string;
}

export interface AuditLog {
    append: (event: AuditEvent) => Promise<void>;
    read: (filter?: AuditFilter) => Promise<AuditEvent[]>;
}

export function tenantHost(config: TenantConfig): string {
    try {
        return new URL(config.baseUrl).host;
    } catch (ignore) {
        void ignore;
        return config.baseUrl;
    }
}

export function createAuditLog(resolvePath: () => string): AuditLog {
    return {
        append: async (event) => {
            const path = resolvePath();
            await mkdir(dirname(path), { recursive: true });
            await appendFile(path, `${JSON.stringify(event)}\n`, 'utf8');
        },
        read: async (filter) => readEvents(resolvePath(), filter)
    };
}

const readEvents = async (path: string, filter?: AuditFilter): Promise<AuditEvent[]> => {
    let raw = '';
    try {
        raw = await readFile(path, 'utf8');
    } catch (ignore) {
        void ignore;
        return [];
    }
    return raw
        .split('\n')
        .map((line) => parseEvent(line))
        .filter((event): event is AuditEvent => event !== undefined && matches(event, filter));
};

const parseEvent = (line: string): AuditEvent | undefined => {
    const trimmed = line.trim();
    if (!trimmed) {
        return undefined;
    }
    try {
        return JSON.parse(trimmed) as AuditEvent;
    } catch (ignore) {
        void ignore;
        return undefined;
    }
};

const matches = (event: AuditEvent, filter?: AuditFilter): boolean => {
    if (!filter) {
        return true;
    }
    if (filter.artifact && !event.artifact.includes(filter.artifact)) {
        return false;
    }
    return within(event.ts, filter.from, filter.to);
};

const within = (ts: string, from?: string, to?: string): boolean => {
    const day = ts.slice(0, 10);
    if (from && (from.length === 10 ? day < from : ts < from)) {
        return false;
    }
    if (to && (to.length === 10 ? day > to : ts > to)) {
        return false;
    }
    return true;
};
