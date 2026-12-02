import { test, expect } from './fixture'

test('landing opens example files and the application', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Code. Collaborate. Compete.')
  await page.getByRole('link', { name: 'View workspace' }).click()
  await expect(page).toHaveURL(/#workspace$/)
  await page.locator('.file-tabs').getByRole('button', { name: 'test_cases.json' }).click()
  await expect(page.getByLabel('test_cases.json source preview')).toContainText('"expected": [0, 1]')
  await page.getByRole('link', { name: 'Explore dashboard' }).click()
  await expect(page.getByRole('heading', { name: 'Welcome to your workspace.' })).toBeVisible()
})

test('theme persists across navigation and reload; settings updates the same preference', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.getByRole('button', { name: 'Switch to light theme' }).click()
  await page.getByRole('link', { name: 'Open dashboard' }).click()
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.getByRole('link', { name: 'Settings', exact: true }).click()
  await page.getByRole('button', { name: 'Dark', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Switch to light theme' })).toBeVisible()
})

test('all eight module routes work through the collapsible sidebar and direct reload', async ({ page }) => {
  await page.goto('/app')
  await page.getByRole('button', { name: 'Collapse sidebar' }).click()
  for (const name of ['Problems','Collaborative Rooms','Interviews','Contests','Leaderboard','Submissions','Analytics','Settings']) {
    await page.getByRole('navigation').getByRole('link', { name, exact: true }).click()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(name)
    if (name === 'Problems') await expect(page.getByLabel('Search by title')).toBeVisible()
    else await expect(page.getByText('Planned module', { exact: true })).toBeVisible()
  }
  await page.reload()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Settings')
  await page.getByRole('button', { name: 'Expand sidebar' }).click()
  await page.getByRole('link', { name: 'Back to overview' }).click()
  await expect(page.getByRole('link', { name: 'Overview', exact: true })).toHaveAttribute('aria-current', 'page')
})

test('sample activity period changes the displayed data', async ({ page }) => {
  await page.goto('/app')
  await expect(page.locator('.heat-cells i')).toHaveCount(182)
  await page.getByRole('combobox', { name: 'Coding activity period' }).selectOption('13')
  await expect(page.locator('.heat-cells i')).toHaveCount(91)
  await expect(page.getByRole('img', { name: /Activity heatmap for 13 weeks/ })).toBeVisible()
})

test('API status handles failure, malformed data and a valid retry', async ({ page }) => {
  await page.goto('/app')
  const status = page.getByRole('status')
  await expect(status).toHaveText('API unavailable')
  await page.route('**/api/v1/health', route => route.fulfill({ json: { status: 'UP' } }))
  await page.getByRole('button', { name: 'Check API connection' }).click()
  await expect(status).toHaveText('API unavailable')
  await page.route('**/api/v1/health', route => route.fulfill({ json: { service: 'codearena-api', status: 'UP', checkedAt: new Date().toISOString() } }))
  await page.getByRole('button', { name: 'Check API connection' }).click()
  await expect(status).toHaveText('API connected')
})

test('mobile navigation and dialog work with keyboard and touch-sized viewport', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('/')
  await page.keyboard.press('Tab')
  await expect(page.getByText('Skip to content')).toBeFocused()
  await page.getByRole('button', { name: 'Open navigation' }).click()
  await page.getByRole('navigation', { name: 'Mobile navigation' }).getByRole('link', { name: 'Platform' }).click()
  await expect(page).toHaveURL(/#platform$/)
  await page.getByRole('link', { name: 'Explore dashboard' }).click()
  const trigger = page.getByRole('button', { name: 'Open sidebar' })
  await trigger.click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
  await trigger.click()
  await page.getByRole('dialog').getByRole('link', { name: 'Interviews' }).click()
  await expect(page.getByRole('dialog')).not.toBeVisible()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Interviews')
})

for (const width of [320, 768, 1024, 1440]) {
  test('landing and dashboard fit a ' + width + 'px viewport', async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    for (const path of ['/', '/app']) {
      await page.goto(path)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    }
  })
}

test('unknown addresses provide a route back', async ({ page }) => {
  await page.goto('/missing')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found')
  await page.getByRole('link', { name: 'Open overview' }).click()
  await expect(page).toHaveURL(/\/app$/)
})
