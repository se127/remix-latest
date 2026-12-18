import type { Handle } from 'remix/component'
import { css } from 'remix/component'
import { getContext } from 'remix/middleware/async-context'

import type { Todo } from '../data/todos.ts'
import { getMessages, localizeDigits, parseLanguageCookie } from '../i18n.ts'
import { routes } from '../routes.ts'
import { Alert } from '../ui/alert.tsx'
import { Badge } from '../ui/badge.tsx'
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card.tsx'
import { Field, FieldLabel } from '../ui/field.tsx'
import { Input } from '../ui/input.tsx'
import { PageHeader, PageShell } from '../ui/page.tsx'
import { Document } from './document.tsx'
import { HeaderActions } from './header-actions.tsx'
import { AddTodoButton } from './public/add-todo-button.tsx'
import { TodoList } from './todos/todo-list.tsx'

export function HomePage(handle: Handle<{ todos: Todo[]; value?: string; error?: string }>) {
  return () => {
    let { todos, value, error } = handle.props
    let language = parseLanguageCookie(getContext().request.headers.get('cookie'))
    let messages = getMessages(language)
    let completed = todos.filter((todo) => todo.completed).length
    let summary =
      todos.length === 0 ? messages.noTasksYet : messages.completedOf(completed, todos.length)

    return (
      <Document title={messages.documentTitle}>
        <PageShell>
          <div mix={pageStyle}>
            <PageHeader
              title={messages.homeTitle}
              description={messages.homeDescription}
              action={<HeaderActions language={language} />}
            />

            <Card>
              <CardHeader>
                <CardTitle>{messages.yourTasks}</CardTitle>
                <CardDescription>{summary}</CardDescription>
                {todos.length > 0 && (
                  <CardAction>
                    <Badge>{messages.doneBadge(completed, todos.length)}</Badge>
                  </CardAction>
                )}
              </CardHeader>

              <CardContent>
                <div mix={contentStyle}>
                  <form method="post" action={routes.todos.create.href()} mix={formStyle}>
                    <Field>
                      <FieldLabel htmlFor="new-todo">{messages.newTaskLabel}</FieldLabel>
                      <div mix={fieldRowStyle}>
                        <Input
                          id="new-todo"
                          name="title"
                          required
                          maxLength={200}
                          placeholder={messages.newTaskPlaceholder}
                          defaultValue={
                            value === undefined ? undefined : localizeDigits(value, language)
                          }
                          invalid={Boolean(error)}
                          describedBy={error ? 'new-todo-error' : undefined}
                          autoFocus
                        />
                        <AddTodoButton home={routes.home.href()} language={language} />
                      </div>
                      {error && <Alert id="new-todo-error">{error}</Alert>}
                    </Field>
                  </form>

                  <TodoList todos={todos} language={language} />
                </div>
              </CardContent>
            </Card>
          </div>
        </PageShell>
      </Document>
    )
  }
}

const pageStyle = css({
  display: 'grid',
  gridTemplateRows: 'auto minmax(0, 1fr)',
  flex: '1 1 auto',
  minHeight: 0,
  gap: '24px',
  '@media (max-height: 480px)': { gap: '12px' },
})
const contentStyle = css({
  display: 'flex',
  flexDirection: 'column',
  flex: '1 1 auto',
  minHeight: 0,
  gap: '20px',
  '@media (max-height: 480px)': { gap: '12px' },
})
const formStyle = css({ flexShrink: 0 })
const fieldRowStyle = css({ display: 'flex', alignItems: 'center', gap: '8px' })