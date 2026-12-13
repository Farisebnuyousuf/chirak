import { describe, it, expect } from 'vitest'
import { getDeadlineStatus } from './deadlines'

function istDate(y: number, m: number, d: number, h = 0, min = 0) {
  return new Date(
    Date.UTC(y, m - 1, d, h, min)
  )
}

describe('deadline status', () => {
  const now = istDate(2026, 12, 12, 10, 0)

  it('open when closesOn is more than 30 days away', () => {
    const r = getDeadlineStatus(
      { kind: 'dated', closesOn: '2027-01-31T23:59:00+05:30' },
      now
    )
    expect(r.status).toBe('open')
    expect(r.daysLeft).toBe(50)
  })

  it('open on the last day (IST)', () => {
    const r = getDeadlineStatus(
      { kind: 'dated', closesOn: '2026-12-12T23:30:00+05:30' },
      istDate(2026, 12, 12, 18, 0) // 18:00 UTC = 23:30 IST
    )
    expect(r.status).toBe('open')
    expect(r.daysLeft).toBe(0)
  })

  it('closed after midnight IST on the close date', () => {
    const r = getDeadlineStatus(
      { kind: 'dated', closesOn: '2026-12-12T23:59:00+05:30' },
      istDate(2026, 12, 12, 19, 0) // 19:00 UTC = 00:30 IST next day
    )
    expect(r.status).toBe('closed')
  })

  it('closing soon at exactly 30 days', () => {
    const r = getDeadlineStatus(
      { kind: 'dated', closesOn: '2027-01-11T23:59:00+05:30' },
      now
    )
    expect(r.status).toBe('closing_soon')
    expect(r.daysLeft).toBe(30)
  })

  it('open at 31 days', () => {
    const r = getDeadlineStatus(
      { kind: 'dated', closesOn: '2027-01-12T23:59:00+05:30' },
      now
    )
    expect(r.status).toBe('open')
    expect(r.daysLeft).toBe(31)
  })

  it('expected window label', () => {
    const r = getDeadlineStatus(
      { kind: 'expected', expectedMonths: 'Aug–Oct' },
      now
    )
    expect(r.status).toBe('expected')
    expect(r.label).toContain('Aug–Oct')
  })

  it('expected without months falls back gracefully', () => {
    const r = getDeadlineStatus({ kind: 'expected' }, now)
    expect(r.status).toBe('expected')
  })

  it('unknown kind degrades to unknown', () => {
    const r = getDeadlineStatus({ kind: 'bogus' as any }, now)
    expect(r.status).toBe('unknown')
  })

  it('dated without closesOn falls back to open', () => {
    const r = getDeadlineStatus({ kind: 'dated' as any }, now)
    expect(r.status).toBe('open')
  })

  it('rolling status', () => {
    const r = getDeadlineStatus({ kind: 'rolling' }, now)
    expect(r.status).toBe('rolling')
  })

  it('unknown status', () => {
    const r = getDeadlineStatus({ kind: 'unknown' }, now)
    expect(r.status).toBe('unknown')
  })

  it('expected when opensOn is in the future', () => {
    const r = getDeadlineStatus(
      { kind: 'dated', opensOn: '2027-01-01T00:00:00+05:30', closesOn: '2027-03-31T23:59:00+05:30' },
      now
    )
    expect(r.status).toBe('expected')
    expect(r.label).toBe('Opens 1 Jan 2027')
  })
})
