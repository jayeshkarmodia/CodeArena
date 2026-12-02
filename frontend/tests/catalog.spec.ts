import {test,expect} from './fixture'
import {catalogFixture} from './catalog-fixture'
import {mkdirSync} from 'node:fs'

test.beforeEach(async({page})=>catalogFixture(page))
test('search, combined filters, pagination and empty results use URL parameters',async({page})=>{
  await page.goto('/app')
  await page.getByRole('link',{name:'Problems',exact:true}).click()
  await page.getByRole('button',{name:'Next',exact:true}).click()
  await expect(page).toHaveURL(/page=2/)
  await expect(page.getByRole('link',{name:'Last Arrival',exact:true})).toBeVisible()
  await page.getByLabel('Search by title').fill('relay')
  await page.getByLabel('Difficulty',{exact:true}).selectOption('MEDIUM')
  await page.getByLabel('Topic',{exact:true}).selectOption('trees')
  await expect(page.getByRole('link',{name:'Relay Tree Depth',exact:true})).toBeVisible()
  await expect(page).toHaveURL(/q=relay/)
  await page.getByLabel('Search by title').fill('missing')
  await expect(page.getByText('No matching problems')).toBeVisible()
  await page.getByRole('button',{name:'Clear filters'}).click()
  await expect(page.getByRole('link',{name:'Relay Peaks',exact:true})).toBeVisible()
})
test('detail opens from the library, switches and copies code, resets and navigates',async({page,context})=>{
  await context.grantPermissions(['clipboard-read','clipboard-write'])
  await page.goto('/app/problems')
  await page.getByRole('link',{name:'Relay Peaks',exact:true}).click()
  await page.getByLabel('Starter language').selectOption('java')
  await expect(page.getByLabel('Starter code',{exact:true})).toContainText('class Main')
  await page.getByLabel('Copy starter code').click()
  await expect(page.getByText('Copied',{exact:true})).toBeVisible()
  await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toContain('public class Main')
  await page.getByLabel('Starter language').selectOption('python')
  await expect(page.getByLabel('Starter code',{exact:true})).toContainText('def main')
  await page.getByLabel('Reset preview').click()
  await expect(page.getByLabel('Starter language')).toHaveValue('cpp')
  await page.getByLabel('Copy example 1 input').click()
  await expect.poll(()=>page.evaluate(async()=>(await navigator.clipboard.readText()).replace(/\r\n/g,'\n'))).toBe('4\n3 1 4 1\n')
  await expect(page.getByRole('button',{name:'Run',exact:true})).toBeDisabled()
  await page.getByText('Next problem',{exact:true}).click()
  await expect(page.getByRole('heading',{level:1})).toHaveText('First Quiet Channel')
})
test('loading and failed list requests can recover',async({page})=>{
  let release!:()=>void
  const gate=new Promise<void>(resolve=>{release=resolve})
  await page.route('**/api/v1/problems?*',async route=>{await gate;await route.fulfill({status:503,json:{status:503}})},{times:1})
  await page.goto('/app/problems',{waitUntil:'domcontentloaded'})
  await expect(page.getByLabel('Loading catalog')).toBeVisible()
  release()
  await page.getByRole('button',{name:'Retry',exact:true}).click()
  await expect(page.getByRole('link',{name:'Relay Peaks',exact:true})).toBeVisible()
})
for(const width of [360,1440]){
  test('catalog and detail layout at '+width,async({page})=>{
    await page.setViewportSize({width,height:980})
    await page.goto('/app/problems')
    if(width===360) await page.getByLabel('Switch to light theme').click()
    for(const [path,name] of [['/app/problems','problems'],['/app/problems/relay-peaks','problem-detail']]){
      await page.goto(path)
      await expect(page.getByText('Relay Peaks',{exact:true})).toBeVisible()
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      if(process.env.CATALOG_SCREENSHOTS && width===1440){
        mkdirSync(process.env.CATALOG_SCREENSHOTS,{recursive:true})
        await page.screenshot({path:process.env.CATALOG_SCREENSHOTS+'/'+name+'.png'})
      }
    }
  })
}

test('sorts the library and opens every seeded problem by its public link', async ({page}) => {
  await page.goto('/app/problems')
  await page.getByLabel('Sort order').selectOption('number-desc')
  await expect(page.locator('.problem-link').first()).toHaveText('Palindrome Charter')
  const links: string[] = []
  for (let i = 0; i < 3; i++) {
    await expect(page.locator('.problem-link')).toHaveCount(10)
    links.push(...await page.locator('.problem-link').evaluateAll(nodes => nodes.map(n => n.getAttribute('href')!)))
    if (i < 2) await page.getByRole('button', {name:'Next', exact:true}).click()
  }
  expect(new Set(links).size).toBe(30)
  for (const url of links) {
    await page.goto(url)
    await expect(page.getByLabel('Starter language').locator('option')).toHaveCount(3)
    await expect(page.locator('.example')).toHaveCount(2)
    await expect(page.getByRole('button', {name:'Submit',exact:true})).toBeDisabled()
  }
})
