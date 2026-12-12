import type { Scheme } from '@/domain/schemas'
import type { Evaluation, EligibilityStatus } from '@/domain/eligibility/types'
import { evaluateScheme } from '@/domain/eligibility/engine'
import { getDeadlineStatus, type DeadlineInfo, type DeadlineStatus } from '@/domain/deadlines/deadlines'

export interface SchemeResult {
  scheme: Scheme
  evaluation: Evaluation
  deadline: DeadlineInfo
}

export function evaluateAll(
  profile: Parameters<typeof evaluateScheme>[0],
  schemes: Scheme[],
  now: Date = new Date()
): SchemeResult[] {
  return schemes.map((scheme) => ({
    scheme,
    evaluation: evaluateScheme(profile, scheme),
    deadline: getDeadlineStatus(scheme.window, now),
  }))
}

const statusRank: Record<EligibilityStatus, number> = {
  eligible: 0,
  likely: 1,
  not_eligible: 2,
}

const deadlineRank: Record<DeadlineStatus, number> = {
  closing_soon: 0,
  open: 1,
  expected: 2,
  rolling: 3,
  unknown: 4,
  closed: 5,
}

function compareDeadline(a: SchemeResult, b: SchemeResult): number {
  const rank = deadlineRank[a.deadline.status] - deadlineRank[b.deadline.status]
  if (rank !== 0) return rank
  const aDays = a.deadline.daysLeft ?? Number.MAX_SAFE_INTEGER
  const bDays = b.deadline.daysLeft ?? Number.MAX_SAFE_INTEGER
  return aDays - bDays
}

export function sortByBestMatch(results: SchemeResult[]): SchemeResult[] {
  return [...results].sort((a, b) => {
    const rank = statusRank[a.evaluation.status] - statusRank[b.evaluation.status]
    if (rank !== 0) return rank
    return compareDeadline(a, b)
  })
}

export function sortByClosingSoon(results: SchemeResult[]): SchemeResult[] {
  return [...results].sort((a, b) => {
    const rank = compareDeadline(a, b)
    if (rank !== 0) return rank
    return statusRank[a.evaluation.status] - statusRank[b.evaluation.status]
  })
}

export function sortAlphabetically(results: SchemeResult[]): SchemeResult[] {
  return [...results].sort((a, b) =>
    a.scheme.name.localeCompare(b.scheme.name, 'en')
  )
}

export function countsByStatus(results: SchemeResult[]): {
  eligible: number
  likely: number
  not_eligible: number
  closing_soon: number
} {
  return {
    eligible: results.filter((r) => r.evaluation.status === 'eligible').length,
    likely: results.filter((r) => r.evaluation.status === 'likely').length,
    not_eligible: results.filter((r) => r.evaluation.status === 'not_eligible')
      .length,
    closing_soon: results.filter((r) => r.deadline.status === 'closing_soon')
      .length,
  }
}

export interface ResultFilters {
  status?: EligibilityStatus[]
  group?: string[]
  window?: DeadlineStatus[]
  query?: string
}

export function filterResults(
  results: SchemeResult[],
  filters: ResultFilters
): SchemeResult[] {
  const query = filters.query?.trim().toLowerCase() ?? ''
  return results.filter((result) => {
    if (filters.status?.length && !filters.status.includes(result.evaluation.status)) {
      return false
    }
    if (filters.group?.length && !filters.group.includes(result.scheme.group)) {
      return false
    }
    if (
      filters.window?.length &&
      !filters.window.includes(result.deadline.status)
    ) {
      return false
    }
    if (query) {
      const haystack = [
        result.scheme.name,
        result.scheme.provider,
        result.scheme.summary,
        result.scheme.benefit,
      ]
        .join(' ')
        .toLowerCase()
      if (!haystack.includes(query)) return false
    }
    return true
  })
}
