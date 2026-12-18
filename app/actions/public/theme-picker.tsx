import type { Handle } from 'remix/component'
import { clientEntry, on } from 'remix/component'
import type { IconNode } from 'lucide'

import { getMessages, type Language } from '../../i18n.ts'
import {
  applyThemePreference,
  readThemePreference,
  setThemePreference,
  type ThemePreference,
} from '../../theme.ts'
import { resolvedThemePreference, runThemeTransition } from '../../theme-transition.ts'
import { Icon } from '../../ui/icon.tsx'
import { Monitor, Moon, Sun } from '../../ui/icons.ts'
import { pickerGroupStyle, pickerOptionStyle } from '../../ui/picker.tsx'
import { Tooltip } from '../../ui/tooltip.tsx'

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
      let { themeOption, themeGroup } = getMessages(handle.props.language)

      return (
        <div role="group" aria-label={themeGroup} mix={pickerGroupStyle}>
          {(Object.keys(icons) as ThemePreference[]).map((value) => (
            <Tooltip key={value} label={themeOption[value].tooltip}>
              <button
                type="button"
                aria-label={themeOption[value].tooltip}
                aria-pressed={preference === value}
                mix={[
                  on('click', (event) => {
                    let previous = preference
                    let next = value
                    preference = next

                    let apply = async () => {
                      setThemePreference(next)
                      await handle.update()
                    }

                    if (resolvedThemePreference(previous) === resolvedThemePreference(next)) {
                      void apply()
                      return
                    }
                    runThemeTransition(event.currentTarget, apply)
                  }),
                  pickerOptionStyle,
                ]}
              >
                <Icon icon={icons[value]} />
              </button>
            </Tooltip>
          ))}
        </div>
      )
    }
  },
)