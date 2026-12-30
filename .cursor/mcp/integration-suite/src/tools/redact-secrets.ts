import { findXmlSecrets } from '@/tools/xml-secret.js';

const SENSITIVE_NAME = /password|passwd|secret|token|credential|api[-_]?key|(?:^|[_-])key$/i;
const ASSIGNMENT = /((?:password|passwd|secret|token|credential|api[-_]?key)\s*[:=]\s*)(['"])[^'"\n]*\2/gi;
const NAME_FIELDS = new Set(['ParameterKey', 'parameterKey', 'Name', 'name', 'Key', 'key']);

export function isSensitiveName(name: string): boolean {
    return SENSITIVE_NAME.test(name);
}

export function redactText(text: string): string {
    return maskXmlSecrets(text.replace(ASSIGNMENT, '$1$2***$2'));
}

const maskXmlSecrets = (text: string): string => {
    let masked = '';
    let cursor = 0;
    for (const secret of findXmlSecrets(text)) {
        masked += `${text.slice(cursor, secret.valueIndex)}***`;
        cursor = secret.valueIndex + secret.valueLength;
    }
    return cursor === 0 ? text : `${masked}${text.slice(cursor)}`;
};

export function redactSecrets<T>(value: T): T {
    return walk(value) as T;
}

const walk = (value: unknown): unknown => {
    if (Array.isArray(value)) {
        return value.map((item) => walk(item));
    }
    if (!value || typeof value !== 'object') {
        return value;
    }
    const record = value as Record<string, unknown>;
    const parameterName = readName(record);
    const copy: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(record)) {
        copy[key] = maskEntry(key, item, parameterName);
    }
    return copy;
};

const readName = (record: Record<string, unknown>): string | undefined => {
    for (const field of NAME_FIELDS) {
        const value = record[field];
        if (typeof value === 'string') {
            return value;
        }
    }
    return undefined;
};

const maskEntry = (key: string, item: unknown, parameterName: string | undefined): unknown => {
    const sensitiveParameter = Boolean(parameterName && isSensitiveName(parameterName) && /value/i.test(key));
    const sensitiveField = typeof item === 'string' && !NAME_FIELDS.has(key) && isSensitiveName(key);
    if (typeof item === 'string' && (sensitiveParameter || sensitiveField)) {
        return '***';
    }
    return walk(item);
};
