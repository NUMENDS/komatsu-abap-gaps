import { resolve } from 'node:path';

import { defineConfig } from 'vitest/config';

export default defineConfig({
    resolve: {
        alias: {
            '@': resolve(__dirname, 'src'),
            '@tests': resolve(__dirname, 'test')
        }
    },
    test: {
        globals: true,
        environment: 'node',
        include: ['**/*.test.ts'],
        coverage: {
            provider: 'v8',
            reporter: ['text', 'lcov'],
            include: ['src/**/*.ts'],
            exclude: ['src/index.ts', 'src/server/mcp-server.ts'],
            thresholds: {
                statements: 50,
                branches: 50,
                functions: 50,
                lines: 50
            }
        }
    }
});
