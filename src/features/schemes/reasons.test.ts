import { describe, it, expect } from 'vitest'
import { groupReasons } from './reasons'

describe('groupReasons', () => {
  it('splits reasons by status without changing order', () => {
    const grouped = groupReasons([
      { label: 'A', status: 'pass' },
      { label: 'B', status: 'unknown' },
      { label: 'C', status: 'fail' },
      { label: 'D', status: 'pass' },
    ])
    expect(grouped.met.map((r) => r.label)).toEqual(['A', 'D'])
    expect(grouped.unknown.map((r) => r.label)).toEqual(['B'])
    expect(grouped.missing.map((r) => r.label)).toEqual(['C'])
  })

  it('returns empty groups for no reasons', () => {
    expect(groupReasons([])).toEqual({ met: [], unknown: [], missing: [] })
  })
})
