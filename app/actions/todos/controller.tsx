import * as s from 'remix/data-schema'
import { redirect } from 'remix/response/redirect'
import { createController } from 'remix/router'

import {
  createTodo,
  deleteTodo,
  findTodo,
  listTodos,
  renameTodo,
  toggleTodo,
} from '../../data/todos.ts'
import { getMessages, parseLanguageCookie } from '../../i18n.ts'
import { routes } from '../../routes.ts'
import { HomePage } from '../home-page.tsx'
import { EditTodoPage } from './edit-page.tsx'
import { readTitle, todoErrorMessage, todoForm } from './schema.ts'

function messagesFor(request: Request) {
  return getMessages(parseLanguageCookie(request.headers.get('cookie')))
}

export default createController(routes.todos, {
  actions: {
    async create(context) {
      let language = parseLanguageCookie(context.request.headers.get('cookie'))
      let parsed = s.parseSafe(todoForm, context.formData)
      if (!parsed.success) {
        return context.render(
          <HomePage
            todos={await listTodos()}
            value={readTitle(context.formData)}
            error={todoErrorMessage(language, context.formData)}
          />,
          { status: 400 },
        )
      }

      await createTodo(parsed.value.title)
      return redirect(routes.home.href(), 303)
    },

    async edit(context) {
      let todo = await findTodo(context.params.todoId)
      if (todo === null) {
        return new Response(messagesFor(context.request).todoNotFound, { status: 404 })
      }

      return context.render(<EditTodoPage todo={todo} />)
    },

    async update(context) {
      let language = parseLanguageCookie(context.request.headers.get('cookie'))
      let todo = await findTodo(context.params.todoId)
      if (todo === null) {
        return new Response(getMessages(language).todoNotFound, { status: 404 })
      }

      let parsed = s.parseSafe(todoForm, context.formData)
      if (!parsed.success) {
        return context.render(
          <EditTodoPage
            todo={todo}
            value={readTitle(context.formData)}
            error={todoErrorMessage(language, context.formData)}
          />,
          { status: 400 },
        )
      }

      await renameTodo(todo, parsed.value.title)
      return redirect(routes.home.href(), 303)
    },

    async toggle(context) {
      let todo = await toggleTodo(context.params.todoId)
      if (todo === null) {
        return new Response(messagesFor(context.request).todoNotFound, { status: 404 })
      }

      return redirect(routes.home.href(), 303)
    },

    async destroy(context) {
      let deleted = await deleteTodo(context.params.todoId)
      if (!deleted) {
        return new Response(messagesFor(context.request).todoNotFound, { status: 404 })
      }

      return redirect(routes.home.href(), 303)
    },
  },
})