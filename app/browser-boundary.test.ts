import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'

process.env.TODOS_DB = ':memory:'

const { migrateDatabase } = await import('./db.ts')
const { router } = await import('./router.ts')
const { routes } = await import('./routes.ts')

await migrateDatabase()

const origin = 'http://127.0.0.1'

describe('browser boundary', () => {
  it('serves only allowlisted client assets', async () => {
    for (let path of [
      '/assets/app/ui/button.tsx',
      '/assets/app/ui/digit-input-behavior.ts',
      '/assets/app/ui/dropdown-menu.tsx',
      '/assets/app/ui/icon.tsx',
      '/assets/app/ui/icons.ts',
      '/assets/app/ui/scroll-area-behavior.ts',
      '/assets/app/ui/tooltip.tsx',
      '/assets/app/ui/tooltip-position.ts',
      '/assets/app/i18n.ts',
      '/assets/app/theme.ts',
      '/assets/app/theme-transition.ts',
      '/assets/app/actions/public/language-picker.tsx',
      '/assets/app/actions/public/theme-picker.tsx',
    ]) {
      let response = await router.fetch(new Request(new URL(path, origin)))
      assert.equal(response.status, 200, `${path} should be browser-reachable`)
    }

    for (let path of [
      '/assets/app/ui/card.tsx',
      '/assets/app/ui/scroll-area.tsx',
      '/assets/app/db.ts',
      '/assets/app/data/todos.ts',
      '/assets/app/actions/todos/controller.tsx',
      '/assets/app/actions/theme-script.ts',
      '/assets/app/actions/scroll-area-script.ts',
      '/assets/app/actions/document.tsx',
      '/assets/server.ts',
      '/db/todos.sqlite',
    ]) {
      let response = await router.fetch(new Request(new URL(path, origin)))
      assert.equal(response.status, 404, `${path} must not be served to the browser`)
    }
  })

  it('does not include server-only details in rendered HTML', async () => {
    let response = await router.fetch(new Request(new URL(routes.home.href(), origin)))
    let html = await response.text()

    for (let detail of [
      'todos.sqlite',
      'createSqliteDatabase',
      'TODOS_DB',
      'process.env',
      'node:sqlite',
      'bun:sqlite',
    ]) {
      assert.ok(!html.includes(detail), `${detail} leaked into rendered HTML`)
    }
  })

  it('hides the native scrollbar from the head script before the first paint', async () => {
    let response = await router.fetch(new Request(new URL(routes.home.href(), origin)))
    let html = await response.text()
    let areaTag = html.match(/<div[^>]*data-scroll-area="true"[^>]*>/)?.[0]

    assert.ok(areaTag, 'scroll area should be server-rendered')
    assert.ok(
      !areaTag.includes('data-scroll-area-enhanced'),
      'the server markup must not hide the native scrollbar on its own',
    )

    let scriptAt = html.indexOf('dataset.scrollAreas')
    let stylesheetAt = html.indexOf('/app.css')
    assert.ok(scriptAt >= 0, 'scrollbar init script is missing')
    assert.ok(stylesheetAt >= 0, 'stylesheet link is missing')
    assert.ok(scriptAt < stylesheetAt, 'scrollbar init script must run before the stylesheet')
    assert.match(
      html,
      /data-rmx-preserve-attrs="[^"]*data-scroll-areas/,
      'soft reloads must keep the enhanced scrollbar attribute',
    )
  })
})

