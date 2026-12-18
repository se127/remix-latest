import { createAssetServer, type ScriptEntry } from 'remix/assets'
import { componentHmr } from 'remix/component-hmr/assets'
import { getContext } from 'remix/middleware/async-context'
import { createContextKey, type Middleware } from 'remix/router'

const rootDir = process.cwd()
const nodeEnv = process.env.NODE_ENV ?? 'development'
const isDevelopment = nodeEnv === 'development'
const isProduction = nodeEnv === 'production'
const isHmr = Boolean(isDevelopment && process.env.REMIX_BUN_HMR)

export const assets = createAssetServer({
  basePath: '/assets',
  rootDir,

  allowFiles: [
    'app/i18n.ts',
    'app/routes.ts',
    'app/theme.ts',
    'app/theme-transition.ts',
    'app/ui/button.tsx',
    'app/ui/digit-input-behavior.ts',
    'app/ui/dropdown-menu.tsx',
    'app/ui/icon.tsx',
    'app/ui/icons.ts',
    'app/ui/scroll-area-behavior.ts',
    'app/ui/tooltip.tsx',
    'app/ui/tooltip-position.ts',
    'app/**/public/**',
  ],
  allowPackages: ['remix', 'lucide'],
  denyFiles: ['app/**/*.test.*'],
  sourceMaps: isDevelopment ? 'external' : undefined,
  minify: !isDevelopment,
  fingerprint: isProduction,
  watch: isDevelopment,
  hmr: isHmr
    ? {
        channel: async () => (await import('remix/bun-hmr/runtime')).createBrowserHmrChannel(),
        moduleImporter: 'remix/multiple-import-maps-polyfill',
      }
    : undefined,
  scripts: { loaders: isHmr ? [componentHmr()] : undefined },
})

const entry = 'app/actions/public/entry.ts'
const scriptEntryKey = createContextKey<ScriptEntry>()

export function loadScriptEntry(): Middleware<{ key: typeof scriptEntryKey; value: ScriptEntry }> {
  return async (context, next) => {
    context.set(scriptEntryKey, await assets.getScriptEntry(entry))
    return next()
  }
}

export function getScriptEntry(): ScriptEntry {
  return getContext().get(scriptEntryKey)
}
