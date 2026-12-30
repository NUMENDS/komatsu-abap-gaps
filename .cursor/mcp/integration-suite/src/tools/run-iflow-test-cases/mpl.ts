import type { MessageFilter } from '@/types/cpi-models.js';

const POLL_INTERVAL_MS = 1000;
const MAX_POLLS = 10;
const START_MARGIN_MS = 5000;
const START_KEYS = ['LogStart', 'logStart'];
const END_KEYS = ['LogEnd', 'logEnd'];
const GUID_FIELDS = ['MessageGuid', 'messageGuid'];
const GUID_KEYS = ['MessageGuid', 'messageGuid', 'Id', 'id'];
const FALLBACK_DURATION_KEYS = ['ProcessingTime', 'processingTime', 'Duration', 'duration', 'ProcessingDurationMillis'];

export const MPL_NOT_FOUND = 'não encontrado';

export interface MplLookup {
    iflowId: string;
    mplId?: string;
    startedAt: Date;
    used: Set<string>;
    getMessages: (filter: MessageFilter) => Promise<unknown>;
    sleep?: (ms: number) => Promise<void>;
}

export function parseMplDate(value: unknown): number | undefined {
    if (typeof value !== 'string' || !value.trim()) {
        return undefined;
    }
    const odata = /^\/Date\((-?\d+)([+-]\d{4})?\)\/$/.exec(value.trim());
    if (odata) {
        return Number(odata[1]);
    }
    const parsed = Date.parse(value);
    return Number.isNaN(parsed) ? undefined : parsed;
}

export function durationMs(message?: Record<string, unknown>): number | undefined {
    const start = firstDate(message, START_KEYS);
    const end = firstDate(message, END_KEYS);
    if (start !== undefined && end !== undefined) {
        return Math.max(0, end - start);
    }
    return fallbackDuration(message);
}

export function messageStatus(message?: Record<string, unknown>): string {
    if (!message) {
        return MPL_NOT_FOUND;
    }
    const value = message.Status ?? message.status;
    return typeof value === 'string' && value.trim() ? value : MPL_NOT_FOUND;
}

export async function correlateMpl(lookup: MplLookup): Promise<Record<string, unknown> | undefined> {
    const sleep = lookup.sleep ?? defaultSleep;
    if (lookup.mplId) {
        const exact = await findByGuid(lookup, sleep);
        if (exact) {
            return exact;
        }
    }
    for (let poll = 0; poll <= MAX_POLLS; poll += 1) {
        const found = await newestUnused(lookup);
        if (found) {
            return found;
        }
        if (poll < MAX_POLLS) {
            await sleep(POLL_INTERVAL_MS);
        }
    }
    return undefined;
}

const findByGuid = async (lookup: MplLookup, sleep: (ms: number) => Promise<void>): Promise<Record<string, unknown> | undefined> => {
    const mplId = lookup.mplId as string;
    for (let poll = 0; poll <= MAX_POLLS; poll += 1) {
        const rows = asRows(await lookup.getMessages({ integrationFlowId: lookup.iflowId, msgGuid: mplId }));
        const exact = rows.find((row) => guidOf(row) === mplId);
        if (exact) {
            lookup.used.add(keyOf(exact));
            return exact;
        }
        if (poll < MAX_POLLS) {
            await sleep(POLL_INTERVAL_MS);
        }
    }
    return undefined;
};

const newestUnused = async (lookup: MplLookup): Promise<Record<string, unknown> | undefined> => {
    const rows = asRows(await lookup.getMessages({ integrationFlowId: lookup.iflowId, logStart: logStartOf(lookup.startedAt) }));
    const fresh = rows.filter((row) => !lookup.used.has(keyOf(row)));
    fresh.sort((left, right) => (firstDate(right, START_KEYS) ?? 0) - (firstDate(left, START_KEYS) ?? 0));
    const chosen = fresh[0];
    if (chosen) {
        lookup.used.add(keyOf(chosen));
    }
    return chosen;
};

const logStartOf = (startedAt: Date): string => new Date(startedAt.getTime() - START_MARGIN_MS).toISOString().slice(0, 19);

const guidOf = (message: Record<string, unknown>): string => {
    for (const key of GUID_FIELDS) {
        const value = message[key];
        if (typeof value === 'string' && value.trim()) {
            return value;
        }
    }
    return '';
};

const keyOf = (message: Record<string, unknown>): string => {
    for (const key of GUID_KEYS) {
        const value = message[key];
        if (typeof value === 'string' && value.trim()) {
            return value;
        }
    }
    return `${firstDate(message, START_KEYS) ?? 0}|${messageStatus(message)}`;
};

const firstDate = (message: Record<string, unknown> | undefined, keys: string[]): number | undefined => {
    for (const key of keys) {
        const parsed = parseMplDate(message?.[key]);
        if (parsed !== undefined) {
            return parsed;
        }
    }
    return undefined;
};

const fallbackDuration = (message: Record<string, unknown> | undefined): number | undefined => {
    for (const key of FALLBACK_DURATION_KEYS) {
        const value = message?.[key];
        if (typeof value === 'number') {
            return value;
        }
        if (typeof value === 'string' && value.trim() && !Number.isNaN(Number(value))) {
            return Number(value);
        }
    }
    return undefined;
};

const asRows = (messages: unknown): Array<Record<string, unknown>> =>
    (Array.isArray(messages) ? messages : []).filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object');

const defaultSleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));
