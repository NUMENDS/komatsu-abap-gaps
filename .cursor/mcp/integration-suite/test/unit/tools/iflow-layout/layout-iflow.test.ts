import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

import { type Box, contains, distanceToPolyline, intersects } from '@/tools/iflow-layout/geometry.js';
import { inspectLayout, layoutIflow } from '@/tools/iflow-layout/layout-iflow.js';

const demoPath = join(dirname(fileURLToPath(import.meta.url)), '../../../../demo/northwind-swapi/bundle/src/main/resources/scenarioflows/integrationflow/northwind-swapi.iflw');

const outside = (xml: string): string => xml.replace(/<bpmndi:BPMNDiagram\b[\s\S]*<\/bpmndi:BPMNDiagram>/, '');

const openings = (xml: string, tag: string): string[] => [...xml.matchAll(new RegExp(`<${tag}\\b[^>]*>`, 'g'))].map((match) => match[0]);

const shapes = (xml: string): Array<{ element: string; id: string; bounds: Box }> =>
    [...xml.matchAll(/<bpmndi:BPMNShape\b([^>]*)>([\s\S]*?)<\/bpmndi:BPMNShape>/g)].map((match) => ({
        element: /bpmnElement="([^"]*)"/.exec(match[1])?.[1] ?? '',
        id: /\bid="([^"]*)"/.exec(match[1])?.[1] ?? '',
        bounds: bounds(match[2])
    }));

const bounds = (inner: string): Box => {
    const raw = /<dc:Bounds\b([^>]*)\/>/.exec(inner)?.[1] ?? '';
    const num = (name: string): number => Number(new RegExp(`\\b${name}="([^"]*)"`).exec(raw)?.[1]);
    return { x: num('x'), y: num('y'), width: num('width'), height: num('height') };
};

const waypoints = (xml: string, element: string): Array<{ x: number; y: number }> => {
    const edge = [...xml.matchAll(/<bpmndi:BPMNEdge\b([^>]*)>([\s\S]*?)<\/bpmndi:BPMNEdge>/g)].find((match) => match[1].includes(`bpmnElement="${element}"`));
    return [...(edge?.[2] ?? '').matchAll(/<di:waypoint\b([^>]*)\/>/g)].map((point) => ({
        x: Number(/\bx="([^"]*)"/.exec(point[1])?.[1]),
        y: Number(/\by="([^"]*)"/.exec(point[1])?.[1])
    }));
};

const labels = (xml: string): Array<{ box: Box; points: Array<{ x: number; y: number }> }> =>
    [...xml.matchAll(/<bpmndi:BPMNEdge\b[^>]*>([\s\S]*?)<\/bpmndi:BPMNEdge>/g)].flatMap((match) => {
        const label = /<bpmndi:BPMNLabel\b[\s\S]*?<dc:Bounds\b([^>]*)\/>/.exec(match[1]);
        if (!label) {
            return [];
        }
        const points = [...match[1].matchAll(/<di:waypoint\b([^>]*)\/>/g)].map((point) => ({
            x: Number(/\bx="([^"]*)"/.exec(point[1])?.[1]),
            y: Number(/\by="([^"]*)"/.exec(point[1])?.[1])
        }));
        return [{ box: bounds(label[0]), points }];
    });

