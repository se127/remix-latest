import type { Handle, RemixNode } from 'remix/component'
import { ImportMap } from 'remix/component/server'
import { getContext } from 'remix/middleware/async-context'

import { getScriptEntry } from '../assets.ts'
import { LANGUAGE_META, parseLanguageCookie } from '../i18n.ts'
import { parseThemeCookie } from '../theme.ts'
import { scrollAreaInitScript } from './scroll-area-script.ts'
import { themeInitScript } from './theme-script.ts'

export interface DocumentProps {
  children?: RemixNode
  head?: RemixNode
  title?: string
}

const DEFAULT_TITLE = readAppDisplayName('Remix%20Latest')

export function Document(handle: Handle<DocumentProps>) {
  return () => {
    let { children, head, title = DEFAULT_TITLE } = handle.props
    let { href, importMap, preloads } = getScriptEntry()
    let cookies = getContext().request.headers.get('cookie')
    let theme = parseThemeCookie(cookies)
    let languageMeta = LANGUAGE_META[parseLanguageCookie(cookies)]

    return (
      <html
        lang={languageMeta.locale}
        dir={languageMeta.dir}
        data-theme={theme}
        data-rmx-preserve-attrs="data-theme data-scroll-areas"
      >
        <head>
          <meta charSet="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <meta name="color-scheme" content="light dark" />
          <script>{themeInitScript}</script>
          <script>{scrollAreaInitScript}</script>
          <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
          <link rel="stylesheet" href="/app.css" />
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
          <link
            rel="stylesheet"
            href="https://fonts.googleapis.com/css2?family=Inter:wght@400..700&display=swap"
          />
          <title>{title}</title>
          {head}
          <ImportMap value={importMap} />
          {preloads.map((preloadHref) => (
            <link key={preloadHref} rel="modulepreload" href={preloadHref} />
          ))}
          <script type="module" src={href}></script>
        </head>
        <body>{children}</body>
      </html>
    )
  }
}

function readAppDisplayName(value: string): string {
  return value.startsWith('%%') ? 'Remix App' : decodeURIComponent(value)
}
