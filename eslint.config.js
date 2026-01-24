//  @ts-check

import { tanstackConfig } from '@tanstack/eslint-config'
import eslintConfigPrettier from 'eslint-config-prettier'
import convexPlugin from '@convex-dev/eslint-plugin'

export default [
  {
    ignores: [
      'convex/_generated/**',
      '.output/**',
      '*.config.js',
      'src/components/ai-elements/**',
      'src/components/ui/**',
      'docs/.vitepress/**',
    ],
  },
  ...tanstackConfig,
  ...convexPlugin.configs.recommended,
  eslintConfigPrettier,
]
