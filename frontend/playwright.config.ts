import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  workers: 2,
  use: {
    baseURL: 'https://codearena.test',
    channel: process.env.PW_CHANNEL || undefined,
    viewport: { width: 1366, height: 900 },
    reducedMotion: 'reduce',
    screenshot: 'only-on-failure',
  },
})
