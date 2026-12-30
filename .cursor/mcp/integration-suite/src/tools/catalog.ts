import { readFile, readdir } from 'node:fs/promises';
import { join, relative, resolve, sep } from 'node:path';

import { CpiError } from '@/types/errors.js';

export interface ExampleEntry {
    name: string;
    description: string;
    relativePath: string;
}

export interface ListedExample {
    name: string;
    description: string;
}

export interface ContentCatalog {
    iflowExamples: () => ListedExample[];
    mappingExamples: () => ListedExample[];
    readExample: (kind: 'iflow' | 'mapping', name: string) => Promise<string>;
    readDiscoverPackages: () => Promise<string>;
    readDoc: (docPath?: string) => Promise<{ docPath: string; text: string }>;
    searchDocs: (keywords: string[], matchAll: boolean) => Promise<Record<string, string>>;
    echoMappingDir: () => string;
}

const IFLOW_EXAMPLES: ExampleEntry[] = [
    {
        name: 'simple_http_srv_to_http',
        description: 'HTTPS sender with user-role authentication (40MB) that POSTs the payload to an HTTP receiver without authentication.',
        relativePath: 'examples/iflows/if_http_server_to_http_request'
    },
    {
        name: 'replicate_product_inventory_info',
        description: 'Replicates product inventory from an SAP LOISTD IDoc through mapping, JSON conversion and an OAuth2 HTTP PUT.',
        relativePath: 'examples/iflows/Replicate_product_inventory_info'
    },
    {
        name: 'if_simple_http_message_mapping',
        description: 'HTTP to HTTP iFlow with a message mapping and XSD types that convert between two order formats.',
        relativePath: 'examples/iflows/if_http_to_http_mapping'
    },
    {
        name: 'if_google_get_oauth_token',
        description: 'ProcessDirect iFlow that requests an OAuth token. Dependency of if_google_ads_campaigns.',
        relativePath: 'examples/iflows/if_google_get_oauth_token'
    },
    {
        name: 'if_google_ads_campaigns',
        description: 'SOAP-triggered iFlow that lists Google Ads campaigns, calling if_google_get_oauth_token and if_fwd_google_request.',
        relativePath: 'examples/iflows/if_google_ads_campaigns'
    },
    {
        name: 'if_fwd_google_request',
        description: 'ProcessDirect iFlow that executes an HTTP request with basic auth or client certificate and returns the response.',
        relativePath: 'examples/iflows/if_fwd_google_request'
    }
];

const MAPPING_EXAMPLES: ExampleEntry[] = [
    {
        name: 'mm_material_clasification',
        description: 'Message mapping plus scripts that convert to CLFMAS02 for SAP ERP material classification.',
        relativePath: 'examples/mappings/mm_material_clasification'
    },
    {
        name: 'mm_material_management',
        description: 'Message mapping plus scripts that convert to COND_A01 for SAP ERP material management.',
        relativePath: 'examples/mappings/mm_material_management'
    },
    {
        name: 'mm_pricing_conditions',
        description: 'Message mapping plus scripts for SAP SD pricing conditions.',
        relativePath: 'examples/mappings/mm_pricing_coditions'
    },
    {
        name: 'mm_simple_1_to_1',
        description: 'Direct mapping between similar structures.',
        relativePath: 'examples/mappings/mm_simple_1_to_1'
    }
];

const MAX_SEARCH_LENGTH = 1_000_000;

const walk = async (folder: string): Promise<string[]> => {
    const entries = await readdir(folder, { withFileTypes: true });
    const files: string[] = [];
    for (const entry of entries) {
        const full = join(folder, entry.name);
        if (entry.isDirectory()) {
            files.push(...(await walk(full)));
        } else if (entry.isFile()) {
            files.push(full);
        }
    }
    return files;
};

const readFolderText = async (folder: string): Promise<string> => {
    const files = await walk(folder);
    const chunks: string[] = [];
    for (const file of files.sort()) {
        const rel = relative(folder, file).split(sep).join('/');
        chunks.push(`${rel}\n---begin-of-file---\n${await readFile(file, 'utf8')}\n---end-of-file---\n`);
    }
    return chunks.join('\n');
};

const inside = (root: string, target: string): boolean => target === root || target.startsWith(`${root}${sep}`);

export function createCatalog(packageRoot: string): ContentCatalog {
    const resources = resolve(packageRoot, 'resources');
    const docsRoot = resolve(resources, 'docs');

    const examplesOf = (kind: 'iflow' | 'mapping'): ExampleEntry[] => (kind === 'iflow' ? IFLOW_EXAMPLES : MAPPING_EXAMPLES);

    return {
        iflowExamples: () => IFLOW_EXAMPLES.map(({ name, description }) => ({ name, description })),
        mappingExamples: () => MAPPING_EXAMPLES.map(({ name, description }) => ({ name, description })),
        readExample: async (kind, name) => {
            const entry = examplesOf(kind).find((example) => example.name === name);
            if (!entry) {
                throw new CpiError(`Unknown example "${name}". List the examples before requesting one.`);
            }
            return readFolderText(resolve(resources, entry.relativePath));
        },
        readDiscoverPackages: async () => readFile(resolve(resources, 'discover', 'IntegrationPackages.json'), 'utf8'),
        readDoc: async (docPath) => {
            const requested = docPath && docPath.trim().length > 0 ? docPath : 'index.md';
            const full = resolve(docsRoot, requested);
            if (!inside(docsRoot, full)) {
                throw new CpiError('Documentation path escapes the docs root.');
            }
            try {
                const text = await readFile(full, 'utf8');
                return { docPath: requested, text };
            } catch {
                throw new CpiError(`Documentation snapshot not found at resources/docs (${requested}). Place the Integration Suite markdown snapshot in that folder.`);
            }
        },
        searchDocs: async (keywords, matchAll) => {
            let files: string[] = [];
            try {
                files = (await walk(docsRoot)).filter((file) => file.endsWith('.md'));
            } catch {
                throw new CpiError('Documentation snapshot not found at resources/docs. Place the Integration Suite markdown snapshot in that folder.');
            }
            const matches: Record<string, string> = {};
            for (const file of files) {
                const text = await readFile(file, 'utf8');
                const hit = matchAll ? keywords.every((keyword) => text.includes(keyword)) : keywords.some((keyword) => text.includes(keyword));
                if (hit) {
                    matches[relative(docsRoot, file).split(sep).join('/')] = text;
                }
            }
            const encoded = JSON.stringify(matches);
            if (encoded.length > MAX_SEARCH_LENGTH) {
                throw new CpiError(`Search returned ${encoded.length} characters. Narrow the keywords. Total length must be < ${MAX_SEARCH_LENGTH}.`);
            }
            return matches;
        },
        echoMappingDir: () => resolve(resources, 'helpers', 'if_echo_mapping')
    };
}
