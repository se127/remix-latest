import type { Handle } from 'remix/component'
import { clientEntry } from 'remix/component'

import {
  getMessages,
  LANGUAGE_META,
  LANGUAGES,
  setLanguagePreference,
  type Language,
} from '../../i18n.ts'
import { DropdownMenu, type DropdownMenuItem } from '../../ui/dropdown-menu.tsx'

const glyphs: Record<Language, string> = { en: 'E', fa: 'ف' }

export const LanguagePicker = clientEntry(
  import.meta.url,
  function LanguagePicker(handle: Handle<{ language: Language }>) {
    return () => {
      let current = handle.props.language
      let messages = getMessages(current)

      let items: DropdownMenuItem[] = LANGUAGES.map((language) => {
        let meta = LANGUAGE_META[language]
        return {
          value: language,
          label: meta.nativeName,
          icon: glyphs[language],
          lang: meta.locale,
          dir: meta.dir,
        }
      })

      return (
        <DropdownMenu
          label={messages.languageGroup}
          tooltip={messages.changeLanguage}
          value={current}
          items={items}
          onSelect={(language) => {
            if (language === current) return
            setLanguagePreference(language as Language)
            // Text is server-rendered, so reload to render the chosen language.
            window.location.reload()
          }}
        />
      )
    }
  },
)
