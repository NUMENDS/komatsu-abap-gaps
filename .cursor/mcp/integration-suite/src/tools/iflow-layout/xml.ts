export interface XmlNode {
    name: string;
    attrs: Record<string, string>;
    children: XmlNode[];
    text: string;
}

const TOKEN = /<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!\[CDATA\[[\s\S]*?\]\]>|<\/\s*([\w:.-]+)\s*>|<\s*([\w:.-]+)([^>]*?)(\/)?\s*>/g;

export function localName(name: string): string {
    const index = name.indexOf(':');
    return index === -1 ? name : name.slice(index + 1);
}

export function parseXml(xml: string): XmlNode {
    const root: XmlNode = { name: '#root', attrs: {}, children: [], text: '' };
    const stack: XmlNode[] = [root];
    let cursor = 0;
    TOKEN.lastIndex = 0;
    let match = TOKEN.exec(xml);
    while (match) {
        const parent = stack[stack.length - 1];
        parent.text += xml.slice(cursor, match.index);
        if (match[1]) {
            const name = match[1];
            while (stack.length > 1 && stack[stack.length - 1].name !== name) {
                stack.pop();
            }
            if (stack.length > 1) {
                stack.pop();
            }
        } else if (match[2]) {
            const node: XmlNode = { name: match[2], attrs: parseAttrs(match[3] ?? ''), children: [], text: '' };
            parent.children.push(node);
            if (!match[4]) {
                stack.push(node);
            }
        }
        cursor = TOKEN.lastIndex;
        match = TOKEN.exec(xml);
    }
    root.text += xml.slice(cursor);
    return root;
}

export function child(node: XmlNode, name: string): XmlNode | undefined {
    return node.children.find((item) => localName(item.name) === name);
}

export function children(node: XmlNode, name: string): XmlNode[] {
    return node.children.filter((item) => localName(item.name) === name);
}

export function propertyValue(node: XmlNode, key: string): string | undefined {
    const extension = child(node, 'extensionElements');
    if (!extension) {
        return undefined;
    }
    for (const property of children(extension, 'property')) {
        const name = child(property, 'key')?.text.trim();
        if (name === key) {
            return child(property, 'value')?.text.trim();
        }
    }
    return undefined;
}

const parseAttrs = (raw: string): Record<string, string> => {
    const attrs: Record<string, string> = {};
    const pattern = /([\w:.-]+)\s*=\s*"([^"]*)"/g;
    let match = pattern.exec(raw);
    while (match) {
        attrs[match[1]] = match[2];
        match = pattern.exec(raw);
    }
    return attrs;
};
