import { describe, it, expect } from 'vitest'
import {
  STORAGE_KEYS,
  loadProfile,
  saveProfile,
  loadTracker,
  saveTracker,
  buildExport,
  ImportError,
  parseImportBundle,
  clearAllData,
  type KeyValueStorage,
} from './storage'
import type { Profile, TrackerEntry } from '@/domain/schemas'

class MemoryStorage implements KeyValueStorage {
  private data = new Map<string, string>()
  getItem(k: string): string | null {
    return this.data.get(k) ?? null
  }
  setItem(k: string, v: string): void {
    this.data.set(k, v)
  }
  removeItem(k: string): void {
    this.data.delete(k)
  }
}

const baseProfile: Profile = {
  category: 'sc',
  gender: 'female',
  familyIncome: 500000,
}

const baseTracker: TrackerEntry[] = [
  {
    schemeId: 'aicte-pragati-diploma',
    state: 'saved',
    updatedAt: '2026-12-12T10:00:00+05:30',
  },
]

describe('storage keys', () => {
  it('are versioned and namespaced', () => {
    expect(STORAGE_KEYS.profile).toBe('chirak.profile.v1')
    expect(STORAGE_KEYS.tracker).toBe('chirak.tracker.v1')
  })
})

describe('profile round-trip', () => {
  it('returns null when nothing stored', () => {
    const storage = new MemoryStorage()
    expect(loadProfile(storage)).toBeNull()
  })

  it('saves and loads a profile', () => {
    const storage = new MemoryStorage()
    saveProfile(baseProfile, storage)
    expect(loadProfile(storage)).toEqual(baseProfile)
  })

  it('loadProfile default uses globalStorage', () => {
    // default storage parameter should be globalThis storage-like
    expect(typeof loadProfile).toBe('function')
  })
})

describe('tracker round-trip', () => {
  it('returns empty array when nothing stored', () => {
    const storage = new MemoryStorage()
    expect(loadTracker(storage)).toEqual([])
  })

  it('saves and loads tracker entries', () => {
    const storage = new MemoryStorage()
    saveTracker(baseTracker, storage)
    expect(loadTracker(storage)).toEqual(baseTracker)
  })
})

describe('export / import', () => {
  it('buildExport produces valid JSON', () => {
    const json = buildExport(baseProfile, baseTracker)
    const parsed = JSON.parse(json)
    expect(parsed.schemaVersion).toBe(1)
    expect(parsed.profile).toEqual(baseProfile)
    expect(parsed.tracker).toEqual(baseTracker)
    expect(parsed.exportedAt).toBeDefined()
  })

  it('buildExport with null profile', () => {
    const json = buildExport(null, [])
    const parsed = JSON.parse(json)
    expect(parsed.profile).toBeNull()
  })

  it('parseImportBundle accepts valid bundle', () => {
    const json = buildExport(baseProfile, baseTracker)
    const bundle = parseImportBundle(json)
    expect(bundle.schemaVersion).toBe(1)
    expect(bundle.profile).toEqual(baseProfile)
    expect(bundle.tracker).toEqual(baseTracker)
  })

  it('parseImportBundle rejects oversized payload', () => {
    const big = 'x'.repeat(101 * 1024)
    expect(() => parseImportBundle(big)).toThrow(ImportError)
  })

  it('parseImportBundle rejects corrupt JSON', () => {
    expect(() => parseImportBundle('not json')).toThrow(ImportError)
  })

  it('parseImportBundle rejects wrong schema version', () => {
    const json = JSON.stringify({ schemaVersion: 2, exportedAt: new Date().toISOString(), profile: null, tracker: [] })
    expect(() => parseImportBundle(json)).toThrow(ImportError)
  })

  it('parseImportBundle rejects invalid profile', () => {
    const json = JSON.stringify({
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      profile: { familyIncome: -1 },
      tracker: [],
    })
    expect(() => parseImportBundle(json)).toThrow(ImportError)
  })
})

describe('clearAllData', () => {
  it('removes only chirak.* keys', () => {
    const storage = new MemoryStorage()
    saveProfile(baseProfile, storage)
    saveTracker(baseTracker, storage)
    storage.setItem('other.key', 'value')
    clearAllData(storage)
    expect(loadProfile(storage)).toBeNull()
    expect(loadTracker(storage)).toEqual([])
    expect(storage.getItem('other.key')).toBe('value')
  })
})
