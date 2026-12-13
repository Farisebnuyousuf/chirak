import type { Profile } from '../schemas'

export type { Profile }
export type Field = keyof Profile

export type NumericField = 'familyIncome' | 'disabilityPercent'

export type CriterionStatus = 'pass' | 'fail' | 'unknown'

export type EligibilityStatus = 'eligible' | 'likely' | 'not_eligible'

export interface Reason {
  label: string
  status: CriterionStatus
  detail?: string
}

export interface Evaluation {
  status: EligibilityStatus
  reasons: Reason[]
}

export interface LeafEq {
  op: 'eq'
  field: Field
  value: string | number | boolean
  label: string
}

export interface LeafIn {
  op: 'in'
  field: Field
  values: (string | number)[]
  label: string
}

export interface LeafComparison {
  op: 'lte' | 'gte' | 'lt' | 'gt'
  field: NumericField
  value: number
  label: string
}

export interface LeafBetween {
  op: 'between'
  field: NumericField
  min: number
  max: number
  label: string
}

export interface LeafTruthy {
  op: 'truthy'
  field: Field
  label: string
}

export type Leaf = LeafEq | LeafIn | LeafComparison | LeafBetween | LeafTruthy

export interface RuleAll { all: Rule[] }
export interface RuleAny { any: Rule[] }
export interface RuleNot { not: Rule }

export type Rule = RuleAll | RuleAny | RuleNot | Leaf

export interface GateResult {
  passed: boolean
  reason?: Reason
}
