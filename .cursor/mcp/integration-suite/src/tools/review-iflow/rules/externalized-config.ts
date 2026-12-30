import { location } from '@/tools/review-iflow/text.js';
import type { BundleFile, Finding, ReviewRule } from '@/tools/review-iflow/types.js';
import { findXmlSecrets } from '@/tools/xml-secret.js';

const CREDENTIAL = /(?:password|passwd|secret|token|credential|api[-_]?key)\s*[:=]\s*(['"])[^'"\n]*\1/gi;
const URL = /https?:\/\/[^\s<'"]+/gi;
const IGNORED_URL = /omg\.org|w3\.org|sap\.com|com\.sap|ifl\.model|xmlschema|xmlns/i;
const NAMESPACE_ATTRIBUTE = /(?:^|\s)(?:xmlns(?::[\w.-]+)?|targetNamespace)\s*=\s*(['"])[^'"]*\1/gi;

export const externalizedConfigRule: ReviewRule = {
    id: 'externalized-config',
    check: (files) => files.flatMap(checkFile)
};

const checkFile = (file: BundleFile): Finding[] => {
    if (!file.path.endsWith('.groovy') && !file.path.endsWith('.gsh') && !file.path.endsWith('.iflw')) {
        return [];
    }
    return [...credentialFindings(file), ...urlFindings(file)];
};

const credentialFindings = (file: BundleFile): Finding[] => {
    const findings: Finding[] = [];
    for (const match of file.content.matchAll(CREDENTIAL)) {
        findings.push(masked(file, match.index ?? 0, 'Credencial, token ou senha literal.'));
    }
    for (const secret of findXmlSecrets(file.content)) {
        findings.push(masked(file, secret.keyIndex, 'Credencial, token ou senha literal no iFlow.'));
    }
    return findings;
};

const urlFindings = (file: BundleFile): Finding[] => {
    const hidden = [...secretSpans(file.content), ...namespaceSpans(file.content)];
    const findings: Finding[] = [];
    for (const match of file.content.matchAll(URL)) {
        const index = match.index ?? 0;
        const url = match[0];
        if (IGNORED_URL.test(url) || isExternalized(url) || isHidden(hidden, index)) {
            continue;
        }
        findings.push({
            severity: 'alerta',
            rule: 'externalized-config',
            location: location(file.path, file.content, index),
            message: `URL ou host fixo: ${url}`,
            suggestion: 'Externalize com {{parametro}} em vez de gravar o endereço no script ou no iFlow.'
        });
    }
    return findings;
};

const isHidden = (spans: Array<[number, number]>, index: number): boolean => spans.some(([start, end]) => index >= start && index < end);

const secretSpans = (content: string): Array<[number, number]> => {
    const spans: Array<[number, number]> = [];
    for (const match of content.matchAll(CREDENTIAL)) {
        spans.push([match.index ?? 0, (match.index ?? 0) + match[0].length]);
    }
    for (const secret of findXmlSecrets(content)) {
        spans.push([secret.keyIndex, secret.valueIndex + secret.valueLength]);
    }
    return spans;
};

const namespaceSpans = (content: string): Array<[number, number]> => {
    const spans: Array<[number, number]> = [];
    for (const match of content.matchAll(NAMESPACE_ATTRIBUTE)) {
        spans.push([match.index ?? 0, (match.index ?? 0) + match[0].length]);
    }
    return spans;
};

const masked = (file: BundleFile, index: number, message: string): Finding => ({
    severity: 'bloqueante',
    rule: 'externalized-config',
    location: location(file.path, file.content, index),
    message: `${message} Valor mascarado: ***.`,
    suggestion: 'Use um secure parameter externalizado. O valor literal não é exibido.'
});

const isExternalized = (value: string): boolean => value.includes('{{') || value.trim() === '' || value.trim() === '***';
