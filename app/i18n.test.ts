import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'

import {
  getMessages,
  LANGUAGE_META,
  localizeDigits,
  normalizeDigits,
  parseLanguage,
  parseLanguageCookie,
} from './i18n.ts'

describe('language preferences', () => {
  it('falls back to English for unknown values', () => {
    for (let value of [null, '', 'FA', 'de', 1]) {
      assert.equal(parseLanguage(value), 'en')
    }
  })

  it('keeps valid languages', () => {
    assert.equal(parseLanguage('en'), 'en')
    assert.equal(parseLanguage('fa'), 'fa')
  })

  it('reads the language from a cookie header', () => {
    assert.equal(parseLanguageCookie(null), 'en')
    assert.equal(parseLanguageCookie('other=1'), 'en')
    assert.equal(parseLanguageCookie('lang=fa'), 'fa')
    assert.equal(parseLanguageCookie('a=b; lang=fa; c=d'), 'fa')
    assert.equal(parseLanguageCookie('lang=de'), 'en')
  })

  it('maps each language to its document metadata', () => {
    assert.equal(LANGUAGE_META.en.locale, 'en')
    assert.equal(LANGUAGE_META.en.dir, 'ltr')
    assert.equal(LANGUAGE_META.fa.locale, 'fa-IR')
    assert.equal(LANGUAGE_META.fa.dir, 'rtl')
  })

  it('returns localized copy with locale numbers', () => {
    assert.equal(getMessages('en').completedOf(1, 3), '1 of 3 completed')
    assert.equal(getMessages('fa').completedOf(1, 3), '۱ از ۳ انجام شده')
    assert.equal(getMessages('fa').homeTitle, 'کارها')
  })

  it('normalizes all digit systems to ASCII for storage', () => {
    assert.equal(normalizeDigits('Order 123'), 'Order 123')
    assert.equal(normalizeDigits('سفارش ۱۲۳'), 'سفارش 123')
    assert.equal(normalizeDigits('سفارش ١٢٣'), 'سفارش 123')
    assert.equal(normalizeDigits('۱۲٣ 456'), '123 456')
  })

  it('localizes digits in free text to the active language', () => {
    assert.equal(localizeDigits('Buy 2 milk (12)', 'fa'), 'Buy ۲ milk (۱۲)')
    assert.equal(localizeDigits('Buy 2 milk (12)', 'en'), 'Buy 2 milk (12)')
    assert.equal(localizeDigits('خرید ۲ نان', 'en'), 'خرید 2 نان')
    assert.equal(localizeDigits('خرید ۲ نان', 'fa'), 'خرید ۲ نان')
  })
})