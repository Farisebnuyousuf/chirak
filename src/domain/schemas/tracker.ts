import { z } from 'zod'

export const trackerEntrySchema = z.object({
  schemeId: z.string().min(1),
  state: z.enum(['saved', 'applied', 'awarded']),
  note: z.string().max(500).optional(),
  updatedAt: z.string().datetime({ offset: true }),
})

export type TrackerEntry = z.infer<typeof trackerEntrySchema>

export type TrackerState = TrackerEntry[]

export const trackerSchema = z.array(trackerEntrySchema).max(100)
