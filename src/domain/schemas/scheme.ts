import { z } from 'zod'
import { profileSchema } from './profile'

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
  criteria: z.lazy(() => z.any()), // validated separately in engine tests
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
