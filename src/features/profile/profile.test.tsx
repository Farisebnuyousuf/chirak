import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { ProfileWizard } from './ProfileWizard'
import { loadProfile, saveProfile } from '@/lib/storage'

vi.mock('@/lib/storage', () => ({
  loadProfile: vi.fn(),
  saveProfile: vi.fn(),
}))

const mockedLoad = vi.mocked(loadProfile)
const mockedSave = vi.mocked(saveProfile)

function renderWizard() {
  return render(
    <MemoryRouter>
      <ProfileWizard />
    </MemoryRouter>
  )
}

beforeEach(() => {
  vi.clearAllMocks()
  mockedLoad.mockReturnValue(null)
})

afterEach(cleanup)

describe('profile wizard', () => {
  it('shows the first step with all questions optional', () => {
    renderWizard()
    expect(screen.getByRole('heading', { name: 'Your profile' })).toBeTruthy()
    expect(screen.getByLabelText('Family income (per year)')).toBeTruthy()
    expect(screen.getByText(/Every question is optional/i)).toBeTruthy()
  })

  it('pre-fills answers saved in this browser', () => {
    mockedLoad.mockReturnValue({ category: 'sc', familyIncome: 300000 })
    renderWizard()
    expect((screen.getByLabelText('Community category') as HTMLSelectElement).value).toBe('sc')
    expect((screen.getByLabelText('Family income (per year)') as HTMLInputElement).value).toBe('300000')
  })

  it('shows an error for negative income and stays on the step', async () => {
    const user = userEvent.setup()
    renderWizard()
    await user.type(screen.getByLabelText('Family income (per year)'), '-1')
    await user.click(screen.getByRole('button', { name: /^Next/ }))
    expect(await screen.findByText(/valid yearly income/i)).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'About you' })).toBeTruthy()
    expect(mockedSave).not.toHaveBeenCalled()
  })

  it('allows skipping a step without answering anything', async () => {
    const user = userEvent.setup()
    renderWizard()
    await user.click(screen.getByRole('button', { name: 'Skip for now' }))
    expect(screen.getByRole('heading', { name: 'Your course' })).toBeTruthy()
  })

  it('autosaves parsed values to local storage', async () => {
    const user = userEvent.setup()
    renderWizard()
    await user.selectOptions(screen.getByLabelText('Community category'), 'sc')
    await user.type(screen.getByLabelText('Family income (per year)'), '250000')
    await waitFor(() => {
      expect(mockedSave).toHaveBeenCalled()
    })
    const last = mockedSave.mock.calls.at(-1)?.[0]
    expect(last).toMatchObject({ category: 'sc', familyIncome: 250000 })
  })

  it('never saves an out-of-range disability value', async () => {
    const user = userEvent.setup()
    renderWizard()
    await user.type(screen.getByLabelText('Disability percentage'), '140')
    await waitFor(() => {
      expect(mockedSave).toHaveBeenCalled()
    })
    for (const [profile] of mockedSave.mock.calls) {
      expect(profile.disabilityPercent).not.toBe(140)
    }
  })
})
