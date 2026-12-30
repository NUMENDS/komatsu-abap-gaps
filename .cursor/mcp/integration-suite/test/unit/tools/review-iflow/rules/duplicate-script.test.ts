import { describe, expect, it } from 'vitest';

import { duplicateScriptRule } from '@/tools/review-iflow/rules/duplicate-script.js';

describe('duplicate script rule', () => {
    it('flags groovy files with the same text', () => {
        const script = 'def Message processData(Message message) { return message }';
        const duplicated = duplicateScriptRule.check([
            { path: 'script/enrich.groovy', content: script },
            { path: 'script/enrich-copy.groovy', content: `${script}\n` }
        ]);
        expect(duplicated[0]).toMatchObject({ severity: 'alerta', rule: 'duplicate-script' });
        expect(duplicated[0].location).toContain('enrich.groovy');
        expect(
            duplicateScriptRule.check([
                { path: 'a.groovy', content: script },
                { path: 'b.groovy', content: `${script} extra` }
            ])
        ).toEqual([]);
    });
});
