const PROTOCOL_PREFIX: Record<string, string> = {
    REST: '/http/',
    AS2: '/as2/as2/',
    SOAP: '/cfx/soapapi/'
};

export function buildEndpointUrl(endpoint: { id?: string; protocol?: string }, runtimeBaseUrl: string): string {
    const identifier = endpoint.id?.split('=')[1];
    const prefix = endpoint.protocol ? PROTOCOL_PREFIX[endpoint.protocol] : undefined;
    if (!identifier || !prefix) {
        return '';
    }
    return `${runtimeBaseUrl.replace(/\/+$/, '')}${prefix}${identifier}`;
}
