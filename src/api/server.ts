// src/api/server.ts

import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { cors } from '../waku/internal/middleware/cors.js'

export type ApiServerOptions = {
  port?: number
  hostname?: string
}

export function createApiApp(): Hono {
  const app = new Hono()

  app.use('*', cors())

  app.all('/api/mcp', (c) => handleMcp(c.req.raw))
  app.post('/api/mcp/messages', (c) => handleMcpMessages(c.req.raw))
  app.post('/api/feedback', (c) => handleFeedback(c.req.raw))
  app.get('/api/og', (c) => handleOg(c.req.raw))

  return app
}

async function handleMcp(request: Request): Promise<Response> {
  const mod = await import('../waku/internal/routes/_api/api/mcp.js')
  if (request.method === 'GET') return mod.GET()
  if (request.method === 'POST') return mod.POST(request)
  if (request.method === 'DELETE') return mod.DELETE(request)
  return new Response('Method not allowed', { status: 405 })
}

async function handleMcpMessages(request: Request): Promise<Response> {
  const mod = await import('../waku/internal/routes/_api/api/mcp/messages.js')
  return mod.POST(request)
}

async function handleFeedback(request: Request): Promise<Response> {
  const mod = await import('../waku/internal/routes/_api/api/feedback.js')
  return mod.POST(request)
}

async function handleOg(request: Request): Promise<Response> {
  const mod = await import('../waku/internal/routes/_api/api/og.js')
  return mod.default(request)
}

export function start(options?: ApiServerOptions) {
  const app = createApiApp()
  const port = options?.port ?? Number(process.env['PORT'] ?? 3001)
  const hostname = options?.hostname ?? '0.0.0.0'

  serve({ fetch: app.fetch, port, hostname }, (info) => {
    console.log(`[vocs] API server running at http://${hostname}:${info.port}`)
  })
}
