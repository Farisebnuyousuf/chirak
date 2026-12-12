import { z } from 'zod'
import { profileSchema } from './profile'
import { trackerSchema } from './tracker'

export const importBundleSchema = z.object({
  schemaVersion: z.literal(1),
  exportedAt: z.string().datetime({ offset: true }),
  profile: profileSchema.nullable(),
  tracker: trackerSchema,
})

export type ImportBundle = z.infer<typeof importBundleSchema>

export const MAX_IMPORT_BYTES = 100 * 1024 // 100 KB
