import * as s from 'remix/data-schema'
import * as checks from 'remix/data-schema/checks'
import * as f from 'remix/data-schema/form-data'

import { getMessages, normalizeDigits, type Language } from '../../i18n.ts'

const todoTitle = s
  .string()
  .transform((value) => normalizeDigits(value.trim()))
  .pipe(checks.minLength(1), checks.maxLength(200))

export const todoForm = f.object({
  title: f.field(todoTitle),
})

export function readTitle(formData: FormData): string {
  let value = formData.get('title')
  return typeof value === 'string' ? value : ''
}

/** The schema only rejects empty or oversized titles, so map those to localized copy. */
export function todoErrorMessage(language: Language, formData: FormData): string {
  let messages = getMessages(language)
  let title = readTitle(formData).trim()
  if (title.length === 0) return messages.errorRequired
  if (title.length > 200) return messages.errorTooLong
  return messages.errorRequired
}
