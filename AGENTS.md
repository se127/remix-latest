# Remix Latest Agent Guide

This app was scaffolded with `remix new`. Use these conventions when continuing to build it out.

## Commands

```sh
bun install
bun run dev
bun run hmr
bun run start
bun run test
bun run typecheck
```

Use `bun run hmr` for live server and browser updates; `bun run dev` only watches and restarts the server. `bun run start` runs in production mode without a separate build step.

## Building Features

Refer to `./.agents/skills/remix/SKILL.md` for the full Remix mental model and how to find guides and API READMEs through `node_modules/remix/INDEX.md`.

### Farsi Copy

- Write Farsi strings with real spaces, never zero-width non-joiners (U+200C): `انجام شده`, not `انجام‌شده`.

### Interactive Components

- Wrap browser-hydrated components in `clientEntry(import.meta.url, Component)` inside `app/**/public/*.tsx` (props passed from SSR must be JSON-serializable).
- A component's setup function runs once per instance and returns a render function. Store state in setup locals, mutate them, and call `handle.update()` to re-render; read changing props from `handle.props`.
- Event handlers use `mix={on('click', async (event, signal) => ...)}`. The handler `signal` aborts automatically on re-entry or unmount — pass `{ signal }` to `fetch()` and check `if (signal.aborted) return`.
- Schedule mount or post-commit browser work with `handle.queueTask((signal) => ...)`.

## App Layout

- `app/routes.ts` defines the shared route contract used by server and browser modules for type-safe hrefs
- `app/router.ts` wires routes to controllers and installs the standard Remix component renderer used by actions
- `app/actions/controller.tsx` renders the todo list at `/` and serves assets; nested todo routes live in `app/actions/todos/controller.tsx`
- `app/actions/document.tsx` renders the shared HTML shell (`<ImportMap>`, preloads, browser entry script) — keep and reuse across pages
- `app/actions/public/entry.ts` boots the browser hydration runtime — keep it; put browser-hydrated components under `app/**/public/`
- `app/actions/home-page.tsx` renders the list page; `app/actions/todos/edit-page.tsx` renders the edit page
- `app/actions/todos/todo-list.tsx` and `todo-item.tsx` render the list and its items
- `app/actions/public/theme-picker.tsx` and `language-picker.tsx` hydrate the theme and language pickers; `app/actions/header-actions.tsx` composes them in the header
- `app/actions/theme-script.ts` and `app/actions/scroll-area-script.ts` run the no-flash theme and scrollbar bootstraps in `<head>`
- `app/theme.ts` holds shared theme preference helpers; `app/i18n.ts` holds language helpers and all English/Farsi copy; keep browser-only calls inside tasks or event handlers
- `app/ui/` holds shadcn-inspired Remix component primitives; `app/ui/icon.tsx` and `icons.ts` wrap the Lucide icons, and `public/app.css` holds the theme tokens, Inter typography, and the Arabic-only self-hosted Vazirmatn face
- `app/data/todos.ts`, `app/db.ts`, and `db/migrations/` define, query, and migrate the SQLite `todos` table
- `app/actions/controller.test.ts` covers the todo routes; `app/browser-boundary.test.ts` covers the asset allowlist, theme/language bootstrap, and icon defaults; `app/theme.test.ts` and `app/i18n.test.ts` cover preference parsing and copy
- `app/assets.ts` owns the server-side asset pipeline and its browser allowlist; keep server modules out of `allowFiles`
- Root `public/` contains static files served unchanged from the app root
