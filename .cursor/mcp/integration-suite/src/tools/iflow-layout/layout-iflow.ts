import { type Box, type Point, bottom, centerX, centerY, contains, intersects, right, sameBox, segmentHitsBox } from '@/tools/iflow-layout/geometry.js';
import { type XmlNode, child, children, localName, parseXml, propertyValue } from '@/tools/iflow-layout/xml.js';

const MARGIN = 50;
const GAP_X = 60;
const ROW_GAP = 50;
const STEP_W = 100;
const STEP_H = 60;
const EVENT = 36;
const GATEWAY = 40;
const POOL_W = 100;
const POOL_H = 140;
const TITLE_BAND = 30;
const PROCESS_X = 220;
const PROCESS_Y = 80;

const STEP_KINDS = new Set([
    'startEvent',
    'endEvent',
    'callActivity',
    'serviceTask',
    'task',
    'scriptTask',
    'sendTask',
    'receiveTask',
    'businessRuleTask',
    'manualTask',
    'userTask',
    'intermediateCatchEvent',
    'intermediateThrowEvent',
    'exclusiveGateway',
    'parallelGateway',
    'inclusiveGateway'
]);

const IGNORED = new Set(['extensionElements', 'sequenceFlow', 'association', 'incoming', 'outgoing', 'documentation', 'property']);

export interface LayoutResult {
    xml: string;
    applied: boolean;
    reason?: string;
    shapesMoved: number;
    edgesMoved: number;
}

interface FlowNode {
    id: string;
    kind: string;
    defaultFlow?: string;
}

interface FlowLink {
    id: string;
    source: string;
    target: string;
}

interface Scope {
    id: string;
    nodes: Map<string, FlowNode>;
    links: FlowLink[];
    exceptions: Array<{ id: string; scope: Scope }>;
}

interface Participant {
    id: string;
    type: string;
    processRef?: string;
}

interface Branch {
    gatewayId: string;
    nodes: string[];
    joinId?: string;
}

interface Structure {
    main: string[];
    branches: Branch[];
}

interface DiagramShape {
    id: string;
    element: string;
    bounds: Box;
}

interface DiagramEdge {
    id: string;
    element: string;
    source?: string;
    target?: string;
    points: Point[];
    label?: Box;
}

export function layoutIflow(xml: string): LayoutResult {
    try {
        return layoutIflowInner(xml);
    } catch (error) {
        if (error instanceof LayoutSkip) {
            return { xml, applied: false, reason: error.message, shapesMoved: 0, edgesMoved: 0 };
        }
        throw error;
    }
}