describe('theme bootstrap', () => {
  it('renders the stored preference and runs the init script before the stylesheet', async () => {
    let response = await router.fetch(new Request(new URL(routes.home.href(), origin)))
    let html = await response.text()

    assert.ok(html.includes('data-theme="system"'), 'default theme should be system')
    let scriptAt = html.indexOf('localStorage.getItem')
    let stylesheetAt = html.indexOf('/app.css')
    assert.ok(scriptAt >= 0, 'theme init script is missing')
    assert.ok(scriptAt < stylesheetAt, 'theme init script must run before the stylesheet')

    let darkResponse = await router.fetch(
      new Request(new URL(routes.home.href(), origin), { headers: { Cookie: 'theme=dark' } }),
    )
    let darkHtml = await darkResponse.text()
    assert.ok(darkHtml.includes('data-theme="dark"'), 'server should render the cookie preference')
    assert.ok(!darkHtml.includes('data-theme="system"'), 'cookie preference should replace the default')
  })

  it('renders the picker and Lucide icons at stroke width 1.5', async () => {
    let response = await router.fetch(new Request(new URL(routes.home.href(), origin)))
    let html = await response.text()

    assert.ok(html.includes('aria-label="Change theme"'), 'theme picker control is missing')
    assert.ok(html.includes('aria-label="Change language"'), 'language picker control is missing')
    assert.ok(html.includes('aria-haspopup="menu"'), 'pickers should open a dropdown menu')

    assert.ok(html.includes('stroke-width="1.5"'), 'icons should default to stroke width 1.5')
    assert.ok(!html.includes('iconsAndAliases'), 'the Lucide barrel must not reach the browser')
  })
})

describe('language bootstrap', () => {
  it('renders English by default with both picker controls', async () => {
    let response = await router.fetch(new Request(new URL(routes.home.href(), origin)))
    let html = await response.text()

    assert.match(html, /<html[^>]*lang="en"[^>]*dir="ltr"/)
    assert.ok(html.includes('aria-label="Change language"'), 'language picker control is missing')
    assert.ok(html.includes('aria-label="Change theme"'), 'theme picker control is missing')
  })

  it('renders Farsi and RTL from the language cookie', async () => {
    let response = await router.fetch(
      new Request(new URL(routes.home.href(), origin), { headers: { Cookie: 'lang=fa' } }),
    )
    let html = await response.text()

    assert.match(html, /<html[^>]*lang="fa-IR"[^>]*dir="rtl"/)
    assert.ok(html.includes('aria-label="تغییر زبان"'), 'localized language picker tooltip is missing')
    assert.ok(html.includes('aria-label="تغییر پوسته"'), 'localized theme picker tooltip is missing')
    assert.ok(html.includes('کارها'), 'localized page copy is missing')
    assert.ok(html.includes('lang="fa-IR" dir="rtl"'), 'document should be marked as Farsi')
    assert.ok(!html.includes('Your tasks'), 'English copy should not leak into the Farsi page')
    assert.ok(!html.includes('\u200c'), 'Farsi copy should use real spaces, not ZWNJ')
  })

  it('loads Inter and ships an Arabic-only Vazirmatn face', async () => {
    let response = await router.fetch(new Request(new URL(routes.home.href(), origin)))
    let html = await response.text()

    assert.ok(html.includes('family=Inter'), 'Inter should be loaded from Google Fonts')
    assert.ok(!html.includes('family=Vazirmatn'), 'Vazirmatn should be self-hosted')

    let css = await (await router.fetch(new Request(new URL('/app.css', origin)))).text()
    assert.ok(css.includes('/fonts/vazirmatn-arabic.woff2'), 'Vazirmatn font file is missing')
    assert.ok(css.includes('unicode-range'), 'the Vazirmatn face should limit itself to Arabic')
    assert.ok(!css.includes('U+0000-00FF'), 'the Vazirmatn face must not claim Latin glyphs')
    assert.ok(css.includes("'Inter', 'Vazirmatn'"), 'English should fall back from Inter to Vazirmatn')
    assert.ok(css.includes("'Vazirmatn', 'Inter'"), 'Farsi should fall back from Vazirmatn to Inter')
    assert.ok(
      css.includes('/fonts/vazirmatn-punctuation.woff2'),
      'Persian guillemets and quotes need a Vazirmatn face',
    )
  })
})