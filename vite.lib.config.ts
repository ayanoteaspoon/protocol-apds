import path from 'node:path'
import { copyFileSync, readFileSync } from 'node:fs'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import dts from 'vite-plugin-dts'
import { build, defineConfig, type Plugin } from 'vite'

const pkg = JSON.parse(readFileSync(path.resolve(__dirname, 'package.json'), 'utf-8')) as {
  dependencies?: Record<string, string>
  peerDependencies?: Record<string, string>
}

const externalDeps = [
  ...Object.keys(pkg.dependencies ?? {}),
  ...Object.keys(pkg.peerDependencies ?? {}),
]

function isExternal(id: string): boolean {
  if (id === 'react' || id === 'react-dom' || id.startsWith('react/') || id.startsWith('react-dom/')) {
    return true
  }
  return externalDeps.some((dep) => id === dep || id.startsWith(`${dep}/`))
}

/**
 * Strip side-effect CSS imports from preserved JS modules (e.g. calendar.css,
 * rating.css). All library CSS is compiled into `dist-lib/styles.css` so JS
 * modules remain pure, side-effect-free ESM for optimal tree-shaking.
 */
function stripLibCssImports(): Plugin {
  const sideEffectCssRe = /^\s*import\s+['"][^'"]+\.css['"]\s*;?\s*$/gm
  return {
    name: 'protocol-apds:strip-lib-css-imports',
    enforce: 'pre',
    transform(code, id) {
      if (!/\.(tsx?|jsx?)$/.test(id) || !code.includes('.css')) return null
      const next = code.replace(sideEffectCssRe, '')
      if (next === code) return null
      return { code: next, map: null }
    },
  }
}

/**
 * Emit `dist-lib/styles.css` (compiled Tailwind + self-hosted fonts + component
 * CSS) and copy the uncompiled `theme.css` (@theme bridge) and `icons-cdn.css`
 * stylesheets verbatim.
 */
function emitLibraryStyles(): Plugin {
  const outDir = path.resolve(__dirname, 'dist-lib')
  return {
    name: 'protocol-apds:emit-lib-styles',
    async closeBundle() {
      await build({
        configFile: false,
        logLevel: 'warn',
        plugins: [
          tailwindcss(),
          {
            name: 'protocol-apds:drop-css-entry-chunk',
            generateBundle(_options, bundle) {
              for (const [fileName, item] of Object.entries(bundle)) {
                if (item.type === 'chunk') {
                  delete bundle[fileName]
                }
              }
            },
          },
        ],
        build: {
          outDir,
          emptyOutDir: false,
          copyPublicDir: false,
          assetsInlineLimit: Number.MAX_SAFE_INTEGER,
          rollupOptions: {
            input: path.resolve(__dirname, 'src/styles/lib.css'),
            output: {
              assetFileNames: (assetInfo) => {
                if (assetInfo.names?.some((n) => n.endsWith('.css'))) return 'styles.css'
                return 'assets/[name]-[hash][extname]'
              },
            },
          },
        },
      })

      copyFileSync(path.resolve(__dirname, 'src/theme.css'), path.join(outDir, 'theme.css'))
      copyFileSync(path.resolve(__dirname, 'src/styles/icons-cdn.css'), path.join(outDir, 'icons-cdn.css'))
    },
  }
}

export default defineConfig({
  plugins: [
    stripLibCssImports(),
    react(),
    dts({
      tsconfigPath: './tsconfig.lib.json',
      outDir: 'dist-lib',
      rollupTypes: false,
      exclude: ['**/*.test.ts', '**/*.test.tsx', '**/__tests__/**'],
    }),
    emitLibraryStyles(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    outDir: 'dist-lib',
    emptyOutDir: true,
    copyPublicDir: false,
    target: 'es2022',
    minify: false,
    lib: {
      entry: {
        'entries/composition': path.resolve(__dirname, 'src/entries/composition.ts'),
        index: path.resolve(__dirname, 'src/index.ts'),
        'entries/charts': path.resolve(__dirname, 'src/entries/charts.ts'),
        'entries/data-table': path.resolve(__dirname, 'src/entries/data-table.ts'),
        'entries/date-picker': path.resolve(__dirname, 'src/entries/date-picker.ts'),
        'entries/form': path.resolve(__dirname, 'src/entries/form.ts'),
      },
      formats: ['es'],
    },
    rollupOptions: {
      external: isExternal,
      output: {
        preserveModules: true,
        preserveModulesRoot: 'src',
        hoistTransitiveImports: false,
        entryFileNames: '[name].js',
        chunkFileNames: '[name].js',
      },
    },
  },
})
