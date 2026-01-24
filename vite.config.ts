/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import { devtools } from '@tanstack/devtools-vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import viteTsConfigPaths from 'vite-tsconfig-paths'
import tailwindcss from '@tailwindcss/vite'
import { nitro } from 'nitro/vite'

// Shared handler to suppress "use client" directive warnings
const suppressUseClientWarnings = (
  warning: { code?: string; message: string },
  warn: (warning: string | { code?: string; message: string }) => void,
) => {
  if (
    warning.code === 'MODULE_LEVEL_DIRECTIVE' &&
    warning.message.includes('"use client"')
  ) {
    return
  }
  warn(warning)
}

const config = defineConfig({
  plugins: [
    devtools(),
    nitro({
      rollupConfig: {
        onwarn: suppressUseClientWarnings,
      },
    }),
    // this is the plugin that enables path aliases
    viteTsConfigPaths({
      projects: ['./tsconfig.json'],
    }),
    tailwindcss(),
    tanstackStart(),
    viteReact(),
  ],
  build: {
    rollupOptions: {
      onwarn: suppressUseClientWarnings,
    },
  },
  test: {
    passWithNoTests: true,
    exclude: [
      '**/node_modules/**',
      '**/dist/**',
      'src/components/ui/**',
      'src/components/ai-elements/**',
    ],
  },
})

export default config
