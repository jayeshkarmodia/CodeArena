import { test as base, expect } from '@playwright/test'
import { resolve, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const dist = fileURLToPath(new URL('../dist/', import.meta.url))
// Exercise the compiled SPA in Chromium, independently of a running API or dev server.
export const test = base.extend({
  page: async ({ page }, use) => {
    await page.route('https://codearena.test/**', async route => {
      const path = new URL(route.request().url()).pathname
      if (path.startsWith('/api/')) {
        await route.fulfill({ status: 503, json: { status: 503, title: 'Service Unavailable' } })
      } else if (path.startsWith('/assets/') || path === '/mark.svg') {
        await route.fulfill({ path: join(dist, path) })
      } else {
        await route.fulfill({ path: resolve(dist, 'index.html'), contentType: 'text/html' })
      }
    })
    await use(page)
  },
})
export { expect }
