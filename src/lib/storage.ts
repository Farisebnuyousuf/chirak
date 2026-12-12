import type { Profile, TrackerEntry, ImportBundle } from '@/domain/schemas'
import { MAX_IMPORT_BYTES, importBundleSchema } from '@/domain/schemas'

export const STORAGE_KEYS = {
  profile: 'chirak.profile.v1',
  tracker: 'chirak.tracker.v1',
} as const

export interface KeyValueStorage {
  getItem(k: string): string | null
  setItem(k: string, v: string): void
  removeItem(k: string): void
}

const defaultStorage: KeyValueStorage = {
  getItem(k: string): string | null {
    return typeof localStorage !== 'undefined' ? localStorage.getItem(k) : null
  },
  setItem(k: string, v: string): void {
    if (typeof localStorage !== 'undefined') localStorage.setItem(k, v)
  },
  removeItem(k: string): void {
    if (typeof localStorage !== 'undefined') localStorage.removeItem(k)
  },
}

export function loadProfile(storage: KeyValueStorage = defaultStorage): Profile | null {
  const raw = storage.getItem(STORAGE_KEYS.profile)
  if (!raw) return null
  try {
    return JSON.parse(raw) as Profile
  } catch {
    storage.removeItem(STORAGE_KEYS.profile)
    return null
  }
}

export function saveProfile(profile: Profile, storage: KeyValueStorage = defaultStorage): void {
  storage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile))
}

export function loadTracker(storage: KeyValueStorage = defaultStorage): TrackerEntry[] {
  const raw = storage.getItem(STORAGE_KEYS.tracker)
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed)) return parsed as TrackerEntry[]
    return []
  } catch {
    storage.removeItem(STORAGE_KEYS.tracker)
    return []
  }
}

export function saveTracker(
  entries: TrackerEntry[],
  storage: KeyValueStorage = defaultStorage
): void {
  storage.setItem(STORAGE_KEYS.tracker, JSON.stringify(entries))
}

export function buildExport(
  profile: Profile | null,
  tracker: TrackerEntry[]
): string {
  const bundle: ImportBundle = {
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    profile,
    tracker,
  }
  return JSON.stringify(bundle)
}

export class ImportError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ImportError'
  }
}

export function parseImportBundle(json: string): ImportBundle {
  if (json.length > MAX_IMPORT_BYTES) {
    throw new ImportError('Import file is too large (max 100 KB).')
  }
  let raw: unknown
  try {
    raw = JSON.parse(json)
  } catch {
    throw new ImportError('Could not read the import file — it is not valid JSON.')
  }
  const parsed = importBundleSchema.safeParse(raw)
  if (!parsed.success) {
    throw new ImportError('Import file does not match the expected data format.')
  }
  return parsed.data
}

export function clearAllData(storage: KeyValueStorage = defaultStorage): void {
  storage.removeItem(STORAGE_KEYS.profile)
  storage.removeItem(STORAGE_KEYS.tracker)
}
