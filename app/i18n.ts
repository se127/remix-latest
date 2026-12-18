import type { ThemePreference } from './theme.ts'

export const LANGUAGES = ['en', 'fa'] as const
export type Language = (typeof LANGUAGES)[number]

export const LANGUAGE_STORAGE_KEY = 'lang'
export const LANGUAGE_COOKIE_NAME = 'lang'

export interface LanguageMeta {
  locale: string
  dir: 'ltr' | 'rtl'
  nativeName: string
}

export const LANGUAGE_META: Record<Language, LanguageMeta> = {
  en: { locale: 'en', dir: 'ltr', nativeName: 'English' },
  fa: { locale: 'fa-IR', dir: 'rtl', nativeName: 'فارسی' },
}

export function parseLanguage(value: unknown): Language {
  return value === 'en' || value === 'fa' ? value : 'en'
}

export function parseLanguageCookie(cookieHeader: string | null): Language {
  if (!cookieHeader) return 'en'

  for (let part of cookieHeader.split(';')) {
    let separator = part.indexOf('=')
    if (separator === -1) continue
    if (part.slice(0, separator).trim() !== LANGUAGE_COOKIE_NAME) continue
    return parseLanguage(part.slice(separator + 1).trim())
  }

  return 'en'
}

/** Browser only. Keeps localStorage, the cookie used for SSR, and the document attributes in sync. */
export function setLanguagePreference(language: Language): void {
  let meta = LANGUAGE_META[language]
  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language)
  } catch {}
  try {
    document.cookie = `${LANGUAGE_COOKIE_NAME}=${language}; path=/; max-age=31536000; samesite=lax`
  } catch {}
  document.documentElement.lang = meta.locale
  document.documentElement.dir = meta.dir
}

function formatNumber(language: Language, value: number): string {
  return new Intl.NumberFormat(LANGUAGE_META[language].locale).format(value)
}

const ASCII_DIGITS = '0123456789'
const LOCALE_DIGITS: Record<Language, string> = {
  en: ASCII_DIGITS,
  fa: '۰۱۲۳۴۵۶۷۸۹',
}
const OTHER_DIGITS = ['٠١٢٣٤٥٦٧٨٩']

/** Converts Persian/Arabic-Indic digits to ASCII so stored titles have one canonical form. */
export function normalizeDigits(text: string): string {
  return Array.from(text, (char) => {
    let index = ASCII_DIGITS.indexOf(char)
    if (index !== -1) return char
    let persian = LOCALE_DIGITS.fa.indexOf(char)
    if (persian !== -1) return ASCII_DIGITS[persian]
    for (let digits of OTHER_DIGITS) {
      let other = digits.indexOf(char)
      if (other !== -1) return ASCII_DIGITS[other]
    }
    return char
  }).join('')
}

/** Renders every digit in free-form text (titles, inputs) in the active language's digits. */
export function localizeDigits(text: string, language: Language): string {
  let digits = LOCALE_DIGITS[language]
  return Array.from(normalizeDigits(text), (char) => {
    let index = ASCII_DIGITS.indexOf(char)
    return index === -1 ? char : digits[index]
  }).join('')
}

export interface Messages {
  documentTitle: string
  editDocumentTitle: string
  homeTitle: string
  homeDescription: string
  yourTasks: string
  noTasksYet: string
  completedOf: (completed: number, total: number) => string
  doneBadge: (completed: number, total: number) => string
  newTaskLabel: string
  newTaskPlaceholder: string
  add: string
  listRegionLabel: string
  emptyTitle: string
  emptyDescription: string
  markActive: (title: string) => string
  markComplete: (title: string) => string
  markActiveTooltip: string
  markCompleteTooltip: string
  edit: string
  delete: string
  todoNotFound: string
  errorRequired: string
  errorTooLong: string
  editTitle: string
  editDescription: string
  fieldTitle: string
  cancel: string
  saveChanges: string
  themeGroup: string
  themeOption: Record<ThemePreference, { label: string; tooltip: string }>
  languageGroup: string
}

