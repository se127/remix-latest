import type { Handle } from 'remix/component'
import { createElement, css } from 'remix/component'
import type { IconNode } from 'lucide'

interface IconProps {
  icon: IconNode
  label?: string
}

export function Icon(handle: Handle<IconProps>) {
  return () => {
    let { icon, label } = handle.props

    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
        role={label ? 'img' : undefined}
        aria-label={label}
        aria-hidden={label ? undefined : 'true'}
        mix={iconStyle}
      >
        {icon.map(([tag, attrs]) => createElement(tag, attrs))}
      </svg>
    )
  }
}

const iconStyle = css({
  display: 'block',
  flexShrink: 0,
})