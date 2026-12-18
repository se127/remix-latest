import type { ThemePreference } from './theme.ts'

export function resolvedThemePreference(preference: ThemePreference): 'light' | 'dark' {
  if (preference !== 'system') return preference
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => void | Promise<void>) => { ready: Promise<void> }
}

export function runThemeTransition(origin: HTMLElement, apply: () => Promise<void>): void {
  let startViewTransition = (document as ViewTransitionDocument).startViewTransition
  if (!startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    void apply()
    return
  }

  let rect = origin.getBoundingClientRect()
  let x = rect.left + rect.width / 2
  let y = rect.top + rect.height / 2
  let radius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y),
  )

  let transition = startViewTransition.call(document, () => apply())
  transition.ready
    .then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        {
          duration: 500,
          easing: 'ease-in-out',
          pseudoElement: '::view-transition-new(root)',
        },
      )
    })
    .catch(() => {})
}
