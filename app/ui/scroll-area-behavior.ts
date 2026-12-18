export interface ScrollbarThumb {
  scrollable: boolean
  height: number
  top: number
}

export function computeDragScrollTop(
  startScrollTop: number,
  deltaY: number,
  trackTravel: number,
  maxScroll: number,
): number {
  if (trackTravel <= 0 || maxScroll <= 0) return Math.max(0, Math.min(startScrollTop, maxScroll))
  let next = startScrollTop + (deltaY / trackTravel) * maxScroll
  return Math.min(Math.max(next, 0), maxScroll)
}

export function computeScrollbarThumb(
  scrollHeight: number,
  clientHeight: number,
  scrollTop: number,
  minHeight = 20,
): ScrollbarThumb {
  let maxScroll = scrollHeight - clientHeight
  if (maxScroll <= 1 || clientHeight <= 0) {
    return { scrollable: false, height: 0, top: 0 }
  }

  let proportionalHeight = (clientHeight * clientHeight) / scrollHeight
  let height = Math.min(clientHeight, Math.max(minHeight, proportionalHeight))
  let clampedScroll = Math.min(Math.max(scrollTop, 0), maxScroll)
  let top = (clampedScroll / maxScroll) * (clientHeight - height)

  return { scrollable: true, height, top }
}

export function computeKeyboardScrollTop(
  key: string,
  scrollTop: number,
  pageSize: number,
  maxScroll: number,
): number | null {
  let clamp = (value: number) => Math.min(Math.max(value, 0), maxScroll)

  switch (key) {
    case 'ArrowDown':
      return clamp(scrollTop + 40)
    case 'ArrowUp':
      return clamp(scrollTop - 40)
    case 'PageDown':
      return clamp(scrollTop + pageSize * 0.9)
    case 'PageUp':
      return clamp(scrollTop - pageSize * 0.9)
    case 'Home':
      return 0
    case 'End':
      return maxScroll
    default:
      return null
  }
}

function updateArea(area: HTMLElement): void {
  let viewport = area.querySelector<HTMLElement>('[data-scroll-area-viewport]')
  let thumb = area.querySelector<HTMLElement>('[data-scroll-area-thumb]')
  let scrollbar = area.querySelector<HTMLElement>('[data-scroll-area-scrollbar]')
  if (!viewport || !thumb || !scrollbar) return

  let metrics = computeScrollbarThumb(
    viewport.scrollHeight,
    viewport.clientHeight,
    viewport.scrollTop,
  )
  area.dataset.scrollable = String(metrics.scrollable)
  scrollbar.tabIndex = metrics.scrollable ? 0 : -1
  if (!metrics.scrollable) {
    scrollbar.setAttribute('aria-valuenow', '0')
    // Do not trap keyboard focus on a control that is now hidden.
    if (document.activeElement === scrollbar) scrollbar.blur()
    return
  }

  let maxScroll = viewport.scrollHeight - viewport.clientHeight
  let progress = maxScroll > 0 ? Math.round((viewport.scrollTop / maxScroll) * 100) : 0
  scrollbar.setAttribute('aria-valuenow', String(progress))

  thumb.style.height = `${metrics.height}px`
  thumb.style.transform = `translateY(${metrics.top}px)`
}

function enableThumbDrag(area: HTMLElement, viewport: HTMLElement, thumb: HTMLElement): void {
  let dragging = false
  let startY = 0
  let startScrollTop = 0
  let trackTravel = 0
  let maxScroll = 0

  thumb.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return

    let metrics = computeScrollbarThumb(
      viewport.scrollHeight,
      viewport.clientHeight,
      viewport.scrollTop,
    )
    if (!metrics.scrollable) return

    dragging = true
    area.dataset.dragging = 'true'
    startY = event.clientY
    startScrollTop = viewport.scrollTop
    trackTravel = viewport.clientHeight - metrics.height
    maxScroll = viewport.scrollHeight - viewport.clientHeight
    thumb.setPointerCapture(event.pointerId)
    event.preventDefault()
  })

  thumb.addEventListener('pointermove', (event) => {
    if (!dragging) return
    viewport.scrollTop = computeDragScrollTop(
      startScrollTop,
      event.clientY - startY,
      trackTravel,
      maxScroll,
    )
  })

  function stopDrag(): void {
    if (!dragging) return
    dragging = false
    delete area.dataset.dragging
    updateArea(area)
  }

  thumb.addEventListener('pointerup', (event) => {
    if (thumb.hasPointerCapture(event.pointerId)) {
      thumb.releasePointerCapture(event.pointerId)
    }
    stopDrag()
  })
  thumb.addEventListener('pointercancel', stopDrag)
  thumb.addEventListener('lostpointercapture', stopDrag)
}

function enableKeyboardScroll(viewport: HTMLElement, scrollbar: HTMLElement): void {
  scrollbar.addEventListener('keydown', (event) => {
    let next = computeKeyboardScrollTop(
      event.key,
      viewport.scrollTop,
      viewport.clientHeight,
      viewport.scrollHeight - viewport.clientHeight,
    )
    if (next === null) return

    event.preventDefault()
    viewport.scrollTop = next
  })
}

let initialized = false

export function initScrollAreas(): void {
  if (initialized || typeof document === 'undefined') return
  initialized = true

  let observed = new WeakSet<HTMLElement>()
  let frame = 0
  let viewportId = 0

  // The head script sets this on first paint; re-assert it in case a soft
  // navigation replaced the root attributes before the runtime reconciled them.
  document.documentElement.dataset.scrollAreas = 'enhanced'

  function updateAll(): void {
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(() => {
      for (let area of document.querySelectorAll<HTMLElement>('[data-scroll-area]')) {
        if (!observed.has(area)) {
          observed.add(area)
          let viewport = area.querySelector<HTMLElement>('[data-scroll-area-viewport]')
          let thumb = area.querySelector<HTMLElement>('[data-scroll-area-thumb]')
          let scrollbar = area.querySelector<HTMLElement>('[data-scroll-area-scrollbar]')
          viewport?.addEventListener('scroll', () => updateArea(area), { passive: true })
          if (viewport && thumb) enableThumbDrag(area, viewport, thumb)
          if (viewport && scrollbar) {
            if (!viewport.id) viewport.id = `scroll-area-viewport-${++viewportId}`
            scrollbar.setAttribute('aria-controls', viewport.id)
            enableKeyboardScroll(viewport, scrollbar)
          }
          new ResizeObserver(() => updateArea(area)).observe(area)
        }
        updateArea(area)
      }
    })
  }

  updateAll()
  new MutationObserver(updateAll).observe(document.body, {
    childList: true,
    characterData: true,
    subtree: true,
  })
  window.addEventListener('resize', updateAll)
}