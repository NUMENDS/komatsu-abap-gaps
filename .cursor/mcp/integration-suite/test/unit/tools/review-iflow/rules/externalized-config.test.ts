import { describe, expect, it } from 'vitest';

import { externalizedConfigRule } from '@/tools/review-iflow/rules/externalized-config.js';

const SECRET = 's3cret-value-do-not-leak';

const headers = (namespace: string): string =>
    `<?xml version="1.0" encoding="UTF-8"?><bpmn2:definitions xmlns:bpmn2="http://www.omg.org/spec/BPMN/20100524/MODEL" xmlns:bpmndi="http://www.omg.org/spec/BPMN/20100524/DI" xmlns:dc="http://www.omg.org/spec/DD/20100524/DC" xmlns:di="http://www.omg.org/spec/DD/20100524/DI" xmlns:ifl="http:///com.sap.ifl.model/Ifl.xsd" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" id="Definitions_1" name="Definitions 1" targetNamespace="${namespace}">`;

describe('externalized config rule', () => {
    it('reports urls and masks credential literals', () => {
        const findings = externalizedConfigRule.check([
            { path: 'enrich.groovy', content: `def password = "${SECRET}"\ndef url = "https://services.odata.org/V4/Northwind/Northwind.svc"\n` },
            { path: 'flow.iflw', content: `<key>Password</key><value>${SECRET}</value><value>https://swapi.dev/api/people/1</value>` }
        ]);
        const text = JSON.stringify(findings);
        expect(text).not.toContain(SECRET);
        expect(text).toContain('***');
        expect(text).toContain('https://services.odata.org/V4/Northwind/Northwind.svc');
        expect(text).toContain('https://swapi.dev/api/people/1');
        const hiddenUrl = `password = "https://user:${SECRET}@evil.example/path"`;
        expect(JSON.stringify(externalizedConfigRule.check([{ path: 'enrich.groovy', content: hiddenUrl }]))).not.toContain(SECRET);
        const externalized = externalizedConfigRule.check([{ path: 'flow.iflw', content: '<key>Password</key><value>{{Password}}</value>' }]);
        expect(externalized.filter((finding) => finding.message.includes('Credencial'))).toEqual([]);
    });

    it('ignores the tenant export header: targetNamespace and accessControlAllowCredentials', () => {
        const content = `${headers('http://com.sap.it.ifl.tooling/default/flow')}
        <bpmn2:extensionElements>
            <ifl:property>
                <key>accessControlAllowCredentials</key>
                <value>false</value>
            </ifl:property>
        </bpmn2:extensionElements>`;
        expect(externalizedConfigRule.check([{ path: 'flow.iflw', content }])).toEqual([]);
    });

    it('still reports a real literal in the exported fragment', () => {
        const content = `${headers('http://com.sap.it.ifl.tooling/default/flow')}
            <ifl:property>
                <key>accessControlAllowCredentials</key>
                <value>false</value>
            </ifl:property>
            <ifl:property>
                <key>httpAddressWithoutQuery</key>
                <value>https://services.odata.org/V4/Northwind/Northwind.svc/Customers('ALFKI')</value>
            </ifl:property>
            <ifl:property>
                <key>servicePassword</key>
                <value>${SECRET}</value>
            </ifl:property>`;
        const findings = externalizedConfigRule.check([{ path: 'flow.iflw', content }]);
        const text = JSON.stringify(findings);
        expect(text).not.toContain(SECRET);
        expect(findings).toHaveLength(2);
        expect(findings.map((finding) => finding.message)).toEqual([
            expect.stringContaining('Credencial, token ou senha literal no iFlow.'),
            expect.stringContaining('https://services.odata.org/V4/Northwind/Northwind.svc/Customers(')
        ]);
    });

    it('ignores boolean, numeric and empty values for secret-looking keys', () => {
        const content = `<key>token</key><value>true</value><key>apiKey</key><value>42</value><key>Secret</key><value/></bpmn2:definitions>`;
        expect(externalizedConfigRule.check([{ path: 'flow.iflw', content }])).toEqual([]);
    });

    it('does not cross into the next property when the value is separated', () => {
        const content = `<key>Password</key><value>${SECRET}</value><key>accessControlAllowOrigins</key><value>*</value>`;
        const findings = externalizedConfigRule.check([{ path: 'flow.iflw', content }]);
        expect(findings).toHaveLength(1);
        expect(findings[0].message).toContain('Credencial, token ou senha literal no iFlow.');
        expect(findings[0].location).toBe('flow.iflw:1');
    });

    it('ignores xmlns values but keeps fixed urls in element text', () => {
        const content = `<root xmlns:custom="http://example.com/ns"><url>https://swapi.dev/api/people/1</url></root>`;
        const findings = externalizedConfigRule.check([{ path: 'flow.iflw', content }]);
        expect(findings).toHaveLength(1);
        expect(findings[0].message).toContain('https://swapi.dev/api/people/1');
    });
});
