import { baseConfig, importPlugin } from '@numends/eslint-config';
import { dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export default [
    {
        languageOptions: {
            parserOptions: { tsconfigRootDir: __dirname }
        }
    },
    {
        files: ['**/*.ts'],
        languageOptions: {
            parserOptions: {
                project: './tsconfig.test.json',
                tsconfigRootDir: __dirname
            }
        }
    },
    ...baseConfig,
    {
        settings: {
            'import/resolver': {
                typescript: { project: './tsconfig.json' }
            }
        }
    },
    {
        files: ['**/*.{mjs,js,ts}'],
        plugins: { import: importPlugin },
        rules: {
            'import/order': [
                'error',
                {
                    groups: [['builtin', 'external'], ['internal', 'parent', 'sibling', 'index'], ['unknown']],
                    pathGroups: [
                        { pattern: '@/**', group: 'internal' },
                        { pattern: '@tests/**', group: 'unknown', position: 'after' }
                    ],
                    pathGroupsExcludedImportTypes: ['builtin'],
                    'newlines-between': 'always-and-inside-groups',
                    alphabetize: { order: 'asc', caseInsensitive: true }
                }
            ]
        }
    },
    {
        files: ['test/**/*.{ts,mjs,js}'],
        rules: {
            'max-lines-per-function': 'off',
            'max-len': 'off',
            '@typescript-eslint/no-unused-vars': 'off',
            'no-restricted-imports': [
                'error',
                {
                    patterns: [
                        {
                            group: ['./*', '../*'],
                            message: "Use '@/' or '@tests/' path alias instead of relative imports."
                        }
                    ]
                }
            ]
        }
    },
    {
        files: ['**/index.ts'],
        rules: { 'no-restricted-imports': 'off' }
    }
];
