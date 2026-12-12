import type { TrackerEntry } from '@/domain/schemas'

export function upsertTrackerEntry(
  entries: TrackerEntry[],
  schemeId: string,
  state: TrackerEntry['state'],
  note?: string
): TrackerEntry[] {
  const existing = entries.find((entry) => entry.schemeId === schemeId)
  const updatedAt = new Date().toISOString()
  if (existing) {
    return entries.map((entry) =>
      entry.schemeId === schemeId
        ? { ...entry, state, note: note ?? entry.note, updatedAt }
        : entry
    )
  }
  return [...entries, { schemeId, state, note, updatedAt }]
}

export function removeTrackerEntry(
  entries: TrackerEntry[],
  schemeId: string
): TrackerEntry[] {
  return entries.filter((entry) => entry.schemeId !== schemeId)
}
