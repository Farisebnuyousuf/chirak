import { describe, it, expect } from 'vitest'
import { trackerEntrySchema, trackerSchema } from './tracker'

describe('trackerEntrySchema', () => {
  it('accepts a valid tracker entry', () => {
    const result = trackerEntrySchema.safeParse({
      schemeId: 'aicte-pragati-diploma',
      state: 'saved',
      note: 'Applied online',
      updatedAt: '2026-12-12T10:00:00+05:30',
    })
    expect(result.success).toBe(true)
  })

  it('rejects invalid state', () => {
    const result = trackerEntrySchema.safeParse({
      schemeId: 'x',
      state: 'won',
      updatedAt: '2026-12-12T10:00:00+05:30',
    })
    expect(result.success).toBe(false)
  })

  it('rejects note over 500 chars', () => {
    const result = trackerEntrySchema.safeParse({
      schemeId: 'x',
      state: 'saved',
      note: 'a'.repeat(501),
      updatedAt: '2026-12-12T10:00:00+05:30',
    })
    expect(result.success).toBe(false)
  })
})

describe('trackerSchema', () => {
  it('rejects more than 100 entries', () => {
    const entries = Array.from({ length: 101 }, (_, i) => ({
      schemeId: `s${i}`,
      state: 'saved' as const,
      updatedAt: '2026-12-12T10:00:00+05:30',
    }))
    const result = trackerSchema.safeParse(entries)
    expect(result.success).toBe(false)
  })
})