const layoutIflowInner = (xml: string): LayoutResult => {
    const refused = (reason: string): LayoutResult => ({ xml, applied: false, reason, shapesMoved: 0, edgesMoved: 0 });
    const diagram = diagramSlice(xml);
    if (!diagram) {
        return refused('The iFlow has no bpmndi:BPMNDiagram section.');
    }
    const root = parseXml(xml);
    const participants = readParticipants(root);
    const processes = readProcesses(root);
    const mains = processes.filter((item) => !item.local);
    if (mains.length !== 1) {
        return refused('The iFlow needs exactly one integration process.');
    }
    const placed = new Map<string, Box>();
    const main = placeProcess(mains[0].scope, PROCESS_X, PROCESS_Y);
    if (typeof main === 'string') {
        return refused(main);
    }
    const mainParticipant = participants.find((item) => item.processRef === mains[0].scope.id);
    if (!mainParticipant) {
        return refused('The integration process has no participant.');
    }
    copyBoxes(placed, withoutProcess(main.boxes, mains[0].scope.id));
    placed.set(mainParticipant.id, main.box);
    const sender = participants.find((item) => item.type === 'EndpointSender');
    if (sender) {
        const flow = messageFlows(root).find((item) => item.source === sender.id || item.target === sender.id);
        const startId = flow ? (flow.source === sender.id ? flow.target : flow.source) : undefined;
        const start = startId ? placed.get(startId) : undefined;
        const anchor = start ? centerY(start) : centerY(main.box);
        placed.set(sender.id, { x: main.box.x - GAP_X - POOL_W, y: anchor - POOL_H / 2, width: POOL_W, height: POOL_H });
    }
    const receiverReason = placeReceivers(participants, root, placed);
    if (receiverReason) {
        return refused(receiverReason);
    }
    let cursor = Math.max(...[...placed.values()].map((box) => bottom(box))) + ROW_GAP * 2;
    for (const process of processes.filter((item) => item.local)) {
        const local = placeProcess(process.scope, PROCESS_X, cursor);
        if (typeof local === 'string') {
            return refused(local);
        }
        const localParticipant = participants.find((item) => item.processRef === process.scope.id);
        if (!localParticipant) {
            return refused(`Local process ${process.scope.id} has no participant.`);
        }
        copyBoxes(placed, withoutProcess(local.boxes, process.scope.id));
        const localSteps = [...local.boxes.entries()].filter(([id]) => id !== process.scope.id).map(([, box]) => box);
        placed.set(localParticipant.id, applyTitleBand(local.box, localSteps));
        cursor = bottom(local.box) + ROW_GAP * 2;
    }
    const unknownParticipant = participants.find((item) => !placed.has(item.id));
    if (unknownParticipant) {
        return refused(`Unsupported participant ${unknownParticipant.id} (${unknownParticipant.type}).`);
    }
    shiftIntoView(placed);
    const links = allLinks(root);
    const shapes = readShapes(diagram);
    const edges = readEdges(diagram);
    const missingShape = [...placed.keys()].find((id) => !shapes.some((shape) => shape.element === id));
    if (missingShape) {
        return refused(`Missing BPMNShape for ${missingShape}.`);
    }
    const extraShape = shapes.find((shape) => !placed.has(shape.element));
    if (extraShape) {
        return refused(`Unsupported shape ${extraShape.element}.`);
    }
    const routes = new Map<string, Point[]>();
    for (const edge of edges) {
        const link = links.get(edge.element);
        if (!link) {
            return refused(`Unsupported edge ${edge.element}.`);
        }
        const source = placed.get(link.source);
        const target = placed.get(link.target);
        if (!source || !target) {
            return refused(`Edge ${edge.element} connects an unknown step.`);
        }
        const obstacles = stepBoxes(placed, source, target);
        routes.set(edge.element, routeClear(source, target, obstacles));
    }
    const next = rewriteDiagram(diagram, shapes, edges, placed, routes);
    const moved = countMoved(shapes, edges, placed, routes);
    return { xml: xml.replace(diagram, next), applied: true, shapesMoved: moved.shapes, edgesMoved: moved.edges };
};

const placeProcess = (scope: Scope, originX: number, originY: number): { box: Box; boxes: Map<string, Box> } | string => {
    const structure = structureOf(scope);
    if (typeof structure === 'string') {
        return structure;
    }
    const boxes = placeStructure(scope, structure);
    for (const exception of scope.exceptions) {
        const inner = structureOf(exception.scope);
        if (typeof inner === 'string') {
            return inner;
        }
        const content = placeStructure(exception.scope, inner);
        const top = Math.max(...[...boxes.values()].map((box) => bottom(box)), MARGIN) + ROW_GAP;
        const shiftX = MARGIN + 20 - Math.min(...[...content.values()].map((box) => box.x));
        const shiftY = top + 20 - Math.min(...[...content.values()].map((box) => box.y));
        for (const [id, box] of content) {
            boxes.set(id, { x: box.x + shiftX, y: box.y + shiftY, width: box.width, height: box.height });
        }
        const steps = [...content.keys()].map((id) => boxes.get(id)!);
        boxes.set(exception.id, applyTitleBand(wrap(steps, 20), steps));
    }
    const inner = wrap([...boxes.values()], 0);
    const box = { x: originX, y: originY, width: right(inner) + MARGIN, height: bottom(inner) + MARGIN };
    const moved = new Map<string, Box>();
    moved.set(scope.id, box);
    for (const [id, item] of boxes) {
        moved.set(id, { x: item.x + originX, y: item.y + originY, width: item.width, height: item.height });
    }
    return { box, boxes: moved };
};

const placeStructure = (scope: Scope, structure: Structure): Map<string, Box> => {
    const boxes = new Map<string, Box>();
    let x = MARGIN;
    const rowY = MARGIN + STEP_H / 2;
    for (const id of structure.main) {
        const size = sizeOf(scope.nodes.get(id)?.kind ?? 'task');
        boxes.set(id, { x, y: rowY - size.height / 2, width: size.width, height: size.height });
        x += size.width + GAP_X;
    }
    let row = 1;
    for (const branch of structure.branches) {
        const gateway = boxes.get(branch.gatewayId);
        if (!gateway || branch.nodes.length === 0) {
            row += 1;
            continue;
        }
        const center = rowY + row * (STEP_H + ROW_GAP);
        let branchX = centerX(gateway) - sizeOf(scope.nodes.get(branch.nodes[0])?.kind ?? 'task').width / 2;
        for (const id of branch.nodes) {
            const size = sizeOf(scope.nodes.get(id)?.kind ?? 'task');
            boxes.set(id, { x: branchX, y: center - size.height / 2, width: size.width, height: size.height });
            branchX += size.width + GAP_X;
        }
        row += 1;
    }
    return boxes;
};

