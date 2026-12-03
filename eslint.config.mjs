import js from '@eslint/js'
import pluginVue from 'eslint-plugin-vue'
import tseslint from 'typescript-eslint'
import unocss from '@unocss/eslint-plugin'
import globals from 'globals'

export default [
  {
    ignores: ['dist/**', 'node_modules/**', 'src/generated/**', '.vite-ssg-temp/**'],
  },
  // Vue SFCs still require ESLint's template-aware parser and rules.
  { ...js.configs.recommended, files: ['**/*.vue'] },
  ...tseslint.configs.recommended.map(config => ({ ...config, files: ['**/*.vue'] })),
  {
    files: ['**/*.ts'],
    languageOptions: { parser: tseslint.parser },
  },
  ...pluginVue.configs['flat/recommended'],
  unocss.configs.flat,
  {
    files: ['**/*.{ts,vue}'],
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.es2023,
      },
      parserOptions: {
        parser: tseslint.parser,
        extraFileExtensions: ['.vue'],
      },
    },
    rules: {
      'vue/multi-word-component-names': 'off',
      'vue/max-attributes-per-line': 'off',
      'vue/singleline-html-element-content-newline': 'off',
      'vue/html-self-closing': ['warn', {
        html: { void: 'any', normal: 'never', component: 'always' },
      }],
      'vue/no-restricted-block': ['error', {
        element: 'style',
        message: '請使用 UnoCSS utility classes 或在 uno.config.ts 定義 shortcuts，不要在元件內自行撰寫 <style>。',
      }],
      'unocss/order': 'warn',
      'unocss/order-attributify': 'off',
    },
  },
  {
    files: ['**/*.vue'],
    rules: {
      'no-irregular-whitespace': ['error', { skipStrings: true, skipTemplates: true }],
    },
  },
]
