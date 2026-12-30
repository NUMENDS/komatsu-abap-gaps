import { describe, expect, it } from 'vitest';

import { trivialGroovyRule } from '@/tools/review-iflow/rules/trivial-groovy.js';

const headerOnly = `import com.sap.gateway.ip.core.customdev.util.Message
def Message processData(Message message) {
    message.setHeader('Enrich', 'swapi')
    message.setProperty('Source', 'northwind')
    return message
}`;

describe('trivial groovy rule', () => {
    it('suggests replacing a script that only sets headers or properties', () => {
        expect(trivialGroovyRule.check([{ path: 'set-header.groovy', content: headerOnly }])[0].severity).toBe('sugestão');
        const callingOut = `${headerOnly}\nnew URL("https://swapi.dev/api/people/1")`;
        expect(trivialGroovyRule.check([{ path: 'set-header.groovy', content: callingOut }])).toEqual([]);
    });
});
