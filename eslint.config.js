// @ts-check
const eslint = require('@eslint/js');
const { defineConfig, globalIgnores } = require('eslint/config');
const tseslint = require('typescript-eslint');
const angular = require('angular-eslint');

const specs = ['src/**/*.spec.ts'];
const bootstrapCatch =
  'CallExpression[callee.property.name="catch"][callee.object.callee.name="bootstrapApplication"]';
const bootstrapHandler =
  bootstrapCatch + ' > ArrowFunctionExpression.arguments > CallExpression.body';

module.exports = defineConfig([
  globalIgnores([
    'docs/plans/**',
    '.agents/**',
    '.angular/**',
    'dist/**',
    'coverage/**',
    'out-tsc/**',
    'bazel-out/**',
    'tmp/**',
    '**/generated/**',
    '**/*.generated.*',
    '**/vendor/**',
  ]),
  {
    files: ['src/**/*.ts'],
    extends: [
      eslint.configs.recommended,
      tseslint.configs.recommended,
      tseslint.configs.stylistic,
      angular.configs.tsRecommended,
    ],
    processor: angular.processInlineTemplates,
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: __dirname },
    },
    rules: {
      '@typescript-eslint/no-unused-vars': 'error',
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-floating-promises': ['error', { ignoreVoid: false }],
      '@typescript-eslint/no-misused-promises': ['error', { checksVoidReturn: true }],
      eqeqeq: ['error', 'always'],
      'no-unreachable': 'error',
      '@angular-eslint/prefer-signals': 'warn',
      '@angular-eslint/directive-selector': [
        'error',
        {
          type: 'attribute',
          prefix: 'app',
          style: 'camelCase',
        },
      ],
      '@angular-eslint/component-selector': [
        'error',
        {
          type: 'element',
          prefix: 'app',
          style: 'kebab-case',
        },
      ],
    },
  },
  {
    files: ['src/**/*.ts'],
    ignores: specs,
    rules: {
      'no-console': 'error',
      'no-restricted-properties': [
        'error',
        ...['globalThis', 'window', 'self'].map((object) => ({ object, property: 'console' })),
      ],
      complexity: ['warn', 12],
      'max-lines-per-function': ['warn', { max: 80, skipBlankLines: true, skipComments: true }],
    },
  },
  {
    files: ['src/main.ts'],
    rules: {
      // Only the rejection handler of bootstrapApplication may report startup errors.
      'no-console': ['error', { allow: ['error'] }],
      'no-restricted-syntax': [
        'error',
        {
          selector: `MemberExpression[object.name="console"]:not(${bootstrapHandler} > MemberExpression.callee)`,
          message: 'Only report bootstrap failures in the startup rejection handler.',
        },
      ],
    },
  },
  {
    files: specs,
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector:
            'MemberExpression[object.name=/^(it|test|describe|suite)$/]:matches([property.name="only"], [property.value="only"])',
          message: 'Remove focused tests before sharing changes.',
        },
      ],
      'no-restricted-properties': [
        'warn',
        ...['it', 'test', 'describe', 'suite'].flatMap((object) =>
          ['skip', 'todo'].map((property) => ({
            object,
            property,
            message: 'Document why this test is omitted and when to restore it.',
          })),
        ),
      ],
    },
  },
  {
    files: ['src/**/*.html'],
    extends: [angular.configs.templateRecommended, angular.configs.templateAccessibility],
    rules: {},
  },
]);