const structureOf = (scope: Scope): Structure | string => {
    const starts = [...scope.nodes.values()].filter((node) => node.kind === 'startEvent');
    if (starts.length !== 1) {
        return `Process ${scope.id} needs exactly one start event.`;
    }
    const main: string[] = [];
    const branches: Branch[] = [];
    const seen = new Set<string>();
    let current: string | undefined = starts[0].id;
    while (current) {
        if (seen.has(current)) {
            return `Cycle at ${current}.`;
        }
        seen.add(current);
        main.push(current);
        const outs = outgoing(scope, current);
        if (outs.length === 0) {
            break;
        }
        if (outs.length === 1) {
            current = outs[0].target;
            continue;
        }
        const node = scope.nodes.get(current);
        if (!node?.kind.endsWith('Gateway')) {
            return `Step ${current} has more than one outgoing flow.`;
        }
        const arms = outs.map((link) => traceArm(scope, link.target, seen));
        const failure = arms.find((arm): arm is string => typeof arm === 'string');
        if (failure) {
            return failure;
        }
        const traced = arms as Array<{ nodes: string[]; join?: string }>;
        const preferred = outs.findIndex((link) => link.id === node.defaultFlow);
        const mainIndex = preferred >= 0 ? preferred : 0;
        for (let index = 0; index < traced.length; index += 1) {
            const cycle = traced[index].nodes.find((id) => seen.has(id));
            if (cycle) {
                return `Cycle at ${cycle}.`;
            }
            traced[index].nodes.forEach((id) => seen.add(id));
            if (index === mainIndex) {
                main.push(...traced[index].nodes);
            } else {
                branches.push({ gatewayId: current, nodes: traced[index].nodes, joinId: traced[index].join });
            }
        }
        current = traced[mainIndex].join;
    }
    const orphan = [...scope.nodes.keys()].find((id) => !seen.has(id));
    if (orphan) {
        return `Step ${orphan} is not reachable from the start.`;
    }
    return { main, branches };
};

const traceArm = (scope: Scope, start: string, seen: Set<string>): { nodes: string[]; join?: string } | string => {
    const nodes: string[] = [];
    const local = new Set<string>();
    let current: string | undefined = start;
    while (current) {
        if (local.has(current) || seen.has(current)) {
            return `Cycle at ${current}.`;
        }
        if (incoming(scope, current) > 1) {
            return { nodes, join: current };
        }
        local.add(current);
        nodes.push(current);
        const outs = outgoing(scope, current);
        if (outs.length === 0) {
            return { nodes };
        }
        if (outs.length > 1) {
            return `Nested gateway at ${current} is not supported.`;
        }
        current = outs[0].target;
    }
    return { nodes };
};

const placeReceivers = (participants: Participant[], root: XmlNode, placed: Map<string, Box>): string | undefined => {
    const receivers = participants.filter((item) => item.type === 'EndpointRecevier' || item.type === 'EndpointReceiver');
    const flows = messageFlows(root);
    let below = 0;
    for (const receiver of receivers) {
        const flow = flows.find((item) => item.source === receiver.id || item.target === receiver.id);
        if (!flow) {
            return `Receiver ${receiver.id} is not connected.`;
        }
        const stepId = flow.source === receiver.id ? flow.target : flow.source;
        const step = placed.get(stepId);
        if (!step) {
            return `Receiver ${receiver.id} connects to an unknown step.`;
        }
        const owner = processBoxOf(participants, placed, step);
        if (!owner) {
            return `Receiver ${receiver.id} connects to a step outside a process.`;
        }
        if (/endevent/i.test(stepId)) {
            placed.set(receiver.id, { x: right(owner) + GAP_X, y: centerY(step) - POOL_H / 2, width: POOL_W, height: POOL_H });
        } else {
            placed.set(receiver.id, {
                x: centerX(step) - POOL_W / 2,
                y: bottom(owner) + ROW_GAP + below * (POOL_H + ROW_GAP),
                width: POOL_W,
                height: POOL_H
            });
            below += 1;
        }
    }
    return undefined;
};

