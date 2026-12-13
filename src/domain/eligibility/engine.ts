import type { Profile, Rule, Leaf, Evaluation, Reason, CriterionStatus, EligibilityStatus } from './types'
import type { Scheme } from '../schemas'

function leafValue(profile: Profile, field: string): unknown {
  return profile[field as keyof Profile]
}

const enumLabels: Record<string, string> = {
  general: 'General',
  ews: 'EWS',
  obc: 'OBC',
  oec: 'OEC',
  sebc: 'SEBC',
  sc: 'SC',
  st: 'ST',
  female: 'Female',
  male: 'Male',
  other: 'Other',
  undisclosed: 'prefer not to say',
  govt: 'Government',
  aided: 'Aided',
  private: 'Private',
  kerala: 'Kerala',
  orphan: 'Orphan',
  covid_bereaved: 'COVID-bereaved',
  martyr_ward: "Martyr's ward",
  critical_illness_family: 'Critical illness in family',
}

function formatValue(v: unknown): string {
  if (typeof v === 'number') return v.toLocaleString('en-IN')
  if (typeof v === 'boolean') return v ? 'yes' : 'no'
  const raw = String(v)
  return enumLabels[raw] ?? raw.replace(/_/g, ' ')
}

function formatNumberForField(field: 'familyIncome' | 'disabilityPercent', v: number): string {
  return field === 'familyIncome'
    ? `₹${v.toLocaleString('en-IN')}`
    : `${v}%`
}

function evaluateLeaf(profile: Profile, leaf: Leaf): {
  status: CriterionStatus
  reasons: Reason[]
} {
  const value = leafValue(profile, leaf.field)
  if (value === undefined || value === null) {
    return {
      status: 'unknown',
      reasons: [{ label: leaf.label, status: 'unknown', detail: 'not provided' }],
    }
  }

  let status: CriterionStatus
  let detail: string | undefined

  switch (leaf.op) {
    case 'eq':
      status = value === leaf.value ? 'pass' : 'fail'
      detail = `you entered ${formatValue(value)}`
      break
    case 'in':
      status = leaf.values.includes(value as string | number) ? 'pass' : 'fail'
      detail = `you entered ${formatValue(value)}`
      break
    case 'lte':
      status = (value as number) <= leaf.value ? 'pass' : 'fail'
      detail = `you entered ${formatNumberForField(leaf.field, value as number)}`
      break
    case 'gte':
      status = (value as number) >= leaf.value ? 'pass' : 'fail'
      detail = `you entered ${formatNumberForField(leaf.field, value as number)}`
      break
    case 'lt':
      status = (value as number) < leaf.value ? 'pass' : 'fail'
      detail = `you entered ${formatNumberForField(leaf.field, value as number)}`
      break
    case 'gt':
      status = (value as number) > leaf.value ? 'pass' : 'fail'
      detail = `you entered ${formatNumberForField(leaf.field, value as number)}`
      break
    case 'between':
      status = (value as number) >= leaf.min && (value as number) <= leaf.max ? 'pass' : 'fail'
      detail = `you entered ${formatNumberForField(leaf.field, value as number)}`
      break
    case 'truthy':
      status = value === true ? 'pass' : 'fail'
      detail = value === true ? 'yes' : 'no'
      break
    default:
      status = 'unknown'
      detail = 'unsupported rule'
  }

  return {
    status,
    reasons: [{ label: leaf.label, status, detail }],
  }
}

function combineAll(results: { status: CriterionStatus; reasons: Reason[] }[]): {
  status: CriterionStatus
  reasons: Reason[]
} {
  const reasons = results.flatMap((r) => r.reasons)
  const hasFail = results.some((r) => r.status === 'fail')
  const hasUnknown = results.some((r) => r.status === 'unknown')
  if (hasFail) return { status: 'fail', reasons }
  if (hasUnknown) return { status: 'unknown', reasons }
  return { status: 'pass', reasons }
}

