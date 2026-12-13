import { expect, test } from '@playwright/test'
import { completeWizard } from './helpers'

test('fresh profile → matches → detail → save → tracker', async ({ page }) => {
  await page.goto('./')
  await expect(
    page.getByRole('heading', { name: 'Every scholarship you can actually get.' })
  ).toBeVisible()
  await page.getByRole('link', { name: /Check my eligibility/i }).click()

  await completeWizard(page)

  await expect(page.getByRole('heading', { name: 'Your matches' })).toBeVisible()
  await expect(page.getByText('Showing 10 of 10 schemes')).toBeVisible()

  const pragati = page
    .getByRole('link', { name: /AICTE Pragati Scholarship/i })
    .first()
  await expect(pragati).toBeVisible()
  await pragati.click()

  await expect(page).toHaveURL(/\/schemes\/aicte-pragati-diploma$/)
  await expect(page.getByText('Why this status')).toBeVisible()
  await expect(page.getByText('Girl student')).toBeVisible()
  await expect(page.getByText('Last verified')).toBeVisible()

  await page.getByRole('button', { name: 'Save for later' }).click()
  await expect(
    page.getByRole('button', { name: /Saved to tracker/ })
  ).toBeVisible()

  await page.reload()
  await expect(
    page.getByRole('button', { name: /Saved to tracker/ })
  ).toBeVisible()

  await page.goto('tracker')
  await expect(page.getByRole('heading', { name: 'Your tracker' })).toBeVisible()
  await expect(
    page.getByRole('link', { name: /AICTE Pragati Scholarship/i })
  ).toBeVisible()
  await expect(page.getByLabel('Status').first()).toHaveValue('saved')
})

test('wizard skips everything without crashing and still shows matches', async ({
  page,
}) => {
  await page.goto('profile')
  await page.getByRole('button', { name: 'Skip for now' }).click()
  await expect(page.getByRole('heading', { name: 'Your course' })).toBeVisible()
  await page.getByRole('button', { name: 'Skip this step' }).click()
  await expect(
    page.getByRole('heading', { name: 'Location & review' })
  ).toBeVisible()
  await page.getByRole('button', { name: 'See my matches' }).click()
  await expect(page).toHaveURL(/\/schemes$/)
  await expect(
    page.getByText(/You have not answered anything yet/i)
  ).toBeVisible()
})
