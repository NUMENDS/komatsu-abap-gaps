export interface Box {
    x: number;
    y: number;
    width: number;
    height: number;
}

export interface Point {
    x: number;
    y: number;
}

export function right(box: Box): number {
    return box.x + box.width;
}

export function bottom(box: Box): number {
    return box.y + box.height;
}

export function centerX(box: Box): number {
    return box.x + box.width / 2;
}

export function centerY(box: Box): number {
    return box.y + box.height / 2;
}

export function sameBox(left: Box, rightBox: Box): boolean {
    return (
        Math.abs(left.x - rightBox.x) < 0.1 && Math.abs(left.y - rightBox.y) < 0.1 && Math.abs(left.width - rightBox.width) < 0.1 && Math.abs(left.height - rightBox.height) < 0.1
    );
}

export function intersects(left: Box, rightBox: Box): boolean {
    return left.x < right(rightBox) - 0.1 && right(left) > rightBox.x + 0.1 && left.y < bottom(rightBox) - 0.1 && bottom(left) > rightBox.y + 0.1;
}

export function contains(outer: Box, inner: Box): boolean {
    return inner.x >= outer.x - 0.5 && inner.y >= outer.y - 0.5 && right(inner) <= right(outer) + 0.5 && bottom(inner) <= bottom(outer) + 0.5;
}

export function segmentHitsBox(from: Point, to: Point, box: Box): boolean {
    if (strictlyInside(from, box) || strictlyInside(to, box)) {
        return true;
    }
    const corners = [
        { x: box.x, y: box.y },
        { x: right(box), y: box.y },
        { x: right(box), y: bottom(box) },
        { x: box.x, y: bottom(box) }
    ];
    return corners.some((corner, index) => segmentsCross(from, to, corner, corners[(index + 1) % corners.length]));
}

export function distanceToPolyline(box: Box, points: Point[]): number {
    let best = Number.POSITIVE_INFINITY;
    for (let index = 0; index < points.length - 1; index += 1) {
        best = Math.min(best, distanceBoxToSegment(box, points[index], points[index + 1]));
    }
    return best;
}

const strictlyInside = (point: Point, box: Box): boolean => point.x > box.x && point.x < right(box) && point.y > box.y && point.y < bottom(box);

const segmentsCross = (a: Point, b: Point, c: Point, d: Point): boolean => {
    const one = direction(a, b, c);
    const two = direction(a, b, d);
    const three = direction(c, d, a);
    const four = direction(c, d, b);
    if (one === 0 && onSegment(a, c, b)) {
        return true;
    }
    if (two === 0 && onSegment(a, d, b)) {
        return true;
    }
    if (three === 0 && onSegment(c, a, d)) {
        return true;
    }
    if (four === 0 && onSegment(c, b, d)) {
        return true;
    }
    return one * two < 0 && three * four < 0;
};

const direction = (a: Point, b: Point, c: Point): number => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);

const onSegment = (a: Point, point: Point, b: Point): boolean =>
    point.x <= Math.max(a.x, b.x) + 0.1 && point.x >= Math.min(a.x, b.x) - 0.1 && point.y <= Math.max(a.y, b.y) + 0.1 && point.y >= Math.min(a.y, b.y) - 0.1;

const distanceBoxToSegment = (box: Box, from: Point, to: Point): number => {
    if (segmentHitsBox(from, to, box) || strictlyInside(from, box)) {
        return 0;
    }
    const corners = [
        { x: box.x, y: box.y },
        { x: right(box), y: box.y },
        { x: right(box), y: bottom(box) },
        { x: box.x, y: bottom(box) }
    ];
    return Math.min(...corners.map((corner) => distancePointToSegment(corner, from, to)));
};

const distancePointToSegment = (point: Point, from: Point, to: Point): number => {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const length = dx * dx + dy * dy;
    if (length === 0) {
        return Math.hypot(point.x - from.x, point.y - from.y);
    }
    const ratio = Math.max(0, Math.min(1, ((point.x - from.x) * dx + (point.y - from.y) * dy) / length));
    return Math.hypot(point.x - (from.x + ratio * dx), point.y - (from.y + ratio * dy));
};
