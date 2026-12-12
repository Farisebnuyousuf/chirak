import { describe, it, expect, vi, afterEach } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { SchemeCard } from './SchemeCard'
import type { SchemeResult } from './results'

const result: SchemeResult = {
  scheme: {
    id: 'aicte-pragati-diploma',
    name: 'AICTE Pragati Scholarship — Technical Diploma',
    provider: 'AICTE',
    group: 'central',
    summary: 'Support for girl students in technical diploma courses.',
    benefit: '₹50,000 per year',
    institutionTypes: ['govt', 'aided', 'private'],
    requiresAicte: true,
    stateScope: 'india',
    verification: 'partial',
    criteria: { all: [] },
    documents: [],
    applyUrl: 'https://scholarships.gov.in/',
    academicYear: '2026-27',
    window: { kind: 'unknown' },
    lastVerified: '2026-12-12T00:00:00+05:30',
    sourceUrl: 'https://scholarships.gov.in/',
  },
  evaluation: {
    status: 'likely',
    reasons: [{ label: 'Family income', status: 'unknown', detail: 'not provided' }],
  },
  deadline: { status: 'unknown', label: 'Date to be announced' },
}

afterEach(cleanup)

function renderCard(onSave = vi.fn()) {
  render(
    <MemoryRouter>
      <SchemeCard result={result} saved={false} onSave={onSave} />
    </MemoryRouter>
  )
  return onSave
}

describe('SchemeCard', () => {
  it('renders likely status as text, not colour alone', () => {
    renderCard()
    expect(screen.getByText('Likely eligible')).toBeTruthy()
    expect(screen.getByText(/Details unconfirmed/)).toBeTruthy()
  })

  it('shows what to confirm for a likely scheme', () => {
    renderCard()
    expect(screen.getByText(/Family income/)).toBeTruthy()
  })

  it('calls onSave with the scheme id', async () => {
    const user = userEvent.setup()
    const onSave = renderCard()
    await user.click(screen.getByRole('button', { name: /Save/ }))
    expect(onSave).toHaveBeenCalledWith('aicte-pragati-diploma')
  })
})
