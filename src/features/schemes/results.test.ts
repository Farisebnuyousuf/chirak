import { describe, it, expect } from 'vitest'
import {
  countsByStatus,
  filterResults,
  sortByBestMatch,
  type SchemeResult,
} from './results'
import type { EligibilityStatus } from '@/domain/eligibility/types'
import type { DeadlineInfo, DeadlineStatus } from '@/domain/deadlines/deadlines'
import type { Scheme } from '@/domain/schemas'

function makeResult(
  name: string,
  status: EligibilityStatus,
  deadlineStatus: DeadlineStatus,
  daysLeft?: number,
  provider = 'Provider'
): SchemeResult {
  const scheme = {
    id: name.toLowerCase().replace(/\s+/g, '-'),
    name,
    provider,
    group: 'central',
    summary: `${name} summary`,
    benefit: '₹50,000',
    institutionTypes: ['govt'],
    stateScope: 'india',
    verification: 'verified',
    criteria: { all: [] },
    documents: [],
    applyUrl: 'https://example.com',
    academicYear: '2026-27',
    window: { kind: 'unknown' },
    lastVerified: '2026-12-12T00:00:00+05:30',
    sourceUrl: 'https://example.com',
  } as unknown as Scheme
  const deadline: DeadlineInfo = {
    status: deadlineStatus,
    daysLeft,
    label: deadlineStatus,
  }
  return {
    scheme,
    evaluation: { status, reasons: [] },
    deadline,
  }
}

describe('sortByBestMatch', () => {
  it('orders eligible → likely → not eligible', () => {
    const results = [
      makeResult('C', 'not_eligible', 'open'),
      makeResult('A', 'eligible', 'open'),
      makeResult('B', 'likely', 'open'),
    ]
    expect(sortByBestMatch(results).map((r) => r.scheme.name)).toEqual([
      'A',
      'B',
      'C',
    ])
  })

  it('puts closing-soon schemes first within the same status', () => {
    const results = [
      makeResult('Later', 'eligible', 'open', 90),
      makeResult('Urgent', 'eligible', 'closing_soon', 4),
      makeResult('Unknown', 'eligible', 'unknown'),
    ]
    expect(sortByBestMatch(results).map((r) => r.scheme.name)).toEqual([
      'Urgent',
      'Later',
      'Unknown',
    ])
  })

  it('puts closed schemes last within the same status', () => {
    const results = [
      makeResult('Closed', 'eligible', 'closed'),
      makeResult('Open', 'eligible', 'open', 45),
    ]
    expect(sortByBestMatch(results).map((r) => r.scheme.name)).toEqual([
      'Open',
      'Closed',
    ])
  })

  it('is stable and does not mutate the input', () => {
    const results = [makeResult('B', 'likely', 'open'), makeResult('A', 'eligible', 'open')]
    const sorted = sortByBestMatch(results)
    expect(results.map((r) => r.scheme.name)).toEqual(['B', 'A'])
    expect(sorted.map((r) => r.scheme.name)).toEqual(['A', 'B'])
  })
})

describe('countsByStatus', () => {
  it('counts each eligibility status and closing-soon windows', () => {
    const counts = countsByStatus([
      makeResult('A', 'eligible', 'closing_soon', 2),
      makeResult('B', 'likely', 'closing_soon', 8),
      makeResult('C', 'not_eligible', 'open'),
      makeResult('D', 'likely', 'unknown'),
    ])
    expect(counts).toEqual({
      eligible: 1,
      likely: 2,
      not_eligible: 1,
      closing_soon: 2,
    })
  })
})

describe('filterResults', () => {
  const results = [
    makeResult('AICTE Pragati', 'eligible', 'closing_soon', 5, 'AICTE'),
    makeResult('OEC Kerala', 'likely', 'open', 50, 'Government of Kerala'),
    makeResult('Minority Scheme', 'not_eligible', 'unknown', undefined, 'MoMA'),
  ]

  it('filters by status', () => {
    expect(filterResults(results, { status: ['likely'] })).toHaveLength(1)
  })

  it('filters by group', () => {
    expect(filterResults(results, { group: ['state'] })).toHaveLength(0)
  })

  it('matches queries against name and provider, case-insensitively', () => {
    expect(filterResults(results, { query: 'pragati' })).toHaveLength(1)
    expect(filterResults(results, { query: 'KERALA' })).toHaveLength(1)
    expect(filterResults(results, { query: 'nobody' })).toHaveLength(0)
  })

  it('filters by deadline window', () => {
    expect(filterResults(results, { window: ['closing_soon'] })).toHaveLength(1)
  })

  it('returns everything with no filters', () => {
    expect(filterResults(results, {})).toHaveLength(3)
  })
})