const processBoxOf = (participants: Participant[], placed: Map<string, Box>, step: Box): Box | undefined =>
    participants.map((item) => placed.get(item.id)).find((box) => box !== undefined && contains(box, step));

const stepBoxes = (placed: Map<string, Box>, source: Box, target: Box): Box[] => {
    const containers = new Set([...placed.values()].filter((box) => [...placed.values()].some((inner) => inner !== box && contains(box, inner))));
    return [...placed.values()].filter((box) => box !== source && box !== target && !containers.has(box));
};

const routeClear = (source: Box, target: Box, obstacles: Box[]): Point[] => {
    const direct = route(source, target);
    if (!crosses(direct, obstacles)) {
        return direct;
    }
    const low = Math.max(bottom(source), bottom(target), ...obstacles.map((box) => bottom(box))) + 24;
    const below = [
        { x: centerX(source), y: bottom(source) },
        { x: centerX(source), y: low },
        { x: centerX(target), y: low },
        { x: centerX(target), y: bottom(target) }
    ];
    if (!crosses(below, obstacles)) {
        return below;
    }
    const high = Math.min(source.y, target.y, ...obstacles.map((box) => box.y)) - 24;
    return [
        { x: centerX(source), y: source.y },
        { x: centerX(source), y: high },
        { x: centerX(target), y: high },
        { x: centerX(target), y: target.y }
    ];
};

const route = (source: Box, target: Box): Point[] => {
    const sy = centerY(source);
    const ty = centerY(target);
    if (Math.abs(sy - ty) < 1 && target.x >= right(source)) {
        return [
            { x: right(source), y: sy },
            { x: target.x, y: ty }
        ];
    }
    if (Math.abs(sy - ty) < 1 && source.x >= right(target)) {
        return [
            { x: source.x, y: sy },
            { x: right(target), y: ty }
        ];
    }
    if (target.y >= bottom(source) - 0.1 && Math.abs(centerX(source) - centerX(target)) < 1) {
        return [
            { x: centerX(source), y: bottom(source) },
            { x: centerX(target), y: target.y }
        ];
    }
    if (target.y >= bottom(source)) {
        return [
            { x: centerX(source), y: bottom(source) },
            { x: centerX(source), y: centerY(target) },
            { x: target.x < source.x ? right(target) : target.x, y: centerY(target) }
        ];
    }
    if (source.y >= bottom(target)) {
        return [
            { x: right(source), y: sy },
            { x: centerX(target), y: sy },
            { x: centerX(target), y: bottom(target) }
        ];
    }
    const gutter = right(source) + GAP_X / 2;
    return [
        { x: right(source), y: sy },
        { x: gutter, y: sy },
        { x: gutter, y: ty },
        { x: target.x, y: ty }
    ];
};

const crosses = (points: Point[], obstacles: Box[]): boolean => obstacles.some((box) => points.some((point, index) => index > 0 && segmentHitsBox(points[index - 1], point, box)));

const shiftIntoView = (placed: Map<string, Box>): void => {
    const boxes = [...placed.values()];
    const dx = Math.max(0, 40 - Math.min(...boxes.map((box) => box.x)));
    const dy = Math.max(0, 40 - Math.min(...boxes.map((box) => box.y)));
    if (dx === 0 && dy === 0) {
        return;
    }
    for (const [id, box] of placed) {
        placed.set(id, { ...box, x: box.x + dx, y: box.y + dy });
    }
};

const sizeOf = (kind: string): { width: number; height: number } => {
    if (kind === 'startEvent' || kind === 'endEvent') {
        return { width: EVENT, height: EVENT };
    }
    if (kind.endsWith('Gateway')) {
        return { width: GATEWAY, height: GATEWAY };
    }
    return { width: STEP_W, height: STEP_H };
};

const applyTitleBand = (box: Box, steps: Box[]): Box => {
    if (steps.length === 0) {
        return box;
    }
    const gap = Math.min(...steps.map((step) => step.y)) - box.y;
    if (gap >= TITLE_BAND) {
        return box;
    }
    const extra = TITLE_BAND - gap;
    return { x: box.x, y: box.y - extra, width: box.width, height: box.height + extra };
};

