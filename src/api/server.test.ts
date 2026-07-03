import { describe, expect, it } from 'vitest'
import { createApiApp } from './server.js'

describe('API server', () => {
  it('creates a Hono app with API routes', () => {
    const app = createApiApp()
    expect(app).toBeDefined()
    expect(app.fetch).toBeDefined()
  })

  it('responds with non-200 for unknown routes', async () => {
    const app = createApiApp()
    const res = await app.fetch(new Request('http://localhost/api/nonexistent'))
    expect(res.status >= 400).toBe(true)
  })
})
