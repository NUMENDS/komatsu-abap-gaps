export function jsonPathExists(payload: string, path: string): boolean {
    if (!path.startsWith('$')) {
        throw new Error(`JSONPath must start with $: ${path}`);
    }
    let current: unknown = JSON.parse(payload);
    for (const token of tokens(path)) {
        if (current === null || current === undefined) {
            return false;
        }
        current = step(current, token);
    }
    return current !== undefined && current !== null;
}

const tokens = (path: string): Array<string | number> => {
    const body = path.slice(1).replace(/^\./, '');
    if (!body) {
        return [];
    }
    const found: Array<string | number> = [];
    for (const part of body.split('.')) {
        const pattern = /([^[\].]+)|\[(\d+)\]/g;
        let match: RegExpExecArray | null;
        while ((match = pattern.exec(part))) {
            found.push(match[2] === undefined ? match[1] : Number(match[2]));
        }
    }
    return found;
};

const step = (current: unknown, token: string | number): unknown => {
    if (typeof token === 'number') {
        return Array.isArray(current) ? current[token] : undefined;
    }
    if (typeof current !== 'object' || current === null) {
        return undefined;
    }
    return (current as Record<string, unknown>)[token];
};
