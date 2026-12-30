import { describe, expect, it } from 'vitest';

import { bodyAsStringRule } from '@/tools/review-iflow/rules/body-as-string.js';

describe('body as string rule', () => {
    it('flags getBody(String) and accepts a stream', () => {
        expect(bodyAsStringRule.check([{ path: 'enrich.groovy', content: 'def body = message.getBody(String)' }])).toHaveLength(1);
        expect(bodyAsStringRule.check([{ path: 'enrich.groovy', content: 'message.getBody(java.lang.String.class)' }])[0].severity).toBe('alerta');
        expect(bodyAsStringRule.check([{ path: 'enrich.groovy', content: 'message.getBody(InputStream)' }])).toEqual([]);
    });
});
