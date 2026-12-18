import type { Handle } from 'remix/component'
import { css, on, ref } from 'remix/component'
import type { IconNode } from 'lucide'

import { Icon } from './icon.tsx'
import { Check } from './icons.ts'
import { Tooltip } from './tooltip.tsx'

export interface DropdownMenuItem {
  value: string
  label: string
  icon: IconNode | string
  lang?: string
  dir?: 'ltr' | 'rtl'
}

interface DropdownMenuProps {
  label: string
  tooltip: string
  value: string
  items: DropdownMenuItem[]
  onSelect: (value: string, origin: HTMLElement) => void
}

export function DropdownMenu(handle: Handle<DropdownMenuProps>) {
  let open = false
  let rootEl: HTMLElement | null = null

  function itemButtons(): HTMLElement[] {
    if (!rootEl) return []
    return Array.from(rootEl.querySelectorAll<HTMLElement>('[role="menuitemradio"]'))
  }

  function close() {
    if (!open) return
    open = false
    let active = document.activeElement
    if (active instanceof HTMLElement && active.getAttribute('role') === 'menuitemradio') {
      active.blur()
    }
    handle.update()
  }

  async function openMenu(focus: 'selected' | 'first' | 'last' = 'selected') {
    open = true
    await handle.update()

    let items = itemButtons()
    let selected = items.find((item) => item.getAttribute('aria-checked') === 'true')
    let target =
      focus === 'first' ? items[0] : focus === 'last' ? items[items.length - 1] : selected ?? items[0]
    target?.focus()
  }

  function moveFocus(key: string) {
    let items = itemButtons()
    if (items.length === 0) return
    let index = items.indexOf(document.activeElement as HTMLElement)

    if (key === 'ArrowDown') items[(index + 1) % items.length]?.focus()
    else if (key === 'ArrowUp') items[(index - 1 + items.length) % items.length]?.focus()
    else if (key === 'Home') items[0]?.focus()
    else if (key === 'End') items[items.length - 1]?.focus()
  }

  return () => {
    let { label, tooltip, value, items } = handle.props
    let selected = items.find((item) => item.value === value) ?? items[0]
    let menuId = `${handle.id}-menu`

    return (
      <span
        mix={[
          ref((node, signal) => {
            rootEl = node as HTMLElement
            document.addEventListener(
              'pointerdown',
              (event) => {
                if (!open) return
                if (event.target instanceof Node && rootEl?.contains(event.target)) return
                close()
              },
              { signal },
            )
          }),
          on('focusout', (event) => {
            let next = (event as FocusEvent).relatedTarget
            if (!rootEl?.contains(next instanceof Node ? next : null)) close()
          }),
          rootStyle,
        ]}
      >
        <Tooltip label={tooltip}>
          <button
            type="button"
            aria-label={tooltip}
            aria-haspopup="menu"
            aria-expanded={open}
            aria-controls={menuId}
            mix={[
              on('click', () => {
                if (open) close()
                else void openMenu('selected')
              }),
              on('keydown', (event) => {
                let key = (event as KeyboardEvent).key
                if (key === 'ArrowDown' || key === 'ArrowUp') {
                  event.preventDefault()
                  if (open) moveFocus(key)
                  else void openMenu(key === 'ArrowDown' ? 'first' : 'last')
                } else if (key === 'Escape' && open) {
                  event.preventDefault()
                  close()
                }
              }),
              triggerStyle,
            ]}
          >
            {selected && renderIcon(selected.icon)}
          </button>
        </Tooltip>

        <div
          id={menuId}
          role="menu"
          aria-label={label}
          data-open={open ? 'true' : 'false'}
          mix={[
            on('keydown', (event) => {
              let key = (event as KeyboardEvent).key
              if (
                key === 'ArrowDown' ||
                key === 'ArrowUp' ||
                key === 'Home' ||
                key === 'End'
              ) {
                event.preventDefault()
                moveFocus(key)
              } else if (key === 'Escape') {
                event.preventDefault()
                close()
              } else if (key === 'Tab') {
                close()
              }
            }),
            menuStyle,
          ]}
        >
          {items.map((item) => (
            <button
              key={item.value}
              type="button"
              role="menuitemradio"
              aria-checked={item.value === value}
              tabIndex={-1}
              mix={[
                on('click', (event) => {
                  handle.props.onSelect(item.value, event.currentTarget as HTMLElement)
                  close()
                }),
                itemStyle,
              ]}
            >
              {renderIcon(item.icon)}
              <span lang={item.lang} dir={item.dir}>
                {item.label}
              </span>
              {item.value === value && (
                <span mix={checkStyle}>
                  <Icon icon={Check} />
                </span>
              )}
            </button>
          ))}
        </div>
      </span>
    )
  }
}

function renderIcon(icon: IconNode | string) {
  if (typeof icon === 'string') {
    return (
      <span aria-hidden="true" mix={glyphStyle}>
        {icon}
      </span>
    )
  }
  return <Icon icon={icon} />
}

const rootStyle = css({
  position: 'relative',
  display: 'inline-flex',
})

const glyphStyle = css({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '16px',
  height: '16px',
  flexShrink: 0,
  fontSize: '11px',
  fontWeight: 700,
  lineHeight: 1,
})

const triggerStyle = css({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '32px',
  height: '32px',
  padding: 0,
  flexShrink: 0,
  borderRadius: 'var(--radius-md)',
  border: '1px solid var(--border)',
  backgroundColor: 'var(--background)',
  color: 'var(--foreground)',
  cursor: 'pointer',
  outline: 'none',
  transition: 'color 150ms, background-color 150ms, border-color 150ms, box-shadow 150ms',
  '&:hover': { backgroundColor: 'var(--accent)', color: 'var(--accent-foreground)' },
  '&:focus-visible': {
    borderColor: 'var(--ring)',
    boxShadow: '0 0 0 3px color-mix(in oklab, var(--ring) 50%, transparent)',
  },
  '&[aria-expanded="true"]': {
    backgroundColor: 'var(--accent)',
    color: 'var(--accent-foreground)',
  },
  '& svg': { width: '16px', height: '16px' },
})

const menuStyle = css({
  position: 'absolute',
  top: 'calc(100% + 4px)',
  insetInlineEnd: 0,
  zIndex: 50,
  minWidth: '9rem',
  padding: '4px',
  borderRadius: 'var(--radius-md)',
  border: '1px solid var(--border)',
  backgroundColor: 'var(--popover)',
  color: 'var(--popover-foreground)',
  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
  opacity: 0,
  visibility: 'hidden',
  transition: 'opacity 150ms ease, visibility 0s linear 150ms',
  '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
  '&[data-open="true"]': {
    opacity: 1,
    visibility: 'visible',
    transition: 'opacity 150ms ease, visibility 0s',
  },
})

const itemStyle = css({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  width: '100%',
  padding: '6px 8px',
  borderRadius: 'var(--radius-sm)',
  border: 0,
  backgroundColor: 'transparent',
  color: 'var(--foreground)',
  fontSize: '13px',
  fontWeight: 500,
  lineHeight: '1.25',
  textAlign: 'start',
  whiteSpace: 'nowrap',
  cursor: 'pointer',
  outline: 'none',
  '&:hover': { backgroundColor: 'var(--accent)', color: 'var(--accent-foreground)' },
  '&:focus-visible': { backgroundColor: 'var(--accent)', color: 'var(--accent-foreground)' },
  '& svg': { width: '16px', height: '16px' },
})

const checkStyle = css({
  display: 'inline-flex',
  marginInlineStart: 'auto',
})
