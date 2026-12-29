import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})

test('compares typed text in the worker', async ({ page }) => {
  await page.getByLabel('Original', { exact: true }).fill('one\ntwo')
  await page.getByLabel('Modified', { exact: true }).fill('one\nthree')

  await expect(page.getByText('1 changes')).toBeVisible()
})

test('downloads a patch', async ({ page }) => {
  await page.getByRole('button', { name: 'Load sample' }).click()
  await expect(page.getByText('4 changes')).toBeVisible()

  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Download .patch' }).click()
  const path = await (await download).path()

  expect(await readFile(path, 'utf8')).toContain('+  email?: string')
})

test('toggles the theme', async ({ page }) => {
  const html = page.locator('html')
  await page.getByRole('button', { name: /Dark/ }).click()

  await expect(html).toHaveClass(/dark/)
})
