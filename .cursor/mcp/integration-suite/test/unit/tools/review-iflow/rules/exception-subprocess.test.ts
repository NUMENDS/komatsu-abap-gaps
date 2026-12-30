import { describe, expect, it } from 'vitest';

import { exceptionSubprocessRule } from '@/tools/review-iflow/rules/exception-subprocess.js';

describe('exception subprocess rule', () => {
    it('flags a missing subprocess and one that does not log', () => {
        const missing = exceptionSubprocessRule.check([{ path: 'flow.iflw', content: '<bpmn2:process/>' }]);
        expect(missing[0]).toMatchObject({ severity: 'bloqueante', rule: 'exception-subprocess' });
        expect(missing[0].message).toContain('Falta');
        const silent = exceptionSubprocessRule.check([{ path: 'flow.iflw', content: '<bpmn2:subProcess triggeredByEvent="true"></bpmn2:subProcess>' }]);
        expect(silent[0].message).toContain('não loga');
        const handled = exceptionSubprocessRule.check([
            { path: 'flow.iflw', content: 'triggeredByEvent="true"' },
            { path: 'error.groovy', content: 'log.error("failed")' }
        ]);
        expect(handled).toEqual([]);
    });
});
