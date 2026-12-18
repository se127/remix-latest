import type { Handle } from 'remix/component'
import { css } from 'remix/component'

import type { Todo } from '../../data/todos.ts'
import { getMessages, localizeDigits, type Language } from '../../i18n.ts'
import { routes } from '../../routes.ts'
import { Button, buttonStyle } from '../../ui/button.tsx'
import { Icon } from '../../ui/icon.tsx'
import { Check, Pencil, Trash } from '../../ui/icons.ts'
import { Tooltip } from '../../ui/tooltip.tsx'

export function TodoItem(handle: Handle<{ todo: Todo; language: Language }>) {
  return () => {
    let { todo, language } = handle.props
    let messages = getMessages(language)
    let title = localizeDigits(todo.title, language)
    let checkboxId = `todo-check-${todo.id}`

    return (
      <li mix={itemStyle}>
        <form
          method="post"
          action={routes.todos.toggle.href({ todoId: todo.id })}
          mix={css({ display: 'flex' })}
        >
          <button
            id={checkboxId}
            type="submit"
            aria-label={
              todo.completed ? messages.markActive(title) : messages.markComplete(title)
            }
            aria-pressed={todo.completed}
            mix={checkboxStyle}
          >
            {todo.completed && <Icon icon={Check} />}
          </button>
        </form>

        <Tooltip
          label={todo.completed ? messages.markActiveTooltip : messages.markCompleteTooltip}
          anchor="cursor"
          style={{ minWidth: 0 }}
        >
          <label
            htmlFor={checkboxId}
            mix={css({
              minWidth: 0,
              overflowWrap: 'anywhere',
              fontSize: '14px',
              fontWeight: 500,
              lineHeight: '20px',
              /* Centers a single line against the 32px icon buttons; wrapped text still starts at the top. */
              marginTop: '6px',
              cursor: 'pointer',
              textDecoration: todo.completed ? 'line-through' : 'none',
              color: todo.completed ? 'var(--muted-foreground)' : 'var(--foreground)',
            })}
          >
            {title}
          </label>
        </Tooltip>

        <div mix={actionsStyle}>
          <Tooltip label={messages.edit}>
            <a
              href={routes.todos.edit.href({ todoId: todo.id })}
              aria-label={messages.edit}
              mix={buttonStyle('outline', 'icon-sm')}
            >
              <Icon icon={Pencil} />
            </a>
          </Tooltip>
          <form method="post" action={routes.todos.destroy.href({ todoId: todo.id })}>
            <Tooltip label={messages.delete}>
              <Button
                type="submit"
                variant="destructive"
                size="icon-sm"
                ariaLabel={messages.delete}
              >
                <Icon icon={Trash} />
              </Button>
            </Tooltip>
          </form>
        </div>
      </li>
    )
  }
}

const itemStyle = css({
  display: 'flex',
  alignItems: 'flex-start',
  gap: '12px',
  padding: '8px 12px',
  border: '1px solid var(--border)',
  borderRadius: 'var(--radius-lg)',
  backgroundColor: 'var(--card)',
})

const actionsStyle = css({
  display: 'flex',
  alignItems: 'center',
  alignSelf: 'center',
  gap: '6px',
  flexShrink: 0,
  marginInlineStart: 'auto',
})

const checkboxStyle = css({
  appearance: 'none',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '16px',
  height: '16px',
  flexShrink: 0,
  // Centers the 16px box on the label's first 20px line, which sits 6px down.
  margin: '8px 0 0',
  padding: 0,
  cursor: 'pointer',
  borderRadius: '4px',
  border: '1px solid var(--input)',
  backgroundColor: 'transparent',
  color: 'var(--primary-foreground)',
  boxShadow: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
  transition: 'background-color 150ms, border-color 150ms, box-shadow 150ms',
  '&:focus-visible': {
    outline: 'none',
    borderColor: 'var(--ring)',
    boxShadow: '0 0 0 3px color-mix(in oklab, var(--ring) 50%, transparent)',
  },
  '&[aria-pressed="true"]': {
    borderColor: 'var(--primary)',
    backgroundColor: 'var(--primary)',
  },
  '& svg': { width: '12px', height: '12px', display: 'block' },
})