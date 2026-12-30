import { groovyFiles, location } from '@/tools/review-iflow/text.js';
import type { BundleFile, Finding, ReviewRule } from '@/tools/review-iflow/types.js';

const TRIVIAL = /setHeader\s*\(|setProperty\s*\(|getHeader\s*\(|getProperty\s*\(|setBody\s*\(\s*['"]|replaceAll?\s*\(/;

export const trivialGroovyRule: ReviewRule = {
    id: 'trivial-groovy',
    check: (files) => groovyFiles(files).flatMap(check)
};

const isWrapper = (line: string): boolean => /^(import|package)\s/.test(line) || /processData\s*\(/.test(line) || /^return\s+message\b/.test(line) || /^[{}();]+$/.test(line);

const check = (file: BundleFile): Finding[] => {
    const lines = file.content
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .split('\n')
        .map((line) => line.replace(/\/\/.*$/, '').trim())
        .filter((line) => line && !isWrapper(line));
    if (lines.length === 0 || !lines.every((line) => TRIVIAL.test(line))) {
        return [];
    }
    return [
        {
            severity: 'sugestão',
            rule: 'trivial-groovy',
            location: location(file.path, file.content, 0),
            message: 'Groovy só define header, property ou um mapeamento trivial.',
            suggestion: 'Troque por Content Modifier ou Message Mapping.'
        }
    ];
};
