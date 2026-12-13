import { expect, test } from '@playwright/test'
import fs from 'node:fs'
import { seedProfile, seedTracker } from './helpers'

const outputDir = 'docs/screenshots'

test.beforeAll(() => {
  fs.mkdirSync(outputDir, { recursive: true })
})

test('desktop screenshots', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('./')
  await expect(
    page.getByRole('heading', { name: 'Every scholarship you can actually get.' })
  ).toBeVisible()
  await page.screenshot({ path: `${outputDir}/landing-desktop.png`, fullPage: true })

  await seedProfile(page)
  await page.goto('schemes')
  await expect(page.getByText('Showing 10 of 10 schemes')).toBeVisible()
  await page.screenshot({ path: `${outputDir}/matches-desktop.png`, fullPage: true })

  await page.goto('schemes/aicte-pragati-diploma')
  await page.screenshot({ path: `${outputDir}/detail-desktop.png`, fullPage: true })
})

test('mobile screenshots', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await seedProfile(page)
  await seedTracker(page)

  await page.goto('./')
  await page.screenshot({ path: `${outputDir}/landing-mobile.png`, fullPage: true })

  await page.goto('schemes')
  await expect(page.getByText('Showing 10 of 10 schemes')).toBeVisible()
  await page.screenshot({ path: `${outputDir}/matches-mobile.png`, fullPage: true })

  await page.goto('tracker')
  await page.screenshot({ path: `${outputDir}/tracker-mobile.png`, fullPage: true })
})
