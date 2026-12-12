import { describe, it, expect } from 'vitest'
import { removeTrackerEntry, upsertTrackerEntry } from './tracker'
import type { TrackerEntry } from '@/domain/schemas'

const entry = (schemeId: string, state: TrackerEntry['state'] = 'saved'): TrackerEntry => ({
  schemeId,
  state,
  updatedAt: '2026-12-01T10:00:00+05:30',
})

describe('upsertTrackerEntry', () => {
  it('creates a single entry for a new scheme', () => {
    const next = upsertTrackerEntry([], 'aicte-pragati-diploma', 'saved')
    expect(next).toHaveLength(1)
    expect(next[0].schemeId).toBe('aicte-pragati-diploma')
    expect(next[0].state).toBe('saved')
  })

  it('updates the existing entry instead of duplicating it', () => {
    const first = upsertTrackerEntry([], 'aicte-pragati-diploma', 'saved')
    const second = upsertTrackerEntry(first, 'aicte-pragati-diploma', 'applied')
    expect(second).toHaveLength(1)
    expect(second[0].state).toBe('applied')
    expect(second[0].updatedAt >= first[0].updatedAt).toBe(true)
  })

  it('keeps an existing note when no new note is passed', () => {
    const first = upsertTrackerEntry([], 'oec-post-matric-kerala', 'saved', 'Need income certificate')
    const second = upsertTrackerEntry(first, 'oec-post-matric-kerala', 'applied')
    expect(second[0].note).toBe('Need income certificate')
  })

  it('does not mutate the input array', () => {
    const original = [entry('a')]
    const next = upsertTrackerEntry(original, 'b', 'saved')
    expect(original).toHaveLength(1)
    expect(next).toHaveLength(2)
  })
})

describe('removeTrackerEntry', () => {
  it('removes only the matching scheme', () => {
    const entries = [entry('a'), entry('b')]
    expect(removeTrackerEntry(entries, 'a')).toEqual([entry('b')])
  })

  it('is a no-op when the scheme is missing', () => {
    const entries = [entry('a')]
    expect(removeTrackerEntry(entries, 'missing')).toEqual(entries)
  })
})
