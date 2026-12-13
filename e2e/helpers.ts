import { expect, type Page } from '@playwright/test'

export const demoProfile = {
  category: 'sc',
  gender: 'female',
  familyIncome: 200000,
  disabilityPercent: 45,
  isMinority: false,
  receivingOtherScholarship: false,
  branch: 'computer',
  year: '1',
  institutionType: 'govt',
  aicteApproved: true,
  domicile: 'kerala',
  institutionState: 'kerala',
  specialCircumstance: 'none',
}

export async function seedProfile(page: Page) {
  await page.addInitScript((profile) => {
    localStorage.setItem('chirak.profile.v1', JSON.stringify(profile))
  }, demoProfile)
}

export async function seedTracker(page: Page, schemeId = 'aicte-pragati-diploma') {
  await page.addInitScript((id) => {
    localStorage.setItem(
      'chirak.tracker.v1',
      JSON.stringify([
        {
          schemeId: id,
          state: 'saved',
          updatedAt: '2026-12-12T10:00:00+05:30',
        },
      ])
    )
  }, schemeId)
}

export async function completeWizard(page: Page) {
  await page.goto('profile')
  await expect(page.getByRole('heading', { name: 'Your profile' })).toBeVisible()

  await page.getByLabel('Community category').selectOption('sc')
  await page.getByLabel('Gender').selectOption('female')
  await page.getByLabel('Family income (per year)').fill('200000')
  await page.getByLabel('Disability percentage').fill('45')
  await page
    .getByRole('group', { name: /notified minority community/i })
    .getByLabel('No', { exact: true })
    .check()
  await page.getByRole('button', { name: 'Next' }).click()

  await expect(page.getByRole('heading', { name: 'Your course' })).toBeVisible()
  await page.getByLabel('Branch').selectOption('computer')
  await page.getByLabel('Year of study').selectOption('1')
  await page.getByLabel('Institution type').selectOption('govt')
  await page
    .getByRole('group', { name: /AICTE-approved/i })
    .getByLabel('Yes')
    .check()
  await page
    .getByRole('group', { name: /another scholarship/i })
    .getByLabel('No', { exact: true })
    .check()
  await page.getByRole('button', { name: 'Next' }).click()

  await expect(
    page.getByRole('heading', { name: 'Location & review' })
  ).toBeVisible()
  await page.getByLabel('Domicile').selectOption('kerala')
  await page.getByLabel('Where is your institution?').selectOption('kerala')
  await page.getByLabel('Special circumstance (optional)').selectOption('none')
  await page.getByRole('button', { name: 'See my matches' }).click()
  await expect(page).toHaveURL(/\/schemes$/)
}
