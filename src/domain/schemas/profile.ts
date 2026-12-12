import { z } from 'zod'

export const profileSchema = z.object({
  category: z
    .enum(['general', 'obc', 'oec', 'sebc', 'sc', 'st', 'ews'])
    .optional(),
  isMinority: z.boolean().optional(),
  gender: z.enum(['female', 'male', 'other', 'undisclosed']).optional(),
  familyIncome: z.number().nonnegative().max(100000000).optional(),
  disabilityPercent: z.number().min(0).max(100).optional(),
  specialCircumstance: z
    .enum([
      'none',
      'orphan',
      'covid_bereaved',
      'martyr_ward',
      'critical_illness_family',
      'other',
      'unknown',
    ])
    .optional(),
  receivingOtherScholarship: z.boolean().optional(),
  branch: z
    .enum([
      'civil',
      'mechanical',
      'electrical',
      'electronics',
      'computer',
      'automobile',
      'chemical',
      'other',
    ])
    .optional(),
  year: z.enum(['1', '2', '3']).optional(),
  institutionType: z.enum(['govt', 'aided', 'private']).optional(),
  institutionState: z.enum(['kerala', 'outside']).optional(),
  aicteApproved: z.boolean().optional(),
  domicile: z.enum(['kerala', 'other']).optional(),
})

export type Profile = z.infer<typeof profileSchema>
