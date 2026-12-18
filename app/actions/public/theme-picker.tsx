import type { Handle } from 'remix/component'
import { clientEntry } from 'remix/component'
import type { IconNode } from 'lucide'

import { getMessages, type Language } from '../../i18n.ts'
import {
  applyThemePreference,
  readThemePreference,
  setThemePreference,
  type ThemePreference,
} from '../../theme.ts'
import { resolvedThemePreference, runThemeTransition } from '../../theme-transition.ts'
import { DropdownMenu, type DropdownMenuItem } from '../../ui/dropdown-menu.tsx'
import { Monitor, Moon, Sun } from '../../ui/icons.ts'

const icons: Record<ThemePreference, IconNode> = {
  light: Sun,
  dark: Moon,
  system: Monitor,
}

export const ThemePicker = clientEntry(
  import.meta.url,
  function ThemePicker(handle: Handle<{ language: Language }>) {
    let preference: ThemePreference = 'system'

    handle.queueTask(() => {
      if (handle.signal.aborted) return

      preference = readThemePreference()
      applyThemePreference(preference)
      handle.update()
    })

    return () => {
      let { themeOption, themeGroup, changeTheme } = getMessages(handle.props.language)

      let items: DropdownMenuItem[] = (Object.keys(icons) as ThemePreference[]).map((value) => ({
        value,
        label: themeOption[value],
        icon: icons[value],
      }))

      return (
        <DropdownMenu
          label={themeGroup}
          tooltip={changeTheme}
          value={preference}
          items={items}
          onSelect={(value, origin) => {
            let previous = preference
            let next = value as ThemePreference
            preference = next

            let apply = async () => {
              setThemePreference(next)
              await handle.update()
            }

            if (resolvedThemePreference(previous) === resolvedThemePreference(next)) {
              void apply()
              return
            }
            runThemeTransition(origin, apply)
          }}
        />
      )
    }
  },
)
