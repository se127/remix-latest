# Remix Latest

A server-rendered todo app built with Remix 3 and SQLite.

- List, add, edit, complete, and delete todos.
- Native HTML forms, so the app works without JavaScript; the Remix browser runtime enhances navigation when it loads.
- Todos are stored in SQLite through `remix/data-table`.
- shadcn-inspired UI primitives built for Remix 3 components, with the shadcn neutral theme tokens and Inter as the default font.
- Light, dark, and system themes, plus Lucide icons at a default `1.5` stroke width.
- English and Farsi (`lang="fa-IR"`, `dir="rtl"`) UI with a language picker. Farsi text uses Vazirmatn, and counts use `Intl.NumberFormat` so numbers match the active language.

## Layout

- `app/routes.ts` defines the typed route contract.
- `app/actions/controller.tsx` renders the todo list at `/` and serves assets.
- `app/actions/home-page.tsx` and `app/actions/todos/edit-page.tsx` render the pages.
- `app/actions/todos/controller.tsx` implements create, edit, toggle, and delete.
- `app/actions/todos/todo-list.tsx` and `todo-item.tsx` render the list and its items.
- `app/actions/todos/schema.ts` validates submitted titles.
- `app/data/todos.ts` describes the `todos` table and owns its queries.
- `app/actions/document.tsx` renders the HTML shell, sets the cookie-backed `lang`, `dir`, and `data-theme` attributes, and runs the theme and scrollbar bootstrap scripts before the stylesheet.
- `app/actions/theme-script.ts` and `app/actions/scroll-area-script.ts` build the inline head scripts used to avoid a first-paint flash.
- `app/actions/header-actions.tsx` renders the theme and language pickers together in the page header.
- `app/actions/public/theme-picker.tsx` hydrates the light/dark/system picker; `app/actions/public/language-picker.tsx` hydrates the English/Farsi picker.
- `app/theme.ts` holds the shared theme preference parsing, cookie parsing, storage, and document-attribute helpers.
- `app/i18n.ts` holds language metadata, cookie/storage helpers, and all UI copy for English and Farsi.
- `app/theme-transition.ts` runs the circular View Transition reveal from the clicked picker button.
- `app/ui/` contains shadcn-inspired `Button`, `Card`, `Input`, `Field`, `Alert`, `Badge`, `Empty`, `ScrollArea`, `Tooltip`, picker, and page primitives.
- `app/ui/icon.tsx` renders Lucide icon nodes with `stroke-width="1.5"`; `app/ui/icons.ts` re-exports the icons the app uses.
- `app/ui/tooltip-position.ts` keeps tooltips inside the viewport by flipping and shifting them.
- `app/db.ts` opens SQLite and runs migrations.
- `db/migrations/` contains the SQL migrations.
- `public/app.css` defines the shadcn theme tokens, dark mode values, and base typography.
- Root `public/` contains static files served unchanged from the app root.

## UI

shadcn/ui does not ship components for the Remix 3 component runtime, so `app/ui/` follows its component structure and visual language instead of importing React components. Semantic tokens such as `--background`, `--primary`, `--muted-foreground`, `--border`, and `--ring` live in `public/app.css`.

The root `data-theme` attribute holds the preference: `light`, `dark`, or `system`. CSS `light-dark()` tokens and `color-scheme` resolve the actual colors, including following OS changes for `system`. A small inline script in `app/actions/document.tsx` reconciles localStorage before the stylesheet loads, so the first paint already uses the right theme and direct loads do not flash.

The picker stores the preference in localStorage and a `theme` cookie. The server reads that cookie to render `data-theme` on every page response, so client-side navigation keeps the theme instead of reconciling it away. When a click changes the resolved light/dark appearance, a View Transition reveals the new theme as a circle expanding from the clicked button; reduced-motion users get an instant switch.

