import { describe, it, expect, afterEach } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { DetailPage } from './DetailPage'

afterEach(cleanup)

function renderDetail(id: string) {
  render(
    <MemoryRouter initialEntries={[`/schemes/${id}`]}>
      <Routes>
        <Route path="/schemes/:id" element={<DetailPage />} />
      </Routes>
    </MemoryRouter>
  )
}

describe('DetailPage', () => {
  it('shows the last-verified date and verification badge for a partial scheme', () => {
    renderDetail('moma-minorities-post-matric')
    expect(screen.getByText('Last verified')).toBeTruthy()
    expect(screen.getByText('12 Dec 2026')).toBeTruthy()
    expect(screen.getByText('Details unconfirmed')).toBeTruthy()
    expect(screen.getByText(/not fully verified/i)).toBeTruthy()
  })

  it('opens the official portal safely in a new tab', () => {
    renderDetail('aicte-pragati-diploma')
    const link = screen.getByRole('link', { name: /Apply on the official portal/i })
    expect(link.getAttribute('target')).toBe('_blank')
    expect(link.getAttribute('rel')).toBe('noopener noreferrer')
  })

  it('shows grouped eligibility reasons and documents', () => {
    renderDetail('aicte-pragati-diploma')
    expect(screen.getByText('Why this status')).toBeTruthy()
    expect(screen.getByText('Documents to keep ready')).toBeTruthy()
    expect(screen.getByText('Girl student')).toBeTruthy()
  })

  it('shows a recoverable empty state for an unknown scheme', () => {
    renderDetail('does-not-exist')
    expect(screen.getByText('Scheme not found')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Back to matches' })).toBeTruthy()
  })
})
