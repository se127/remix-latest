export interface TooltipRect {
  top: number
  left: number
  width: number
  height: number
}

export interface TooltipPositionOptions {
  gap?: number
  padding?: number
}

export interface TooltipPosition {
  left: number
  top: number
  side: 'top' | 'bottom'
}

export const TOOLTIP_OPEN_DELAY = 700
export const TOOLTIP_SKIP_DELAY = 300
export const TOUCH_LONG_PRESS_DELAY = 500
const TOUCH_SLOP = 10

export function tooltipShowDelay(now: number, lastClosedAt: number): number {
  let elapsed = now - lastClosedAt
  return elapsed >= 0 && elapsed < TOOLTIP_SKIP_DELAY ? 0 : TOOLTIP_OPEN_DELAY
}

export function isTouchPressMove(startX: number, startY: number, x: number, y: number): boolean {
  return Math.hypot(x - startX, y - startY) > TOUCH_SLOP
}

export function computeTooltipPosition(
  trigger: TooltipRect,
  tooltip: { width: number; height: number },
  viewport: { width: number; height: number },
  { gap = 6, padding = 8 }: TooltipPositionOptions = {},
): TooltipPosition {
  let side: 'top' | 'bottom' = 'top'
  let top = trigger.top - tooltip.height - gap

  if (top < padding) {
    let below = trigger.top + trigger.height + gap
    let spaceAbove = trigger.top
    let spaceBelow = viewport.height - (trigger.top + trigger.height)

    if (below + tooltip.height <= viewport.height - padding || spaceBelow > spaceAbove) {
      side = 'bottom'
      top = below
    }
  }

  top = Math.max(padding, Math.min(top, viewport.height - padding - tooltip.height))

  let left = trigger.left + trigger.width / 2 - tooltip.width / 2
  left = Math.max(padding, Math.min(left, viewport.width - padding - tooltip.width))

  return { left, top, side }
}

let initialized = false

