import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { seedProfile, seedTracker } from './helpers'

const routes = [
  ['./', 'landing'],
  ['profile', 'profile'],
  ['schemes', 'matches'],
  ['schemes/aicte-pragati-diploma', 'scheme detail'],
  ['tracker', 'tracker'],
  ['about', 'about'],
] as const

for (const [route, label] of routes) {
  test(`no serious or critical axe violations on ${label}`, async ({ page }) => {
    await seedProfile(page)
    await seedTracker(page)
    await page.goto(route)
    await page.waitForLoadState('networkidle')

    const results = await new AxeBuilder({ page }).analyze()
    const serious = results.violations.filter(
      (violation) =>
        violation.impact === 'serious' || violation.impact === 'critical'
    )
    expect(
      serious,
      serious
        .map(
          (violation) =>
            `${violation.id}: ${violation.help} (${violation.nodes.length} nodes)`
        )
        .join('\n')
    ).toEqual([])
  })
}
