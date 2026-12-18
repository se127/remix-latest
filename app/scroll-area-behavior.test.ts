import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'

import {
  computeDragScrollTop,
  computeKeyboardScrollTop,
  computeScrollbarThumb,
} from './ui/scroll-area-behavior.ts'

describe('scrollbar thumb metrics', () => {
  it('hides when content fits', () => {
    assert.equal(computeScrollbarThumb(200, 200, 0).scrollable, false)
    assert.equal(computeScrollbarThumb(199, 200, 0).scrollable, false)
  })

  it('sizes the thumb proportionally and moves it across the track', () => {
    let start = computeScrollbarThumb(1000, 200, 0)
    assert.deepEqual(start, { scrollable: true, height: 40, top: 0 })

    let middle = computeScrollbarThumb(1000, 200, 400)
    assert.deepEqual(middle, { scrollable: true, height: 40, top: 80 })

    let end = computeScrollbarThumb(1000, 200, 800)
    assert.equal(end.top, 160)
  })

  it('keeps a minimum thumb size and clamps out-of-range scroll offsets', () => {
    let negative = computeScrollbarThumb(100_000, 200, -50)
    assert.equal(negative.height, 20)
    assert.equal(negative.top, 0)

    let beyond = computeScrollbarThumb(100_000, 200, 500_000)
    assert.equal(beyond.top, 180)
  })

  it('maps thumb dragging to a clamped scroll offset', () => {
    assert.equal(computeDragScrollTop(0, 30, 60, 80), 40)
    assert.equal(computeDragScrollTop(20, -100, 60, 80), 0)
    assert.equal(computeDragScrollTop(20, 500, 60, 80), 80)
    assert.equal(computeDragScrollTop(20, 10, 0, 80), 20)
  })

  it('scrolls from the keyboard and clamps at both ends', () => {
    assert.equal(computeKeyboardScrollTop('ArrowDown', 10, 100, 80), 50)
    assert.equal(computeKeyboardScrollTop('ArrowUp', 10, 100, 80), 0)
    assert.equal(computeKeyboardScrollTop('PageDown', 10, 100, 80), 80)
    assert.equal(computeKeyboardScrollTop('PageUp', 75, 100, 80), 0)
    assert.equal(computeKeyboardScrollTop('End', 0, 100, 80), 80)
    assert.equal(computeKeyboardScrollTop('Home', 80, 100, 80), 0)
    assert.equal(computeKeyboardScrollTop('Enter', 10, 100, 80), null)
  })
})
