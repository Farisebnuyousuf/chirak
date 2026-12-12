import type { Reason } from '@/domain/eligibility/types'

export function groupReasons(reasons: Reason[]): {
  met: Reason[]
  unknown: Reason[]
  missing: Reason[]
} {
  return {
    met: reasons.filter((reason) => reason.status === 'pass'),
    unknown: reasons.filter((reason) => reason.status === 'unknown'),
    missing: reasons.filter((reason) => reason.status === 'fail'),
  }
}