const en: Messages = {
  documentTitle: 'Todos — Remix',
  editDocumentTitle: 'Edit todo — Remix',
  homeTitle: 'Todos',
  homeDescription: 'A small server-rendered task list backed by SQLite.',
  yourTasks: 'Your tasks',
  noTasksYet: 'No tasks yet.',
  completedOf: (completed, total) => `${completed} of ${total} completed`,
  doneBadge: (completed, total) => `${completed}/${total} done`,
  newTaskLabel: 'New task',
  newTaskPlaceholder: 'What needs doing?',
  add: 'Add',
  listRegionLabel: 'Todos',
  emptyTitle: 'No todos yet',
  emptyDescription: 'Add your first task above to get started.',
  markActive: (title) => `Mark ${title} as active`,
  markComplete: (title) => `Mark ${title} as complete`,
  markActiveTooltip: 'Mark as active',
  markCompleteTooltip: 'Mark as complete',
  edit: 'Edit',
  delete: 'Delete',
  todoNotFound: 'Todo not found',
  errorRequired: 'Title cannot be empty.',
  errorTooLong: 'Title cannot be longer than 200 characters.',
  editTitle: 'Edit todo',
  editDescription: 'Update the title of this task.',
  fieldTitle: 'Title',
  cancel: 'Cancel',
  saveChanges: 'Save changes',
  themeGroup: 'Theme',
  themeOption: {
    light: { label: 'Light', tooltip: 'Light theme' },
    dark: { label: 'Dark', tooltip: 'Dark theme' },
    system: { label: 'System', tooltip: 'System theme' },
  },
  languageGroup: 'Language',
}

const faNumber = (value: number) => formatNumber('fa', value)

const fa: Messages = {
  documentTitle: 'کارها — Remix',
  editDocumentTitle: 'ویرایش کار — Remix',
  homeTitle: 'کارها',
  homeDescription: 'یک فهرست کارهای کوچک که در سرور رندر می شود و با SQLite ذخیره می شود.',
  yourTasks: 'کارهای شما',
  noTasksYet: 'هنوز کاری ندارید.',
  completedOf: (completed, total) =>
    `${faNumber(completed)} از ${faNumber(total)} انجام شده`,
  doneBadge: (completed, total) => `${faNumber(completed)}/${faNumber(total)} انجام شده`,
  newTaskLabel: 'کار جدید',
  newTaskPlaceholder: 'چه کاری باید انجام شود؟',
  add: 'افزودن',
  listRegionLabel: 'کارها',
  emptyTitle: 'هنوز کاری ثبت نشده',
  emptyDescription: 'برای شروع، اولین کار خود را در بالا اضافه کنید.',
  markActive: (title) => `علامت گذاری «${title}» به عنوان انجام نشده`,
  markComplete: (title) => `علامت گذاری «${title}» به عنوان انجام شده`,
  markActiveTooltip: 'علامت گذاری به عنوان انجام نشده',
  markCompleteTooltip: 'علامت گذاری به عنوان انجام شده',
  edit: 'ویرایش',
  delete: 'حذف',
  todoNotFound: 'کار مورد نظر پیدا نشد',
  errorRequired: 'عنوان نمی تواند خالی باشد.',
  errorTooLong: `عنوان نمی تواند بیشتر از ${faNumber(200)} نویسه باشد.`,
  editTitle: 'ویرایش کار',
  editDescription: 'عنوان این کار را به روزرسانی کنید.',
  fieldTitle: 'عنوان',
  cancel: 'انصراف',
  saveChanges: 'ذخیره تغییرات',
  themeGroup: 'پوسته',
  themeOption: {
    light: { label: 'روشن', tooltip: 'پوسته روشن' },
    dark: { label: 'تاریک', tooltip: 'پوسته تاریک' },
    system: { label: 'سیستم', tooltip: 'پوسته سیستم' },
  },
  languageGroup: 'زبان',
}

export function getMessages(language: Language): Messages {
  return language === 'fa' ? fa : en
}
