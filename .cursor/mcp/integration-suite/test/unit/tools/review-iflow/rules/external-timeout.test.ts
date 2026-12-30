import { describe, expect, it } from 'vitest';

import { externalTimeoutRule } from '@/tools/review-iflow/rules/external-timeout.js';

const receiver = '<bpmn2:messageFlow id="out"><key>ComponentType</key><value>HTTP</value><value>https://services.odata.org/V4/Northwind/Northwind.svc</value>';

describe('external timeout rule', () => {
    it('flags HTTP calls without a timeout and accepts an explicit one', () => {
        expect(externalTimeoutRule.check([{ path: 'flow.iflw', content: `${receiver}</bpmn2:messageFlow>` }])[0].severity).toBe('bloqueante');
        const timed = `${receiver}<key>httpRequestTimeout</key><value>60000</value></bpmn2:messageFlow>`;
        expect(externalTimeoutRule.check([{ path: 'flow.iflw', content: timed }])).toEqual([]);
        const groovy = 'def connection = new URL("https://swapi.dev/api/people/1").openConnection()';
        expect(externalTimeoutRule.check([{ path: 'call.groovy', content: groovy }])).toHaveLength(1);
        expect(externalTimeoutRule.check([{ path: 'call.groovy', content: `${groovy}\nconnection.setConnectTimeout(1000)\nconnection.setReadTimeout(1000)` }])).toEqual([]);
    });
});
