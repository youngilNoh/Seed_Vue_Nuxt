import { createConfigForNuxt } from '@nuxt/eslint-config/flat';

export default createConfigForNuxt({
	features: {
		typescript: true,
		stylistic: {
			semi: true,
			quotes: 'single',
			commaDangle: 'always-multiline',
			indent: 'tab',
			arrowParens: false,
			blockSpacing: true,
		},
	},
})
	.append({
		ignores: [
			'.cache/**',
			'.claude/worktrees/**',
			'.data/**',
			'.nitro/**',
			'.nuxt/**',
			'.output/**',
			'coverage/**',
			'dist/**',
			'node_modules/**',
		],
	})
	.override('nuxt/typescript/rules', {
		rules: {
			// TypeScript specific rules
			'@typescript-eslint/no-unused-vars': [
				'error',
				{ argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrorsIgnorePattern: '^_' },
			],
			'@typescript-eslint/no-explicit-any': 'warn',
			'@typescript-eslint/explicit-function-return-type': 'off',
			'@typescript-eslint/explicit-module-boundary-types': 'off',
			'@typescript-eslint/no-non-null-assertion': 'warn',
			'import/order': [
				'error',
				{
					'groups': ['builtin', 'external', 'internal', 'parent', 'sibling', 'index'],
					'newlines-between': 'never',
					'alphabetize': { order: 'asc', caseInsensitive: true },
				},
			],
		},
	})
	.override('nuxt/vue/rules', {
		rules: {
			'vue/multi-word-component-names': 'off',
			'vue/no-multiple-template-root': 'off',
			'vue/component-definition-name-casing': ['error', 'PascalCase'],
			'vue/component-name-in-template-casing': ['error', 'PascalCase'],
			'vue/define-props-declaration': 'error',
			'vue/define-emits-declaration': 'error',
			'vue/prop-name-casing': ['error', 'camelCase'],
			'vue/attribute-hyphenation': ['error', 'always'],
			'vue/v-on-event-hyphenation': ['error', 'always'],
			'vue/html-self-closing': [
				'error',
				{ html: { void: 'always', normal: 'always', component: 'always' }, svg: 'always', math: 'always' },
			],
			'vue/max-attributes-per-line': ['error', { singleline: { max: 1 }, multiline: { max: 1 } }],
			'vue/first-attribute-linebreak': ['error', { singleline: 'ignore', multiline: 'below' }],
			'vue/html-closing-bracket-newline': ['error', { singleline: 'never', multiline: 'always' }],
			'vue/require-expose': 'off',
		},
	})
	.append({
		rules: {
			'@stylistic/brace-style': ['error', '1tbs', { allowSingleLine: true }],
			'@stylistic/no-tabs': 'off',
			'no-console': process.env.NODE_ENV === 'production' ? 'warn' : 'off',
			'no-debugger': process.env.NODE_ENV === 'production' ? 'error' : 'off',
			'prefer-const': 'error',
			'no-var': 'error',
			'object-shorthand': 'error',
			'prefer-template': 'error',
			'template-curly-spacing': ['error', 'never'],
			'no-trailing-spaces': 'error',
			'eol-last': ['error', 'always'],
			'no-unused-expressions': 'error',
			'no-unused-labels': 'error',
			'no-useless-call': 'error',
			'no-useless-return': 'error',
			'prefer-arrow-callback': 'error',
			'nuxt/prefer-import-meta': 'error',
		},
	});
