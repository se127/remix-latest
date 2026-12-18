import { column as c, table } from 'remix/data-table'
import type { TableRow } from 'remix/data-table'

import { db } from '../db.ts'

export const todos = table({
  name: 'todos',
  columns: {
    id: c.text(),
    title: c.text(),
    completed: c.boolean(),
    created_at: c.integer(),
  },
})

export type Todo = TableRow<typeof todos>

export async function listTodos(): Promise<Todo[]> {
  return db.findMany(todos, {
    orderBy: [
      ['created_at', 'desc'],
      ['id', 'asc'],
    ],
  })
}

export function findTodo(id: string): Promise<Todo | null> {
  return db.find(todos, id)
}

export async function createTodo(title: string): Promise<void> {
  await db.create(todos, {
    id: crypto.randomUUID(),
    title,
    completed: false,
    created_at: Date.now(),
  })
}

export function renameTodo(todo: Todo, title: string): Promise<Todo> {
  return db.update(todos, todo.id, { title })
}

export async function toggleTodo(id: string): Promise<Todo | null> {
  let todo = await db.find(todos, id)
  if (todo === null) return null

  return db.update(todos, id, { completed: !todo.completed })
}

export function deleteTodo(id: string): Promise<boolean> {
  return db.delete(todos, id)
}
