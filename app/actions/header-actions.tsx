import type { Handle } from 'remix/component'
import { css } from 'remix/component'

import type { Language } from '../i18n.ts'
import { LanguagePicker } from './public/language-picker.tsx'
import { ThemePicker } from './public/theme-picker.tsx'

export function HeaderActions(handle: Handle<{ language: Language }>) {
  return () => (
    <div mix={actionsStyle}>
      <ThemePicker language={handle.props.language} />
      <LanguagePicker language={handle.props.language} />
    </div>
  )
}

const actionsStyle = css({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  flexShrink: 0,
})
