import js from '@eslint/js';
import stylistic from '@stylistic/eslint-plugin';
import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript';
import cypress from 'eslint-plugin-cypress';
import importPlugin from 'eslint-plugin-import-x';
import jsdoc from 'eslint-plugin-jsdoc';
import simpleImportSort from 'eslint-plugin-simple-import-sort';
import globals from 'globals';

// Hooks and tests need a comment as much as a method does.
const TEST_BLOCKS = 'ExpressionStatement > CallExpression[callee.name=/^(it|before|beforeEach|after|afterEach)$/]';

// Every way of writing a function or a class, so that none goes without a comment.
const REQUIRE_JSDOC = {
    require: {
        ArrowFunctionExpression: true,
        ClassDeclaration: true,
        ClassExpression: true,
        FunctionDeclaration: true,
        FunctionExpression: true,
        MethodDefinition: true,
    },
    checkConstructors: true,
    exemptEmptyConstructors: false,
};

export default [
    js.configs.recommended,
    jsdoc.configs['flat/recommended-error'],
    { files: ['*.js', 'unit/**/*.js'], languageOptions: { globals: globals.node } },
    { files: ['cypress/**/*.js'], ...cypress.configs.recommended },
    {
        plugins: {
            '@stylistic': stylistic,
            'import-x': importPlugin,
            'simple-import-sort': simpleImportSort,
        },
        settings: {
            'import-x/resolver-next': [createTypeScriptImportResolver({ project: 'jsconfig.json' })],
        },
        rules: {
            '@stylistic/arrow-parens': 'error',
            '@stylistic/comma-dangle': ['error', 'always-multiline'],
            '@stylistic/eol-last': 'error',
            '@stylistic/indent': ['error', 4, { SwitchCase: 1 }],
            '@stylistic/no-multiple-empty-lines': ['error', { max: 1, maxBOF: 0, maxEOF: 0 }],
            '@stylistic/no-trailing-spaces': 'error',
            '@stylistic/quotes': ['error', 'single', { avoidEscape: true }],
            '@stylistic/semi': 'error',
            eqeqeq: 'error',
            'prefer-const': 'error',

            'import-x/no-cycle': 'error',
            'import-x/no-duplicates': 'error',
            'import-x/no-unresolved': 'error',
            'simple-import-sort/exports': 'error',
            'simple-import-sort/imports': 'error',

            'jsdoc/multiline-blocks': ['error', { noSingleLineBlocks: true, singleLineTags: [] }],
            'jsdoc/no-undefined-types': ['error', { definedTypes: ['Cypress'] }],
            'jsdoc/require-description': 'error',
            'jsdoc/require-jsdoc': ['error', REQUIRE_JSDOC],
            'jsdoc/tag-lines': ['error', 'never', { startLines: 0 }],
        },
    },
    {
        // A spec reads as steps. Browser commands belong to page objects and utils.
        files: ['cypress/tests/**/*.js'],
        rules: {
            'jsdoc/require-jsdoc': ['error', { ...REQUIRE_JSDOC, contexts: [TEST_BLOCKS] }],
            'no-restricted-globals': ['error', { name: 'cy', message: 'Call a page object or util instead.' }],
        },
    },
];
