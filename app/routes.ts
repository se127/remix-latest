import { get, post, route } from 'remix/routes'

export const routes = route({
  assets: get('/assets/*path'),
  home: get('/'),
  todos: {
    create: post('/todos'),
    edit: get('/todos/:todoId/edit'),
    update: post('/todos/:todoId/edit'),
    toggle: post('/todos/:todoId/toggle'),
    destroy: post('/todos/:todoId/delete'),
  },
})
