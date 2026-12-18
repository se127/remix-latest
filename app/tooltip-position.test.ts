import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'

import { computeTooltipPosition, isTouchPressMove, tooltipShowDelay } from './ui/tooltip-position.ts'

const viewport = { width: 400, height: 300 }
const tooltip = { width: 60, height: 24 }

describe('tooltip positioning', () => {
  it('centers above the trigger when there is room', () => {
    let result = computeTooltipPosition(
      { top: 100, left: 200, width: 32, height: 32 },
      tooltip,
      viewport,
    )

    assert.equal(result.side, 'top')
    assert.equal(result.left, 186)
    assert.equal(result.top, 70)
  })

  it('flips below when the trigger is near the top edge', () => {
    let result = computeTooltipPosition(
      { top: 4, left: 200, width: 32, height: 32 },
      tooltip,
      viewport,
    )

    assert.equal(result.side, 'bottom')
    assert.equal(result.top, 42)
  })

  it('shifts left inside the viewport near the right edge', () => {
    let result = computeTooltipPosition(
      { top: 100, left: 360, width: 32, height: 32 },
      tooltip,
      viewport,
    )

    assert.equal(result.left, 332)
    assert.equal(result.top, 70)
  })

  it('shifts right inside the viewport near the left edge', () => {
    let result = computeTooltipPosition(
      { top: 100, left: 0, width: 32, height: 32 },
      tooltip,
      viewport,
    )

    assert.equal(result.left, 8)
  })

  it('centers above a zero-size cursor point', () => {
    let result = computeTooltipPosition({ top: 100, left: 100, width: 0, height: 0 }, tooltip, viewport)

    assert.equal(result.side, 'top')
    assert.equal(result.left, 70)
    assert.equal(result.top, 70)
  })

  it('picks the side with more space when neither side fits', () => {
    let short = { width: 400, height: 60 }
    let nearTop = computeTooltipPosition({ top: 10, left: 100, width: 32, height: 32 }, tooltip, short)
    let nearBottom = computeTooltipPosition({ top: 24, left: 100, width: 32, height: 32 }, tooltip, short)

    assert.equal(nearTop.side, 'bottom')
    assert.equal(nearTop.top, 28)
    assert.equal(nearBottom.side, 'top')
    assert.equal(nearBottom.top, 8)
  })
})

describe('tooltip delay', () => {
  it('waits before opening the first tooltip', () => {
    assert.equal(tooltipShowDelay(1000, -Infinity), 700)
  })

  it('opens immediately for a tooltip within the skip-delay window', () => {
    assert.equal(tooltipShowDelay(1100, 1000), 0)
    assert.equal(tooltipShowDelay(1299, 1000), 0)
    assert.equal(tooltipShowDelay(1301, 1000), 700)
  })

  it('cancels a touch long press once the finger moves past the slop', () => {
    assert.equal(isTouchPressMove(100, 100, 105, 108), false)
    assert.equal(isTouchPressMove(100, 100, 100, 115), true)
  })
})
