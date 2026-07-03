## Split Mode: Static Frontend + Standalone API

Set `renderStrategy: 'split'` when the frontend is served from a static host
(CDN, IPFS) and the API runs on a separate Node server.

### Configuration

In your `vocs.config.ts`:

```ts
export default defineConfig({
  renderStrategy: 'split',
  backendUrl: 'https://api.docs.example.com',
  mcp: { enabled: true, sources: [...] },
})
```

### Building

```sh
vocs build    # produces static frontend in dist/
vocs api      # starts the standalone API server on port 3001
```

### What the API server handles

- `POST /api/feedback` - Feedback submission
- `GET/POST/DELETE /api/mcp` - MCP JSON-RPC endpoint
- `POST /api/mcp/messages` - MCP SSE messages
- `GET /api/og` - OG image generation (loads WASM from disk)

### What the frontend handles (static, no server needed)

- HTML/CSS/JS (SSR'd at build time)
- Search index JSON (MiniSearch, client-side)
- llms.txt / llms-full.txt / per-page .md twins

### Non-split modes (unchanged)

When `renderStrategy` is `'dynamic'`, `'full-static'`, or `'partial-static'`,
all behavior is unchanged. API routes are served by the Waku server alongside
the frontend, and OG images fetch WASM via HTTP from the same origin.
