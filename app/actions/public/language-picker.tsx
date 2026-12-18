import type { Handle } from 'remix/component'
import { clientEntry, css, on } from 'remix/component'

import {
  getMessages,
  LANGUAGE_META,
  LANGUAGES,
  setLanguagePreference,
  type Language,
} from '../../i18n.ts'
import { pickerGroupStyle, pickerOptionStyle } from '../../ui/picker.tsx'
import { Tooltip } from '../../ui/tooltip.tsx'

const glyphs: Record<Language, string> = { en: 'EN', fa: 'فا' }

export const LanguagePicker = clientEntry(
  import.meta.url,
  function LanguagePicker(handle: Handle<{ language: Language }>) {
    return () => {
      let current = handle.props.language
      let messages = getMessages(current)

      return (
        <div role="group" aria-label={messages.languageGroup} mix={pickerGroupStyle}>
          {LANGUAGES.map((language) => {
            let meta = LANGUAGE_META[language]
            return (
              <Tooltip key={language} label={meta.nativeName} lang={meta.locale}>
                <button
                  type="button"
                  lang={meta.locale}
                  dir={meta.dir}
                  aria-label={meta.nativeName}
                  aria-pressed={current === language}
                  mix={[
                    on('click', () => {
                      if (current === language) return
                      setLanguagePreference(language)
                      // Text is server-rendered, so reload to render the chosen language.
                      window.location.reload()
                    }),
                    pickerOptionStyle,
                    glyphStyle,
                  ]}
                >
                  <span aria-hidden="true">{glyphs[language]}</span>
                </button>
              </Tooltip>
            )
          })}
        </div>
      )
    }
  },
)

const glyphStyle = css({
  fontSize: '11px',
  fontWeight: 700,
  lineHeight: 1,
})
