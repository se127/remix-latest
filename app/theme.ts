export const THEME_STORAGE_KEY = 'theme'
export const THEME_COOKIE_NAME = 'theme'

export const THEME_PREFERENCES = ['light', 'dark', 'system'] as const
export type ThemePreference = (typeof THEME_PREFERENCES)[number]

export function parseThemePreference(value: unknown): ThemePreference {
  return value === 'light' || value === 'dark' || value === 'system' ? value : 'system'
}

export function parseThemeCookie(cookieHeader: string | null): ThemePreference {
  if (!cookieHeader) return 'system'

  for (let part of cookieHeader.split(';')) {
    let separator = part.indexOf('=')
    if (separator === -1) continue
    if (part.slice(0, separator).trim() !== THEME_COOKIE_NAME) continue
    return parseThemePreference(part.slice(separator + 1).trim())
  }

  return 'system'
}

/** Browser only. Falls back to the server-rendered preference when storage is blocked or empty. */
export function readThemePreference(): ThemePreference {
  try {
    let stored = window.localStorage.getItem(THEME_STORAGE_KEY)
    if (stored !== null) return parseThemePreference(stored)
  } catch {}
  return parseThemePreference(document.documentElement.dataset.theme)
}

/** Browser only. The CSS color-scheme rules resolve `system` against the OS setting. */
export function applyThemePreference(preference: ThemePreference): void {
  document.documentElement.dataset.theme = preference
}

/** Browser only. Keeps localStorage, the cookie used for SSR, and the page attribute in sync. */
export function setThemePreference(preference: ThemePreference): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, preference)
  } catch {}
  try {
    document.cookie = `${THEME_COOKIE_NAME}=${preference}; path=/; max-age=31536000; samesite=lax`
  } catch {}
  applyThemePreference(preference)
}