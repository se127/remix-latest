import type { Handle } from 'remix/component'
import { css } from 'remix/component'
import { getContext } from 'remix/middleware/async-context'

import type { Todo } from '../../data/todos.ts'
import { getMessages, localizeDigits, parseLanguageCookie } from '../../i18n.ts'
import { routes } from '../../routes.ts'
import { Alert } from '../../ui/alert.tsx'
import { Button, buttonStyle } from '../../ui/button.tsx'
import { Card, CardContent } from '../../ui/card.tsx'
import { Field, FieldLabel } from '../../ui/field.tsx'
import { Input } from '../../ui/input.tsx'
import { PageHeader, PageShell } from '../../ui/page.tsx'
import { Document } from '../document.tsx'
import { HeaderActions } from '../header-actions.tsx'

export function EditTodoPage(handle: Handle<{ todo: Todo; value?: string; error?: string }>) {
  return () => {
    let { todo, value, error } = handle.props
    let language = parseLanguageCookie(getContext().request.headers.get('cookie'))
    let messages = getMessages(language)

    return (
      <Document title={messages.editDocumentTitle}>
        <PageShell>
          <div mix={css({ display: 'grid', gap: '24px' })}>
            <PageHeader
              title={messages.editTitle}
              description={messages.editDescription}
              action={<HeaderActions language={language} />}
            />

            <Card>
              <CardContent>
                <form
                  method="post"
                  action={routes.todos.update.href({ todoId: todo.id })}
                >
                  <div mix={css({ display: 'grid', gap: '20px' })}>
                    <Field>
                      <FieldLabel htmlFor="todo-title">{messages.fieldTitle}</FieldLabel>
                      <Input
                        id="todo-title"
                        name="title"
                        required
                        maxLength={200}
                        defaultValue={localizeDigits(value ?? todo.title, language)}
                        invalid={Boolean(error)}
                        describedBy={error ? 'todo-title-error' : undefined}
                      />
                      {error && <Alert id="todo-title-error">{error}</Alert>}
                    </Field>

                    <div
                      mix={css({
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'flex-end',
                        gap: '8px',
                      })}
                    >
                      <a href={routes.home.href()} mix={buttonStyle('outline', 'default')}>
                        {messages.cancel}
                      </a>
                      <Button type="submit">{messages.saveChanges}</Button>
                    </div>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        </PageShell>
      </Document>
    )
  }
}