const wrap = (boxes: Box[], pad: number): Box => {
    const x = Math.min(...boxes.map((box) => box.x)) - pad;
    const y = Math.min(...boxes.map((box) => box.y)) - pad;
    return {
        x,
        y,
        width: Math.max(...boxes.map((box) => right(box))) + pad - x,
        height: Math.max(...boxes.map((box) => bottom(box))) + pad - y
    };
};

const copyBoxes = (target: Map<string, Box>, source: Map<string, Box>): void => {
    for (const [id, box] of source) {
        target.set(id, box);
    }
};

const withoutProcess = (boxes: Map<string, Box>, processId: string): Map<string, Box> => {
    const copy = new Map(boxes);
    copy.delete(processId);
    return copy;
};

const outgoing = (scope: Scope, id: string): FlowLink[] => scope.links.filter((link) => link.source === id);

const incoming = (scope: Scope, id: string): number => scope.links.filter((link) => link.target === id).length;

const readParticipants = (root: XmlNode): Participant[] => {
    const collaboration =
        root.children.find((node) => localName(node.name) === 'collaboration') ?? child(root, 'definitions')?.children.find((node) => localName(node.name) === 'collaboration');
    return children(collaboration ?? root, 'participant').map((node) => ({
        id: node.attrs.id,
        type: node.attrs['ifl:type'] ?? '',
        processRef: node.attrs.processRef
    }));
};

const readProcesses = (root: XmlNode): Array<{ local: boolean; scope: Scope }> => {
    const definitions = child(root, 'definitions') ?? root;
    return children(definitions, 'process').map((process) => {
        const variant = propertyValue(process, 'cmdVariantUri') ?? '';
        const local = variant.includes('LocalIntegrationProcess') || propertyValue(process, 'processType') === 'directCall';
        return { local, scope: readScope(process) };
    });
};

const readScope = (process: XmlNode): Scope => {
    const nodes = new Map<string, FlowNode>();
    const exceptions: Array<{ id: string; scope: Scope }> = [];
    for (const node of process.children) {
        const kind = localName(node.name);
        if (IGNORED.has(kind)) {
            continue;
        }
        if (kind === 'subProcess') {
            if (!isException(node)) {
                throw new LayoutSkip(`Subprocess ${node.attrs.id} is not an exception subprocess.`);
            }
            exceptions.push({ id: node.attrs.id, scope: readScope(node) });
            continue;
        }
        if (!STEP_KINDS.has(kind)) {
            throw new LayoutSkip(`Unsupported step ${node.attrs.id || kind} (${kind}).`);
        }
        nodes.set(node.attrs.id, { id: node.attrs.id, kind, defaultFlow: node.attrs.default });
    }
    const links = children(process, 'sequenceFlow').map((node) => ({ id: node.attrs.id, source: node.attrs.sourceRef, target: node.attrs.targetRef }));
    return { id: process.attrs.id, nodes, links, exceptions };
};

class LayoutSkip extends Error {}

const isException = (node: XmlNode): boolean => {
    const variant = `${propertyValue(node, 'cmdVariantUri') ?? ''} ${propertyValue(node, 'activityType') ?? ''} ${node.attrs.name ?? ''}`;
    return /exception|errorevent/i.test(variant) || containsName(node, 'errorEventDefinition');
};

const containsName = (node: XmlNode, name: string): boolean => localName(node.name) === name || node.children.some((item) => containsName(item, name));

const messageFlows = (root: XmlNode): FlowLink[] => {
    const collaboration = (child(root, 'definitions') ?? root).children.find((node) => localName(node.name) === 'collaboration');
    return children(collaboration ?? root, 'messageFlow').map((node) => ({ id: node.attrs.id, source: node.attrs.sourceRef, target: node.attrs.targetRef }));
};

const allLinks = (root: XmlNode): Map<string, FlowLink> => {
    const links = new Map<string, FlowLink>();
    const visit = (node: XmlNode): void => {
        if (localName(node.name) === 'sequenceFlow' || localName(node.name) === 'messageFlow') {
            links.set(node.attrs.id, { id: node.attrs.id, source: node.attrs.sourceRef, target: node.attrs.targetRef });
        }
        node.children.forEach(visit);
    };
    visit(root);
    return links;
};