function combineAny(results: { status: CriterionStatus; reasons: Reason[] }[]): {
  status: CriterionStatus
  reasons: Reason[]
} {
  const reasons = results.flatMap((r) => r.reasons)
  const hasPass = results.some((r) => r.status === 'pass')
  const hasUnknown = results.some((r) => r.status === 'unknown')
  if (hasPass) return { status: 'pass', reasons }
  if (hasUnknown) return { status: 'unknown', reasons }
  return { status: 'fail', reasons }
}

export function evaluateRule(
  profile: Profile,
  rule: Rule
): { status: CriterionStatus; reasons: Reason[] } {
  if ('all' in rule) {
    const results = rule.all.map((r) => evaluateRule(profile, r))
    return combineAll(results)
  }
  if ('any' in rule) {
    const results = rule.any.map((r) => evaluateRule(profile, r))
    return combineAny(results)
  }
  if ('not' in rule) {
    const inner = evaluateRule(profile, rule.not)
    if (inner.status === 'unknown') return inner
    return {
      status: inner.status === 'pass' ? 'fail' : 'pass',
      reasons: inner.reasons,
    }
  }
  return evaluateLeaf(profile, rule)
}

function gateReason(label: string, detail: string): Reason {
  return { label, status: 'fail', detail }
}

function checkGates(profile: Profile, scheme: Scheme): Reason[] {
  const reasons: Reason[] = []

  if (
    scheme.institutionTypes &&
    !scheme.institutionTypes.includes(profile.institutionType ?? 'private')
  ) {
    if (profile.institutionType === undefined) {
      reasons.push({
        label: 'Institution type',
        status: 'unknown',
        detail: 'not provided',
      })
    } else {
      reasons.push(
        gateReason(
          'Institution type',
          `this scheme is for ${scheme.institutionTypes.join(' / ')} institutions`
        )
      )
    }
  }

  if (scheme.requiresAicte === true) {
    if (profile.aicteApproved === undefined) {
      reasons.push({
        label: 'AICTE-approved institution',
        status: 'unknown',
        detail: 'not provided',
      })
    } else if (profile.aicteApproved === false) {
      reasons.push(
        gateReason(
          'AICTE-approved institution',
          'your institution is not AICTE-approved'
        )
      )
    }
  }

  if (scheme.stateScope === 'kerala' && profile.domicile === 'other') {
    reasons.push(
      gateReason('Domicile', 'this scheme is for Kerala domicile students')
    )
  }
  if (scheme.stateScope === 'kerala' && profile.domicile === undefined) {
    reasons.push({
      label: 'Domicile',
      status: 'unknown',
      detail: 'not provided',
    })
  }

  return reasons
}

export function evaluateScheme(profile: Profile, scheme: Scheme): Evaluation {
  const gateReasons = checkGates(profile, scheme)

  // A failed gate short-circuits to not eligible
  const failedGate = gateReasons.some((r) => r.status === 'fail')
  if (failedGate) {
    return {
      status: 'not_eligible',
      reasons: gateReasons,
    }
  }

  const unknownGate = gateReasons.some((r) => r.status === 'unknown')
  const ruleResult = evaluateRule(profile, scheme.criteria)
  const allReasons = [...gateReasons, ...ruleResult.reasons]

  let status: EligibilityStatus
  if (ruleResult.status === 'fail') {
    status = 'not_eligible'
  } else if (ruleResult.status === 'unknown' || unknownGate) {
    status = 'likely'
  } else {
    status = 'eligible'
  }

  // Partial verification caps at likely
  if (scheme.verification === 'partial' && status === 'eligible') {
    status = 'likely'
    allReasons.push({
      label: 'Eligibility terms not fully verified',
      status: 'unknown',
      detail: 'check the official page before applying',
    })
  }

  return { status, reasons: allReasons }
}

export { type Scheme }
