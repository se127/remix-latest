import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'

import { parseThemeCookie, parseThemePreference } from './theme.ts'

describe('theme preferences', () => {
  it('falls back to system for unknown values', () => {
    for (let value of [null, '', 'DARK', 'sepia', 1]) {
      assert.equal(parseThemePreference(value), 'system')
    }
  })

  it('keeps valid preferences', () => {
    assert.equal(parseThemePreference('light'), 'light')
    assert.equal(parseThemePreference('dark'), 'dark')
    assert.equal(parseThemePreference('system'), 'system')
  })

  it('reads the preference from a cookie header', () => {
    assert.equal(parseThemeCookie(null), 'system')
    assert.equal(parseThemeCookie('other=1'), 'system')
    assert.equal(parseThemeCookie('theme=dark'), 'dark')
    assert.equal(parseThemeCookie('a=b; theme=light; c=d'), 'light')
    assert.equal(parseThemeCookie('theme=sepia'), 'system')
  })
})