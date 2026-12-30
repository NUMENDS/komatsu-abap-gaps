const SECRET_NAME = /password|passwd|secret|token|credential|api[-_]?key/i;
const IGNORED_VALUES = [/^(?:true|false)$/i, /^-?\d+(?:[.,]\d+)?$/];
const CONFIG_KEY_EXCEPTIONS = new Set(['accesscontrolallowcredentials']);
const KEY_VALUE = /<key>\s*([^<]*?)\s*<\/key>\s*<value(?:\/>|>([^<]*)<\/value>)/gi;

export interface XmlSecret {
    keyIndex: number;
    valueIndex: number;
    valueLength: number;
}

export function findXmlSecrets(content: string): XmlSecret[] {
    const secrets: XmlSecret[] = [];
    for (const match of content.matchAll(KEY_VALUE)) {
        const secret = toSecret(match);
        if (secret) {
            secrets.push(secret);
        }
    }
    return secrets;
}

const toSecret = (match: RegExpMatchArray): XmlSecret | undefined => {
    const name = (match[1] ?? '').trim();
    const raw = match[2];
    if (raw === undefined || !SECRET_NAME.test(name) || CONFIG_KEY_EXCEPTIONS.has(name.toLowerCase())) {
        return undefined;
    }
    const value = raw.trim();
    if (isIgnorableValue(value)) {
        return undefined;
    }
    const valueIndex = (match.index ?? 0) + match[0].length - '</value>'.length - raw.length + (raw.length - raw.trimStart().length);
    return { keyIndex: match.index ?? 0, valueIndex, valueLength: value.length };
};

const isIgnorableValue = (value: string): boolean => value === '' || value === '***' || value.includes('{{') || IGNORED_VALUES.some((pattern) => pattern.test(value));