describe('layoutIflow', () => {
    it('keeps the demo flow identical outside the diagram and stops overlaps', async () => {
        const xml = await readFile(demoPath, 'utf8');
        const laid = layoutIflow(xml);
        expect(laid.applied).toBe(true);
        expect(outside(laid.xml)).toBe(outside(xml));
        expect(openings(laid.xml, 'bpmndi:BPMNShape')).toEqual(openings(xml, 'bpmndi:BPMNShape'));
        expect(openings(laid.xml, 'bpmndi:BPMNEdge')).toEqual(openings(xml, 'bpmndi:BPMNEdge'));
        expect(openings(laid.xml, 'bpmndi:BPMNDiagram')).toEqual(openings(xml, 'bpmndi:BPMNDiagram'));
        expect(shapes(laid.xml)).toHaveLength(shapes(xml).length);
        const boxes = shapes(laid.xml);
        const process = boxes.find((shape) => shape.element === 'Participant_Process_1');
        expect(process).toBeDefined();
        for (const shape of boxes.filter((item) => item.element !== 'Participant_1' && item.element !== 'Participant_2' && item.element !== 'Participant_Process_1')) {
            expect(contains(process!.bounds, shape.bounds)).toBe(true);
        }
        for (let left = 0; left < boxes.length; left += 1) {
            for (let right = left + 1; right < boxes.length; right += 1) {
                const one = boxes[left].bounds;
                const other = boxes[right].bounds;
                if (contains(one, other) || contains(other, one)) {
                    continue;
                }
                expect(intersects(one, other)).toBe(false);
            }
        }
        expect(inspectLayout(laid.xml).filter((issue) => issue.message.startsWith('A seta') || issue.message.startsWith('Caixa'))).toEqual([]);
    });

    it('keeps every label within 40px of its arrow', () => {
        const xml = flow({
            steps: [
                { id: 'StartEvent_1', kind: 'startEvent' },
                { id: 'Task_1', kind: 'serviceTask' },
                { id: 'EndEvent_1', kind: 'endEvent' }
            ],
            flows: [
                { id: 'SequenceFlow_1', source: 'StartEvent_1', target: 'Task_1', label: true },
                { id: 'SequenceFlow_2', source: 'Task_1', target: 'EndEvent_1' }
            ],
            messages: [{ id: 'MessageFlow_1', source: 'Sender', target: 'StartEvent_1', label: true }]
        });
        const laid = layoutIflow(xml);
        expect(laid.applied).toBe(true);
        for (const label of labels(laid.xml)) {
            expect(distanceToPolyline(label.box, label.points)).toBeLessThanOrEqual(40);
        }
    });

    it('puts a request-reply receiver below the step and an end receiver to the right', () => {
        const xml = flow({
            receivers: ['ReplyTarget', 'EndTarget'],
            steps: [
                { id: 'StartEvent_1', kind: 'startEvent' },
                { id: 'ServiceTask_1', kind: 'serviceTask' },
                { id: 'EndEvent_1', kind: 'endEvent' }
            ],
            flows: [
                { id: 'SequenceFlow_1', source: 'StartEvent_1', target: 'ServiceTask_1' },
                { id: 'SequenceFlow_2', source: 'ServiceTask_1', target: 'EndEvent_1' }
            ],
            messages: [
                { id: 'MessageFlow_1', source: 'Sender', target: 'StartEvent_1' },
                { id: 'MessageFlow_2', source: 'ServiceTask_1', target: 'ReplyTarget' },
                { id: 'MessageFlow_3', source: 'EndEvent_1', target: 'EndTarget' }
            ]
        });
        const laid = layoutIflow(xml);
        expect(laid.applied).toBe(true);
        const boxes = Object.fromEntries(shapes(laid.xml).map((shape) => [shape.element, shape.bounds]));
        const process = boxes.Participant_Process;
        expect(boxes.ReplyTarget.y).toBeGreaterThan(process.y + process.height);
        expect(Math.abs(boxes.ReplyTarget.x + boxes.ReplyTarget.width / 2 - (boxes.ServiceTask_1.x + boxes.ServiceTask_1.width / 2))).toBeLessThan(1);
        expect(boxes.EndTarget.x).toBeGreaterThan(process.x + process.width);
    });

    it('keeps the exception subprocess inside the process and stacks a local process below', () => {
        const xml = flow({
            steps: [
                { id: 'StartEvent_1', kind: 'startEvent' },
                { id: 'EndEvent_1', kind: 'endEvent' }
            ],
            flows: [{ id: 'SequenceFlow_1', source: 'StartEvent_1', target: 'EndEvent_1' }],
            messages: [{ id: 'MessageFlow_1', source: 'Sender', target: 'StartEvent_1' }],
            exception: [
                { id: 'ErrorStart_1', kind: 'startEvent' },
                { id: 'ErrorEnd_1', kind: 'endEvent' }
            ],
            local: [
                { id: 'LocalStart_1', kind: 'startEvent' },
                { id: 'LocalEnd_1', kind: 'endEvent' }
            ]
        });
        const laid = layoutIflow(xml);
        expect(laid.applied).toBe(true);
        const boxes = Object.fromEntries(shapes(laid.xml).map((shape) => [shape.element, shape.bounds]));
        expect(contains(boxes.Participant_Process, boxes.SubProcess_1)).toBe(true);
        expect(contains(boxes.SubProcess_1, boxes.ErrorStart_1)).toBe(true);
        expect(boxes.Participant_Local.y).toBeGreaterThan(boxes.Participant_Process.y + boxes.Participant_Process.height);
        expect(contains(boxes.Participant_Local, boxes.LocalStart_1)).toBe(true);
        const arrow = waypoints(laid.xml, 'MessageFlow_1');
        expect(arrow).toHaveLength(2);
        expect(arrow[0].y).toBe(arrow[1].y);
        for (const id of ['ErrorStart_1', 'ErrorEnd_1']) {
            expect(boxes[id].y - boxes.SubProcess_1.y).toBeGreaterThanOrEqual(30);
        }
        for (const id of ['LocalStart_1', 'LocalEnd_1']) {
            expect(boxes[id].y - boxes.Participant_Local.y).toBeGreaterThanOrEqual(30);
        }
    });

    it('stacks gateway branches and returns the original xml when the flow cycles', () => {
        const branched = flow({
            steps: [
                { id: 'StartEvent_1', kind: 'startEvent' },
                { id: 'Gateway_1', kind: 'exclusiveGateway', defaultFlow: 'SequenceFlow_2' },
                { id: 'Task_1', kind: 'task' },
                { id: 'Task_2', kind: 'task' },
                { id: 'EndEvent_1', kind: 'endEvent' }
            ],
            flows: [
                { id: 'SequenceFlow_1', source: 'StartEvent_1', target: 'Gateway_1' },
                { id: 'SequenceFlow_2', source: 'Gateway_1', target: 'Task_1' },
                { id: 'SequenceFlow_3', source: 'Gateway_1', target: 'Task_2' },
                { id: 'SequenceFlow_4', source: 'Task_1', target: 'EndEvent_1' },
                { id: 'SequenceFlow_5', source: 'Task_2', target: 'EndEvent_1' }
            ],
            messages: [{ id: 'MessageFlow_1', source: 'Sender', target: 'StartEvent_1' }]
        });
        const laid = layoutIflow(branched);
        expect(laid.applied).toBe(true);
        const boxes = Object.fromEntries(shapes(laid.xml).map((shape) => [shape.element, shape.bounds]));
        expect(boxes.Task_2.y).toBeGreaterThan(boxes.Task_1.y);
        expect(inspectLayout(laid.xml)).toEqual([]);

        const cyclic = flow({
            steps: [
                { id: 'StartEvent_1', kind: 'startEvent' },
                { id: 'Task_1', kind: 'task' }
            ],
            flows: [
                { id: 'SequenceFlow_1', source: 'StartEvent_1', target: 'Task_1' },
                { id: 'SequenceFlow_2', source: 'Task_1', target: 'StartEvent_1' }
            ],
            messages: []
        });
        const refused = layoutIflow(cyclic);
        expect(refused.applied).toBe(false);
        expect(refused.xml).toBe(cyclic);
        expect(refused.reason).toMatch(/Cycle/);
    });
});

