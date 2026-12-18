import type { Handle } from 'remix/component'
import { css } from 'remix/component'

import type { Todo } from '../../data/todos.ts'
import { getMessages, type Language } from '../../i18n.ts'
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '../../ui/empty.tsx'
import { Icon } from '../../ui/icon.tsx'
import { ListTodo } from '../../ui/icons.ts'
import { ScrollArea } from '../../ui/scroll-area.tsx'
import { TodoItem } from './todo-item.tsx'

export function TodoList(handle: Handle<{ todos: Todo[]; language: Language }>) {
  return () => {
    let { todos, language } = handle.props
    let messages = getMessages(language)

    return (
      <ScrollArea label={messages.listRegionLabel}>
        {todos.length === 0 ? (
          <Empty>
            <EmptyMedia>
              <Icon icon={ListTodo} />
            </EmptyMedia>
            <EmptyHeader>
              <EmptyTitle>{messages.emptyTitle}</EmptyTitle>
              <EmptyDescription>{messages.emptyDescription}</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <ul mix={listStyle}>
            {todos.map((todo) => (
              <TodoItem key={todo.id} todo={todo} language={language} />
            ))}
          </ul>
        )}
      </ScrollArea>
    )
  }
}

const listStyle = css({
  listStyle: 'none',
  margin: 0,
  // A couple of pixels of bottom padding keep the last item's border out of the
  // scroll container's clip edge, where it would render half-clipped.
  padding: '0 0 2px',
  display: 'grid',
  gap: '8px',
})