import { expect, test } from '@playwright/test'
import { seedProfile, seedTracker } from './helpers'

test('downloads a JSON export', async ({ page }) => {
  await seedProfile(page)
  await seedTracker(page)
  await page.goto('tracker')

  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: /Download my data/ }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toBe('chirak-data.json')
})

test('rejects an invalid import without clearing existing data', async ({
  page,
}) => {
  await seedTracker(page)
  await page.goto('tracker')

  await page.locator('input[type="file"]').setInputFiles({
    name: 'broken.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{ not valid json'),
  })

  await expect(page.getByRole('alert')).toContainText(/not valid JSON/i)
  await page.reload()
  await expect(
    page.getByRole('link', { name: /AICTE Pragati Scholarship/i })
  ).toBeVisible()
})

test('imports a valid bundle into the tracker', async ({ page }) => {
  await page.goto('tracker')
  const bundle = {
    schemaVersion: 1,
    exportedAt: '2026-12-12T10:00:00+05:30',
    profile: { category: 'oec', familyIncome: 300000, domicile: 'kerala' },
    tracker: [
      {
        schemeId: 'oec-post-matric-kerala',
        state: 'applied',
        note: 'Income certificate ready',
        updatedAt: '2026-12-12T10:00:00+05:30',
      },
    ],
  }

  await page.locator('input[type="file"]').setInputFiles({
    name: 'chirak-data.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(bundle)),
  })

  await expect(page.getByRole('status')).toContainText(/Imported 1 tracker entry/i)
  await expect(
    page.getByRole('link', { name: /OEC Post-Matric Educational Assistance — Within Kerala/i })
  ).toBeVisible()
})

test('deleting data requires typing DELETE and clears profile and tracker', async ({
  page,
}) => {
  await page.goto('tracker')
  await page.evaluate(() => {
    localStorage.setItem(
      'chirak.profile.v1',
      JSON.stringify({ category: 'sc', familyIncome: 200000 })
    )
    localStorage.setItem(
      'chirak.tracker.v1',
      JSON.stringify([
        {
          schemeId: 'aicte-pragati-diploma',
          state: 'saved',
          updatedAt: '2026-12-12T10:00:00+05:30',
        },
      ])
    )
  })
  await page.reload()

  await page.getByRole('button', { name: 'Delete my data' }).click()
  const confirm = page.getByRole('button', { name: 'Delete everything' })
  await expect(confirm).toBeDisabled()
  await page.getByLabel('Type DELETE to confirm').fill('DELETE')
  await expect(confirm).toBeEnabled()
  await confirm.click()

  await expect(page.getByRole('status')).toContainText(/deleted/i)
  await page.reload()
  await expect(page.getByText('Nothing tracked yet')).toBeVisible()

  await page.goto('schemes')
  await expect(
    page.getByText(/You have not answered anything yet/i)
  ).toBeVisible()
})