interface MiniStep {
    id: string;
    kind: string;
    defaultFlow?: string;
}

interface MiniLink {
    id: string;
    source: string;
    target: string;
    label?: boolean;
}

const flow = (options: { steps: MiniStep[]; flows: MiniLink[]; messages: MiniLink[]; receivers?: string[]; exception?: MiniStep[]; local?: MiniStep[] }): string => {
    const receivers = options.receivers ?? [];
    const ids = [
        'Sender',
        ...receivers,
        'Participant_Process',
        ...options.steps.map((step) => step.id),
        ...(options.exception ? ['SubProcess_1', ...options.exception.map((step) => step.id)] : []),
        ...(options.local ? ['Participant_Local', ...options.local.map((step) => step.id)] : [])
    ];
    const links = [...options.flows, ...options.messages];
    if (options.exception) {
        links.push({ id: 'SequenceFlow_ex', source: options.exception[0].id, target: options.exception[1].id });
    }
    if (options.local) {
        links.push({ id: 'SequenceFlow_local', source: options.local[0].id, target: options.local[1].id });
    }
    const exception = options.exception
        ? `<bpmn2:subProcess id="SubProcess_1" name="Exception Subprocess"><bpmn2:extensionElements><ifl:property><key>activityType</key><value>ErrorEventSubProcessTemplate</value></ifl:property></bpmn2:extensionElements>${options.exception.map((step) => `<bpmn2:${step.kind} id="${step.id}"/>`).join('')}<bpmn2:sequenceFlow id="SequenceFlow_ex" sourceRef="${options.exception[0].id}" targetRef="${options.exception[1].id}"/></bpmn2:subProcess>`
        : '';
    const local = options.local
        ? `<bpmn2:process id="Process_Local"><bpmn2:extensionElements><ifl:property><key>cmdVariantUri</key><value>ctype::FlowElementVariant/cname::LocalIntegrationProcess/version::1.1.3</value></ifl:property></bpmn2:extensionElements>${options.local.map((step) => `<bpmn2:${step.kind} id="${step.id}"/>`).join('')}<bpmn2:sequenceFlow id="SequenceFlow_local" sourceRef="${options.local[0].id}" targetRef="${options.local[1].id}"/></bpmn2:process>`
        : '';
    return `<?xml version="1.0" encoding="UTF-8"?><bpmn2:definitions>
<bpmn2:collaboration id="Collaboration_1">
<bpmn2:participant id="Sender" ifl:type="EndpointSender" name="Sender"/>
${receivers.map((id) => `<bpmn2:participant id="${id}" ifl:type="EndpointRecevier" name="${id}"/>`).join('')}
<bpmn2:participant id="Participant_Process" ifl:type="IntegrationProcess" name="Integration Process" processRef="Process_1"/>
${options.local ? '<bpmn2:participant id="Participant_Local" ifl:type="LocalIntegrationProcess" name="Local" processRef="Process_Local"/>' : ''}
${options.messages.map((link) => `<bpmn2:messageFlow id="${link.id}" sourceRef="${link.source}" targetRef="${link.target}"/>`).join('')}
</bpmn2:collaboration>
<bpmn2:process id="Process_1"><bpmn2:extensionElements><ifl:property><key>cmdVariantUri</key><value>ctype::FlowElementVariant/cname::IntegrationProcess/version::1.2.1</value></ifl:property></bpmn2:extensionElements>${options.steps.map((step) => `<bpmn2:${step.kind} id="${step.id}"${step.defaultFlow ? ` default="${step.defaultFlow}"` : ''}/>`).join('')}${exception}${options.flows.map((link) => `<bpmn2:sequenceFlow id="${link.id}" sourceRef="${link.source}" targetRef="${link.target}"/>`).join('')}</bpmn2:process>
${local}
<bpmndi:BPMNDiagram id="BPMNDiagram_1"><bpmndi:BPMNPlane bpmnElement="Collaboration_1" id="BPMNPlane_1">${ids.map((id) => `<bpmndi:BPMNShape bpmnElement="${id}" id="BPMNShape_${id}"><dc:Bounds height="10.0" width="10.0" x="0.0" y="0.0"/></bpmndi:BPMNShape>`).join('')}${links.map((link) => `<bpmndi:BPMNEdge bpmnElement="${link.id}" id="BPMNEdge_${link.id}" sourceElement="BPMNShape_${link.source}" targetElement="BPMNShape_${link.target}"><di:waypoint x="0.0" xsi:type="dc:Point" y="0.0"/><di:waypoint x="1.0" xsi:type="dc:Point" y="0.0"/>${link.label ? '<bpmndi:BPMNLabel><dc:Bounds height="14.0" width="30.0" x="0.0" y="0.0"/></bpmndi:BPMNLabel>' : ''}</bpmndi:BPMNEdge>`).join('')}</bpmndi:BPMNPlane></bpmndi:BPMNDiagram>
</bpmn2:definitions>`;
};