The language picker uses the same icon-button group with tooltips for `English` and `فارسی`. The choice is stored in localStorage and a `lang` cookie; the server renders `lang="en" dir="ltr"` or `lang="fa-IR" dir="rtl"` and all copy, titles, tooltips, aria labels, validation errors, and 404 messages in that language. Counts use `Intl.NumberFormat` (Persian digits for Farsi, Latin digits for English), and every digit rendered in text, titles, or inputs is localized; stored titles are normalized to ASCII digits so switching languages stays consistent. Switching languages reloads the page; Remix treats that as an in-place frame reload, so `data-rmx-preserve-attrs` keeps the scrollbar's enhanced state across it.

Icons come from Lucide. Import them through `app/ui/icons.ts`, which points at individual icon modules so the browser does not preload the whole Lucide barrel. The shared `Icon` component sets the default stroke width to `1.5`.

The home page fits the viewport height: only the `ScrollArea` around the todo list scrolls when there are many tasks, and spacing compacts below 480px height so short windows still avoid scrolling the page. Its overlay scrollbar fades in on hover or focus, never changes the list width, and is draggable by pointer or touch and operable from the keyboard (arrows, Page Up/Down, Home/End). An inline head script sets the enhanced-scrollbar flag before the stylesheet loads, so the native scrollbar never flashes on first paint; without JavaScript the flag is never set and the native scrollbar stays visible. Tooltips use a short open delay (with touch long-press), point at their trigger with an arrow, flip or shift to stay inside the viewport, and set `aria-describedby` on their trigger when opened. Fades are disabled for reduced motion, and the new-task input is focused on load and after adding a todo.

Inter is loaded from Google Fonts in `app/actions/document.tsx`. Vazirmatn is self-hosted in `public/fonts/vazirmatn-arabic.woff2` with an Arabic-only `unicode-range`, so English pages use Inter with Vazirmatn as the fallback for Persian text, and Farsi pages use Vazirmatn with Inter as the fallback for Latin text. A tiny `public/fonts/vazirmatn-punctuation.woff2` face covers Persian punctuation outside the Arabic block (`«»…“”‘’–—`) so it stays in Vazirmatn on Farsi pages.

## Known limitations

- Not yet tested on a real iPhone/Safari or with a real screen reader. Touch scrollbar dragging, long-press tooltips, and reduced-motion fades were verified with synthetic events and generated CSS only.
- Below about 264px viewport height (for example a phone in landscape with the keyboard open), the page body can scroll as a fallback so the form is not cut off. Normal heights keep the body fixed and scroll only the list.

## Browser Boundary

Only explicitly allowlisted files can be requested through `/assets`: `app/routes.ts`, `app/i18n.ts`, `app/theme.ts`, `app/theme-transition.ts`, `app/ui/button.tsx`, `app/ui/icon.tsx`, `app/ui/icons.ts`, `app/ui/picker.tsx`, `app/ui/scroll-area-behavior.ts`, `app/ui/tooltip.tsx`, `app/ui/tooltip-position.ts`, and `app/**/public/**`, plus the `remix` and `lucide` packages. The SQLite module, migrations, data access, controllers, head scripts, document shell, and server entry are not browser-reachable.

`app/browser-boundary.test.ts` checks the asset allowlist, server-only HTML details, the head-script ordering, the picker markup, the language attributes, and the `1.5` icon stroke width. `app/actions/controller.test.ts` covers the todo routes, `app/theme.test.ts` covers theme preference parsing, `app/i18n.test.ts` covers language parsing and localized copy, `app/tooltip-position.test.ts` covers tooltip placement and delay, and `app/scroll-area-behavior.test.ts` covers scrollbar sizing, dragging, and keyboard scrolling.

## Database

Migrations run automatically before the server starts. The database is `db/todos.sqlite` by default; set `TODOS_DB` to use a different file, for example `TODOS_DB=:memory:` in tests.

## Commands

```sh
bun install
bun run dev
bun run start
bun run test
bun run typecheck
```