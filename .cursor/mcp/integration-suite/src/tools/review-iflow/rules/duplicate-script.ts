import { createHash } from 'node:crypto';

import { groovyFiles } from '@/tools/review-iflow/text.js';
import type { BundleFile, Finding, ReviewRule } from '@/tools/review-iflow/types.js';

export const duplicateScriptRule: ReviewRule = {
    id: 'duplicate-script',
    check: (files) => duplicates(groovyFiles(files))
};

const duplicates = (files: BundleFile[]): Finding[] => {
    const groups = new Map<string, string[]>();
    for (const file of files) {
        const normalized = file.content.replace(/\s+/g, ' ').trim();
        if (!normalized) {
            continue;
        }
        const hash = createHash('sha256').update(normalized).digest('hex');
        groups.set(hash, [...(groups.get(hash) ?? []), file.path]);
    }
    return [...groups.values()].filter((paths) => paths.length > 1).map((paths) => finding(paths));
};

const finding = (paths: string[]): Finding => ({
    severity: 'alerta',
    rule: 'duplicate-script',
    location: paths.join(', '),
    message: 'Scripts duplicados dentro do bundle.',
    suggestion: 'Mantenha um único script e referencie o mesmo recurso.'
});
