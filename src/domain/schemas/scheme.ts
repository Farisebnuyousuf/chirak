import { z } from 'zod'
import type { Rule } from '../eligibility/types'

export const schemeWindowSchema = z
  .object({
    opensOn: z.string().datetime({ offset: true }).optional(),
    closesOn: z.string().datetime({ offset: true }).optional(),
    expectedMonths: z.string().optional(),
    kind: z.enum(['dated', 'expected', 'rolling', 'unknown']),
  })
  .refine(
    (w) => !(w.kind === 'dated' && !w.closesOn),
    { message: 'dated windows require closesOn', path: ['closesOn'] }
  )
  .refine(
    (w) => !(w.kind === 'expected' && !w.expectedMonths),
    { message: 'expected windows require expectedMonths', path: ['expectedMonths'] }
  )

export const profileFieldSchema = z.enum([
  'category',
  'isMinority',
  'gender',
  'familyIncome',
  'disabilityPercent',
  'specialCircumstance',
  'receivingOtherScholarship',
  'branch',
  'year',
  'institutionType',
  'institutionState',
  'aicteApproved',
  'domicile',
])

const numericFieldSchema = z.enum(['familyIncome', 'disabilityPercent'])

const leafSchema = z.discriminatedUnion('op', [
  z.object({
    op: z.literal('eq'),
    field: profileFieldSchema,
    value: z.union([z.string(), z.number(), z.boolean()]),
    label: z.string().min(1),
  }),
  z.object({
    op: z.literal('in'),
    field: profileFieldSchema,
    values: z.array(z.union([z.string(), z.number()])).nonempty(),
    label: z.string().min(1),
  }),
  z.object({
    op: z.enum(['lte', 'gte', 'lt', 'gt']),
    field: numericFieldSchema,
    value: z.number(),
    label: z.string().min(1),
  }),
  z.object({
    op: z.literal('between'),
    field: numericFieldSchema,
    min: z.number(),
    max: z.number(),
    label: z.string().min(1),
  }),
  z.object({
    op: z.literal('truthy'),
    field: profileFieldSchema,
    label: z.string().min(1),
  }),
])

export const ruleSchema: z.ZodType<Rule> = z.lazy(() =>
  z.union([
    z.object({ all: z.array(ruleSchema).nonempty() }),
    z.object({ any: z.array(ruleSchema).nonempty() }),
    z.object({ not: ruleSchema }),
    leafSchema,
  ]) as z.ZodType<Rule>
)

export const schemeSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  provider: z.string().min(1),
  group: z.enum(['central', 'state', 'private']),
  summary: z.string().min(1),
  benefit: z.string().min(1),
  institutionTypes: z
    .array(z.enum(['govt', 'aided', 'private']))
    .nonempty(),
  requiresAicte: z.boolean().optional(),
  stateScope: z.enum(['kerala', 'india']),
  verification: z.enum(['verified', 'partial']),
  criteria: ruleSchema,
  documents: z.array(z.string()).min(1),
  applyUrl: z.string().url(),
  infoUrl: z.string().url().optional(),
  academicYear: z.string().min(1),
  window: schemeWindowSchema,
  lastVerified: z.string().datetime({ offset: true }),
  sourceUrl: z.string().url(),
  notes: z.string().optional(),
})

export type Scheme = z.infer<typeof schemeSchema>

export type SchemeWindow = z.infer<typeof schemeWindowSchema>
