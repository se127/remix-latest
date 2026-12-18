import { localizeDigits, type Language } from '../i18n.ts'

function documentLanguage(): Language {
  return document.documentElement.lang.toLowerCase().startsWith('fa') ? 'fa' : 'en'
}

function localizeInput(input: HTMLInputElement): void {
  let next = localizeDigits(input.value, documentLanguage())
  if (next === input.value) return

  let start = input.selectionStart
  let end = input.selectionEnd
  let direction = input.selectionDirection
  input.value = next
  if (start !== null && end !== null) {
    if (direction) input.setSelectionRange(start, end, direction)
    else input.setSelectionRange(start, end)
  }
}

let initialized = false

export function initLocalizedDigitInputs(): void {
  if (initialized || typeof document === 'undefined') return
  initialized = true

  document.addEventListener('input', (event) => {
    let target = event.target
    if (!(target instanceof HTMLInputElement)) return
    if (target.type !== 'text' && target.type !== 'search') return
    localizeInput(target)
  })
}
