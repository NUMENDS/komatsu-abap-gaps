export interface HttpResponse {
    status: number;
    headers: {
        get(name: string): string | null;
        getSetCookie?: () => string[];
    };
    text(): Promise<string>;
    arrayBuffer(): Promise<ArrayBuffer>;
}

export interface HttpRequest {
    method?: string;
    headers?: Record<string, string>;
    body?: string;
}

export type HttpClient = (url: string, init?: HttpRequest) => Promise<HttpResponse>;

export function nodeFetchClient(fetchImpl: typeof fetch = fetch): HttpClient {
    return async (url, init) => {
        const response = await fetchImpl(url, {
            method: init?.method,
            headers: init?.headers,
            body: init?.body
        });
        return response;
    };
}
