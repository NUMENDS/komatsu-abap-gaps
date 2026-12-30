import { groovyFiles, location } from '@/tools/review-iflow/text.js';
import type { Finding, ReviewRule } from '@/tools/review-iflow/types.js';

const STRING_BODY = /getBody\s*\(\s*(?:java\.lang\.)?String(?:\.class)?\s*\)/;

export const bodyAsStringRule: ReviewRule = {
    id: 'body-as-string',
    check: (files) => groovyFiles(files).flatMap(check)
};

const check = (file: { path: string; content: string }): Finding[] => {
    const index = file.content.search(STRING_BODY);
    if (index < 0) {
        return [];
    }
    return [
        {
            severity: 'alerta',
            rule: 'body-as-string',
            location: location(file.path, file.content, index),
            message: 'Payload lido inteiro como String.',
            suggestion: 'Prefira getBody(InputStream) quando o corpo puder ser grande.'
        }
    ];
};