const diagramSlice = (xml: string): string | undefined => {
    const start = xml.indexOf('<bpmndi:BPMNDiagram');
    const end = xml.indexOf('</bpmndi:BPMNDiagram>');
    if (start === -1 || end === -1) {
        return undefined;
    }
    return xml.slice(start, end + '</bpmndi:BPMNDiagram>'.length);
};

const readShapes = (diagram: string): DiagramShape[] =>
    [...diagram.matchAll(/<bpmndi:BPMNShape\b([^>]*)>([\s\S]*?)<\/bpmndi:BPMNShape>/g)].map((match) => ({
        id: attr(match[1], 'id'),
        element: attr(match[1], 'bpmnElement'),
        bounds: boundsOf(match[2])
    }));

const readEdges = (diagram: string): DiagramEdge[] =>
    [...diagram.matchAll(/<bpmndi:BPMNEdge\b([^>]*)>([\s\S]*?)<\/bpmndi:BPMNEdge>/g)].map((match) => ({
        id: attr(match[1], 'id'),
        element: attr(match[1], 'bpmnElement'),
        source: attr(match[1], 'sourceElement'),
        target: attr(match[1], 'targetElement'),
        points: [...match[2].matchAll(/<di:waypoint\b([^>]*)\/>/g)].map((point) => ({ x: numberAttr(point[1], 'x'), y: numberAttr(point[1], 'y') })),
        label: labelBox(match[2])
    }));

const rewriteDiagram = (diagram: string, shapes: DiagramShape[], edges: DiagramEdge[], placed: Map<string, Box>, routes: Map<string, Point[]>): string => {
    let next = diagram;
    for (const shape of shapes) {
        const box = placed.get(shape.element);
        if (!box) {
            continue;
        }
        next = replaceShape(next, shape.id, box);
    }
    for (const edge of edges) {
        const points = routes.get(edge.element);
        if (!points) {
            continue;
        }
        next = replaceEdge(next, edge, points);
    }
    return next;
};

const replaceShape = (diagram: string, id: string, box: Box): string => diagram.replace(shapePattern(id), (whole) => whole.replace(/<dc:Bounds\b[^>]*\/>/, boundsTag(box)));

const replaceEdge = (diagram: string, edge: DiagramEdge, points: Point[]): string =>
    diagram.replace(edgePattern(edge.id), (whole, open: string, inner: string) => {
        const template = inner.match(/<di:waypoint\b([^>]*)\/>/)?.[1] ?? '';
        const type = /xsi:type\s*=\s*"[^"]*"/.exec(template)?.[0];
        const waypoints = points.map((point) => `<di:waypoint x="${fmt(point.x)}"${type ? ` ${type}` : ''} y="${fmt(point.y)}"/>`).join('');
        const body = inner
            .replace(/(?:\s*<di:waypoint\b[^>]*\/>)+/, waypoints)
            .replace(/<bpmndi:BPMNLabel\b[\s\S]*?<\/bpmndi:BPMNLabel>/, (label) => moveLabel(label, points[0], points[1]));
        return `${open}${body}</bpmndi:BPMNEdge>`;
    });

const moveLabel = (label: string, from: Point, to: Point): string => {
    const bounds = label.match(/<dc:Bounds\b([^>]*)\/>/);
    if (!bounds) {
        return label;
    }
    const width = numberAttr(bounds[1], 'width');
    const height = numberAttr(bounds[1], 'height');
    const horizontal = Math.abs(to.x - from.x) >= Math.abs(to.y - from.y);
    const mid = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };
    const x = horizontal ? mid.x - width / 2 : mid.x + 4;
    const y = horizontal ? mid.y - height - 4 : mid.y - height / 2;
    return label.replace(/<dc:Bounds\b[^>]*\/>/, `<dc:Bounds height="${fmt(height)}" width="${fmt(width)}" x="${fmt(x)}" y="${fmt(y)}"/>`);
};

const countMoved = (shapes: DiagramShape[], edges: DiagramEdge[], placed: Map<string, Box>, routes: Map<string, Point[]>): { shapes: number; edges: number } => ({
    shapes: shapes.filter((shape) => {
        const box = placed.get(shape.element);
        return box ? !sameBox(shape.bounds, box) : false;
    }).length,
    edges: edges.filter((edge) => {
        const points = routes.get(edge.element) ?? [];
        return (
            points.length !== edge.points.length || points.some((point, index) => Math.abs(point.x - edge.points[index].x) > 0.1 || Math.abs(point.y - edge.points[index].y) > 0.1)
        );
    }).length
});

