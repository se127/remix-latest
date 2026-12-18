import * as assert from 'remix/assert'
import { beforeEach, describe, it } from 'remix/test'

process.env.TODOS_DB = ':memory:'

const { db, migrateDatabase } = await import('../db.ts')
const { router } = await import('../router.ts')
const { routes } = await import('../routes.ts')
const { todos } = await import('../data/todos.ts')

await migrateDatabase()

const origin = 'http://127.0.0.1'

function formRequest(path: string, fields: Record<string, string>) {
  let formData = new FormData()
  for (let [name, value] of Object.entries(fields)) formData.set(name, value)
  return new Request(new URL(path, origin), { method: 'POST', body: formData })
}

async function addTodo(title: string) {
  return router.fetch(formRequest(routes.todos.create.href(), { title }))
}

describe('todos', () => {
  beforeEach(async () => {
    await db.exec('delete from todos')
  })

  it('server-renders the empty todo list', async () => {
    let response = await router.fetch(new Request(new URL(routes.home.href(), origin)))

    assert.equal(response.status, 200)
    assert.match(response.headers.get('Content-Type') ?? '', /text\/html/)
    let html = await response.text()
    assert.match(html, /<h1[^>]*>Todos<\/h1>/)
    assert.match(html, /No todos yet/)
    assert.match(html, /role="region"/)
    assert.match(html, /aria-label="Todos"/)
  })

  it('creates a todo and shows it in the list', async () => {
    let response = await addTodo('Write tests')
    assert.equal(response.status, 303)
    assert.equal(response.headers.get('Location'), routes.home.href())

    let rows = await db.findMany(todos, {})
    assert.equal(rows.length, 1)
    assert.equal(rows[0].title, 'Write tests')
    assert.equal(rows[0].completed, false)

    let page = await router.fetch(new Request(new URL(routes.home.href(), origin)))
    assert.match(await page.text(), /Write tests/)
  })

  it('rejects an empty title with 400', async () => {
    let response = await router.fetch(formRequest(routes.todos.create.href(), { title: '   ' }))

    assert.equal(response.status, 400)
    assert.match(await response.text(), /role="alert"/)
    assert.equal((await db.findMany(todos, {})).length, 0)
  })

  it('toggles, edits, and deletes a todo', async () => {
    await addTodo('Original')
    let [todo] = await db.findMany(todos, {})

    let toggle = await router.fetch(
      formRequest(routes.todos.toggle.href({ todoId: todo.id }), {}),
    )
    assert.equal(toggle.status, 303)
    assert.equal((await db.find(todos, todo.id))?.completed, true)

    let editPage = await router.fetch(
      new Request(new URL(routes.todos.edit.href({ todoId: todo.id }), origin)),
    )
    assert.equal(editPage.status, 200)
    assert.match(await editPage.text(), /Original/)

    let update = await router.fetch(
      formRequest(routes.todos.update.href({ todoId: todo.id }), { title: 'Updated' }),
    )
    assert.equal(update.status, 303)
    assert.equal((await db.find(todos, todo.id))?.title, 'Updated')

    let destroy = await router.fetch(
      formRequest(routes.todos.destroy.href({ todoId: todo.id }), {}),
    )
    assert.equal(destroy.status, 303)
    assert.equal(await db.find(todos, todo.id), null)
  })

  it('returns 404 for unknown todos', async () => {
    let response = await router.fetch(
      new Request(new URL(routes.todos.edit.href({ todoId: 'missing' }), origin)),
    )
    assert.equal(response.status, 404)
  })

  it('localizes validation errors from the language cookie', async () => {
    let response = await router.fetch(
      new Request(new URL(routes.todos.create.href(), origin), {
        method: 'POST',
        body: (() => {
          let formData = new FormData()
          formData.set('title', '   ')
          return formData
        })(),
        headers: { Cookie: 'lang=fa' },
      }),
    )

    assert.equal(response.status, 400)
    let html = await response.text()
    assert.match(html, /dir="rtl"/)
    assert.match(html, /عنوان نمی تواند خالی باشد/)
  })

  it('localizes the edit page from the language cookie', async () => {
    await addTodo('Localized')
    let [todo] = await db.findMany(todos, {})

    let response = await router.fetch(
      new Request(new URL(routes.todos.edit.href({ todoId: todo.id }), origin), {
        headers: { Cookie: 'lang=fa' },
      }),
    )

    assert.equal(response.status, 200)
    let html = await response.text()
    assert.match(html, /dir="rtl"/)
    assert.match(html, /ویرایش کار/)
    assert.match(html, /ذخیره تغییرات/)
    assert.match(html, /انصراف/)
    assert.ok(!html.includes('Save changes'), 'English copy should not leak into the Farsi page')
    assert.ok(!html.includes('\u200c'), 'Farsi copy should use real spaces, not ZWNJ')
  })

  it('normalizes digits on save and localizes them in titles and inputs', async () => {
    let formData = new FormData()
    formData.set('title', 'خرید ۱۲ عدد ٣')
    let created = await router.fetch(
      new Request(new URL(routes.todos.create.href(), origin), {
        method: 'POST',
        body: formData,
        headers: { Cookie: 'lang=fa' },
      }),
    )
    assert.equal(created.status, 303)

    let [todo] = await db.findMany(todos, {})
    assert.equal(todo.title, 'خرید 12 عدد 3')

    let faPage = await router.fetch(
      new Request(new URL(routes.home.href(), origin), { headers: { Cookie: 'lang=fa' } }),
    )
    let faHtml = await faPage.text()
    assert.ok(faHtml.includes('خرید ۱۲ عدد ۳'), 'Farsi titles should show Persian digits')
    assert.ok(!faHtml.includes('خرید 12 عدد 3'), 'Latin digits should not show in Farsi titles')

    let enPage = await router.fetch(new Request(new URL(routes.home.href(), origin)))
    let enHtml = await enPage.text()
    assert.ok(enHtml.includes('خرید 12 عدد 3'), 'English titles should show Latin digits')

    let editPage = await router.fetch(
      new Request(new URL(routes.todos.edit.href({ todoId: todo.id }), origin), {
        headers: { Cookie: 'lang=fa' },
      }),
    )
    let editHtml = await editPage.text()
    assert.ok(editHtml.includes('value="خرید ۱۲ عدد ۳"'), 'Farsi inputs should show Persian digits')
  })
})
