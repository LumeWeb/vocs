/**
 * Disk-based loader for OG image assets (WASM + font).
 *
 * Only used when `config.renderStrategy === 'split'`. In all other cases,
 * the Vite `import.meta.glob` trampoline in `handlers.ts` is used.
 *
 * Loads assets from the filesystem so the standalone API server doesn't need
 * to serve static files to fetch its own WASM.
 */

import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)

async function readFileAsArrayBuffer(filePath: string): Promise<ArrayBuffer> {
  const buffer = await readFile(filePath)
  return buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength)
}

async function resolveFile(candidates: string[]): Promise<string> {
  for (const candidate of candidates) {
    try {
      await readFile(candidate)
      return candidate
    } catch {}
  }
  throw new Error(`[vocs] Could not find file. Tried: ${candidates.join(', ')}`)
}

export async function loadOgAssetsFromDisk(): Promise<{
  ImageResponse: typeof import('@takumi-rs/image-response/wasm').ImageResponse
  wasm: ArrayBuffer
  font: ArrayBuffer
}> {
  const __dirname = path.dirname(fileURLToPath(import.meta.url))

  // Font: check sibling fonts/ dir, then ../assets/ (bundled output layout)
  const fontPath = await resolveFile([
    path.resolve(__dirname, 'fonts/geist.woff2'),
    path.resolve(__dirname, '../assets/geist.woff2'),
    ...findFiles(__dirname, '../assets/', 'geist'),
  ])
  const font = await readFileAsArrayBuffer(fontPath)

  // WASM: resolve from @takumi-rs/wasm package, or check ../assets/ (bundled)
  let wasmPath: string
  try {
    const takumiEntry = require.resolve('@takumi-rs/wasm')
    wasmPath = path.join(path.dirname(takumiEntry), 'takumi_wasm_bg.wasm')
  } catch {
    wasmPath = await resolveFile([
      path.resolve(__dirname, '../assets/takumi_wasm_bg.wasm'),
      ...findFiles(__dirname, '../assets/', 'takumi_wasm_bg'),
    ])
  }
  const wasm = await readFileAsArrayBuffer(wasmPath)

  const { ImageResponse } = await import('@takumi-rs/image-response/wasm')

  return { ImageResponse, wasm, font }
}

function findFiles(baseDir: string, sub: string, prefix: string): string[] {
  // In bundled output, asset filenames are hashed (e.g. geist-BZYDbtPc.woff2).
  // Scan the directory for files matching the prefix.
  try {
    const dir = path.resolve(baseDir, sub)
    const { readdirSync } = require('node:fs') as typeof import('node:fs')
    return readdirSync(dir)
      .filter((f) => f.startsWith(prefix))
      .map((f) => path.join(dir, f))
  } catch {
    return []
  }
}
