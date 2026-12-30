import type { HttpClient, HttpRequest, HttpResponse } from '@/tools/http.js';

export interface RecordedCall {
    url: string;
    init?: HttpRequest;
}

export function jsonResponse(body: unknown, status = 200, headers: Record<string, string> = {}): HttpResponse {
    const text = typeof body === 'string' ? body : JSON.stringify(body);
    const bytes = Buffer.from(text);
    return {
        status,
        headers: {
            get: (name) => headers[name.toLowerCase()] ?? null,
            getSetCookie: () => (headers['set-cookie'] ? [headers['set-cookie']] : [])
        },
        text: async () => text,
        arrayBuffer: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)
    };
}

export function scriptedFetch(steps: Array<(url: string, init?: HttpRequest) => HttpResponse>): { fetch: HttpClient; calls: RecordedCall[] } {
    const calls: RecordedCall[] = [];
    let index = 0;
    const fetch: HttpClient = async (url, init) => {
        calls.push({ url, init });
        const step = steps[Math.min(index, steps.length - 1)];
        index += 1;
        return step(url, init);
    };
    return { fetch, calls };
}