const shapePattern = (id: string): RegExp => new RegExp(`<bpmndi:BPMNShape\\b[^>]*\\bid="${id}"[^>]*>[\\s\\S]*?<\\/bpmndi:BPMNShape>`);

const edgePattern = (id: string): RegExp => new RegExp(`(<bpmndi:BPMNEdge\\b[^>]*\\bid="${id}"[^>]*>)([\\s\\S]*?)<\\/bpmndi:BPMNEdge>`);

const boundsTag = (box: Box): string => `<dc:Bounds height="${fmt(box.height)}" width="${fmt(box.width)}" x="${fmt(box.x)}" y="${fmt(box.y)}"/>`;

const boundsOf = (inner: string): Box => {
    const raw = inner.match(/<dc:Bounds\b([^>]*)\/>/);
    return raw
        ? { x: numberAttr(raw[1], 'x'), y: numberAttr(raw[1], 'y'), width: numberAttr(raw[1], 'width'), height: numberAttr(raw[1], 'height') }
        : { x: 0, y: 0, width: 0, height: 0 };
};

const labelBox = (inner: string): Box | undefined => {
    const label = inner.match(/<bpmndi:BPMNLabel\b[\s\S]*?<dc:Bounds\b([^>]*)\/>/);
    if (!label) {
        return undefined;
    }
    return { x: numberAttr(label[1], 'x'), y: numberAttr(label[1], 'y'), width: numberAttr(label[1], 'width'), height: numberAttr(label[1], 'height') };
};

const attr = (raw: string, name: string): string => new RegExp(`\\b${name}="([^"]*)"`).exec(raw)?.[1] ?? '';

const numberAttr = (raw: string, name: string): number => Number(attr(raw, name));

const fmt = (value: number): string => {
    const rounded = Math.round(value * 10) / 10;
    return Number.isInteger(rounded) ? `${rounded}.0` : String(rounded);
};

export interface LayoutIssue {
    message: string;
    index: number;
}

export function inspectLayout(xml: string): LayoutIssue[] {
    const diagram = diagramSlice(xml);
    if (!diagram) {
        return [];
    }
    const shapes = readShapes(diagram);
    const edges = readEdges(diagram);
    const root = parseXml(xml);
    const participants = readParticipants(root);
    const owned = new Map<string, string>();
    for (const process of children(child(root, 'definitions') ?? root, 'process')) {
        own(process, process.attrs.id, owned);
    }
    const issues: LayoutIssue[] = [];
    for (let left = 0; left < shapes.length; left += 1) {
        for (let rightIndex = left + 1; rightIndex < shapes.length; rightIndex += 1) {
            const one = shapes[left];
            const other = shapes[rightIndex];
            if (contains(one.bounds, other.bounds) || contains(other.bounds, one.bounds) || !intersects(one.bounds, other.bounds)) {
                continue;
            }
            issues.push({ message: `Caixa ${one.element} sobrepõe ${other.element}.`, index: xml.indexOf(one.id) });
        }
    }
    for (const shape of shapes) {
        const processId = owned.get(shape.element);
        const pool = participants.find((item) => item.processRef === processId);
        const poolBox = pool ? shapes.find((item) => item.element === pool.id)?.bounds : undefined;
        if (processId && poolBox && !contains(poolBox, shape.bounds)) {
            issues.push({ message: `Caixa ${shape.element} está fora do processo ${processId}.`, index: xml.indexOf(shape.id) });
        }
    }
    const containers = new Set(shapes.filter((shape) => shapes.some((other) => other !== shape && contains(shape.bounds, other.bounds))).map((shape) => shape.id));
    const steps = shapes.filter((shape) => owned.has(shape.element) && !containers.has(shape.id));
    for (const edge of edges) {
        for (let index = 1; index < edge.points.length; index += 1) {
            for (const step of steps) {
                if (step.id === edge.source || step.id === edge.target) {
                    continue;
                }
                if (segmentHitsBox(edge.points[index - 1], edge.points[index], step.bounds)) {
                    issues.push({ message: `A seta ${edge.element} cruza o passo ${step.element}.`, index: xml.indexOf(edge.id) });
                }
            }
        }
    }
    return issues;
}

const own = (node: XmlNode, processId: string, owned: Map<string, string>): void => {
    if (node.attrs.id && localName(node.name) !== 'process') {
        owned.set(node.attrs.id, processId);
    }
    node.children.forEach((item) => own(item, processId, owned));
};
