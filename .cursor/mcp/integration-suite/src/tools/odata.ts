export function odataString(value: string): string {
    return `'${value.replace(/'/g, "''")}'`;
}

export function entityKey(id: string): string {
    return `(${odataString(id)})`;
}

export function artifactKey(id: string, version = 'active'): string {
    return `(Id=${odataString(id)},Version=${odataString(version)})`;
}

export function unwrapOData<T>(payload: unknown): T {
    if (payload && typeof payload === 'object' && 'd' in payload) {
        const data = (payload as { d: T & { results?: T } }).d;
        if (data && typeof data === 'object' && 'results' in (data as object)) {
            return (data as { results: T }).results;
        }
        return data;
    }
    return payload as T;
}

export function asRecord(value: unknown): Record<string, unknown> {
    if (value && typeof value === 'object') {
        return value as Record<string, unknown>;
    }
    return {};
}

export function readString(record: Record<string, unknown>, ...keys: string[]): string {
    for (const key of keys) {
        const value = record[key];
        if (typeof value === 'string' && value.length > 0) {
            return value;
        }
    }
    return '';
}

export function snippet(text: string, max = 500): string {
    const compact = text.replace(/\s+/g, ' ').trim();
    if (compact.length <= max) {
        return compact;
    }
    return `${compact.slice(0, max)}…`;
}