export function initTooltips(): void {
  if (initialized || typeof document === 'undefined') return
  initialized = true

  let activeRoot: HTMLElement | null = null
  let activeTooltip: HTMLElement | null = null
  let pendingRoot: HTMLElement | null = null
  let showTimer: ReturnType<typeof setTimeout> | undefined
  let lastClosedAt = -Infinity
  let tooltipId = 0

  let touchPressRoot: HTMLElement | null = null
  let touchPressStartX = 0
  let touchPressStartY = 0
  let touchPressTimer: ReturnType<typeof setTimeout> | undefined
  let suppressClickRoot: HTMLElement | null = null
  let lastTouchAt = -Infinity

  let pointerX = 0
  let pointerY = 0
  let hasPointer = false

  function findRoot(target: EventTarget | null): HTMLElement | null {
    return target instanceof Element ? target.closest<HTMLElement>('[data-tooltip]') : null
  }

  function cancelPending(): void {
    if (showTimer !== undefined) {
      clearTimeout(showTimer)
      showTimer = undefined
    }
    pendingRoot = null
  }

  function cancelTouchPress(): void {
    if (touchPressTimer !== undefined) {
      clearTimeout(touchPressTimer)
      touchPressTimer = undefined
    }
    touchPressRoot = null
  }

  function removeTooltip(): void {
    activeTooltip?.remove()
    activeTooltip = null
  }

  function hide(): void {
    cancelPending()
    removeTooltip()
    activeRoot = null
  }

  function close(): void {
    if (activeRoot) lastClosedAt = Date.now()
    hide()
  }

  function placeTooltip(root: HTMLElement, tooltip: HTMLElement): void {
    let rect = root.getBoundingClientRect()
    let anchor =
      root.dataset.tooltipCursor === 'true' && hasPointer
        ? { top: pointerY, left: pointerX, width: 0, height: 0 }
        : { top: rect.top, left: rect.left, width: rect.width, height: rect.height }
    let coords = computeTooltipPosition(
      anchor,
      { width: tooltip.offsetWidth, height: tooltip.offsetHeight },
      { width: window.innerWidth, height: window.innerHeight },
    )

    tooltip.style.position = 'fixed'
    tooltip.style.left = `${coords.left}px`
    tooltip.style.top = `${coords.top}px`
    tooltip.dataset.side = coords.side
  }

  function linkTooltip(root: HTMLElement, tooltip: HTMLElement): void {
    if (!tooltip.id) tooltip.id = `tooltip-${++tooltipId}`

    let trigger = root.querySelector<HTMLElement>('button, a, [role="button"]')
    if (!trigger) return

    let describedBy = (trigger.getAttribute('aria-describedby') ?? '').split(' ').filter(Boolean)
    if (describedBy.includes(tooltip.id)) return
    trigger.setAttribute('aria-describedby', [...describedBy, tooltip.id].join(' '))
  }

  function open(root: HTMLElement): void {
    cancelPending()
    if (!root.isConnected || root === activeRoot) return

    if (activeRoot) close()

    let source = root.querySelector<HTMLElement>('[role="tooltip"]')
    if (!source) return

    linkTooltip(root, source)
    removeTooltip()

    // Clone into body so fixed coordinates stay viewport-relative even inside
    // transformed ancestors, without moving Remix-managed nodes.
    let tooltip = source.cloneNode(true) as HTMLElement
    tooltip.removeAttribute('id')
    tooltip.dataset.open = 'false'
    document.body.append(tooltip)

    placeTooltip(root, tooltip)
    tooltip.dataset.open = 'true'
    activeRoot = root
    activeTooltip = tooltip
  }

  function show(root: HTMLElement, immediate: boolean): void {
    if (!root.isConnected || root === activeRoot) return
    if (activeRoot && activeRoot !== root) close()

    cancelPending()
    pendingRoot = root

    let delay = immediate ? 0 : tooltipShowDelay(Date.now(), lastClosedAt)
    if (delay === 0) {
      open(root)
      return
    }

    showTimer = setTimeout(() => {
      showTimer = undefined
      if (pendingRoot !== root) return
      open(root)
    }, delay)
  }

  function reposition(): void {
    if (!activeRoot || !activeTooltip) return
    if (!activeRoot.isConnected) {
      hide()
      return
    }
    placeTooltip(activeRoot, activeTooltip)
  }

  document.addEventListener('pointerover', (event) => {
    if (event.pointerType === 'touch') return
    pointerX = event.clientX
    pointerY = event.clientY
    hasPointer = true
    let root = findRoot(event.target)
    if (!root || findRoot(event.relatedTarget) === root) return
    show(root, false)
  })

  document.addEventListener('pointerout', (event) => {
    if (event.pointerType === 'touch') return
    let root = findRoot(event.target)
    if (!root || findRoot(event.relatedTarget) === root) return
    if (root.contains(document.activeElement)) return
    if (root === pendingRoot) cancelPending()
    if (root === activeRoot) close()
  })

  document.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'touch') return
    lastTouchAt = Date.now()
    suppressClickRoot = null
    cancelPending()
    cancelTouchPress()

    let root = findRoot(event.target)
    if (activeRoot) close()
    if (!root) return

    pointerX = event.clientX
    pointerY = event.clientY
    hasPointer = true
    touchPressRoot = root
    touchPressStartX = event.clientX
    touchPressStartY = event.clientY
    touchPressTimer = setTimeout(() => {
      touchPressTimer = undefined
      let pressed = touchPressRoot
      touchPressRoot = null
      if (!pressed || !pressed.isConnected) return
      suppressClickRoot = pressed
      open(pressed)
    }, TOUCH_LONG_PRESS_DELAY)
  })

  document.addEventListener('pointermove', (event) => {
    pointerX = event.clientX
    pointerY = event.clientY
    hasPointer = true
    if (activeRoot?.dataset.tooltipCursor === 'true') reposition()
    if (!touchPressRoot || event.pointerType !== 'touch') return
    if (isTouchPressMove(touchPressStartX, touchPressStartY, event.clientX, event.clientY)) {
      cancelTouchPress()
    }
  })

  function endTouchPress(event: PointerEvent): void {
    if (event.pointerType === 'touch') cancelTouchPress()
  }
  document.addEventListener('pointerup', endTouchPress)
  document.addEventListener('pointercancel', endTouchPress)

  document.addEventListener(
    'click',
    (event) => {
      if (!suppressClickRoot) return
      let root = suppressClickRoot
      suppressClickRoot = null
      if (event.target instanceof Node && root.contains(event.target)) {
        event.preventDefault()
        event.stopPropagation()
      }
    },
    true,
  )

  document.addEventListener('contextmenu', (event) => {
    let root = suppressClickRoot ?? touchPressRoot
    if (root && event.target instanceof Node && root.contains(event.target)) {
      event.preventDefault()
    }
  })

  document.addEventListener('focusin', (event) => {
    if (Date.now() - lastTouchAt < TOUCH_LONG_PRESS_DELAY) return
    let root = findRoot(event.target)
    if (root) show(root, true)
  })

  document.addEventListener('focusout', (event) => {
    let root = findRoot(event.target)
    if (!root || findRoot(event.relatedTarget) === root) return
    if (root.matches(':hover')) return
    if (root === pendingRoot) cancelPending()
    if (root === activeRoot) close()
  })

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && activeRoot) close()
  })
  document.addEventListener('scroll', reposition, true)
  window.addEventListener('resize', reposition)
  window.addEventListener('rmx:navigation', close, true)
}
