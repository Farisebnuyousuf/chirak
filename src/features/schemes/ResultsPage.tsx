import { useMemo, useState } from 'react'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { Button, LinkButton } from '@/components/Button'
import { EmptyState } from '@/components/EmptyState'
import { inputClass } from '@/lib/form'
import { DATA_CHECKED_LABEL } from '@/lib/copy'
import { schemes } from '@/data/schemes'
import { loadProfile, loadTracker, saveTracker } from '@/lib/storage'
import { removeTrackerEntry, upsertTrackerEntry } from '@/features/tracker/tracker'
import { SchemeCard } from './SchemeCard'
import {
  countsByStatus,
  evaluateAll,
  filterResults,
  sortAlphabetically,
  sortByBestMatch,
  sortByClosingSoon,
} from './results'
import type { EligibilityStatus } from '@/domain/eligibility/types'
import type { DeadlineStatus } from '@/domain/deadlines/deadlines'
import type { TrackerEntry } from '@/domain/schemas'

type SortKey = 'best' | 'closing' | 'az'

const statusOptions: { value: EligibilityStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'All statuses' },
  { value: 'eligible', label: 'Eligible' },
  { value: 'likely', label: 'Likely eligible' },
  { value: 'not_eligible', label: 'Not eligible' },
]

const windowOptions: { value: DeadlineStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'All deadlines' },
  { value: 'closing_soon', label: 'Closing soon' },
  { value: 'open', label: 'Open now' },
  { value: 'expected', label: 'Opening later' },
  { value: 'unknown', label: 'Date to be announced' },
]

export function ResultsPage() {
  const profile = useMemo(() => loadProfile(), [])
  const all = useMemo(() => evaluateAll(profile ?? {}, schemes), [profile])
  const counts = useMemo(() => countsByStatus(all), [all])

  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<EligibilityStatus | 'all'>('all')
  const [group, setGroup] = useState<'all' | 'central' | 'state'>('all')
  const [windowFilter, setWindowFilter] = useState<DeadlineStatus | 'all'>('all')
  const [sort, setSort] = useState<SortKey>('best')
  const [tracker, setTracker] = useState<TrackerEntry[]>(() => loadTracker())

  const filtered = useMemo(() => {
    const results = filterResults(all, {
      status: status === 'all' ? undefined : [status],
      group: group === 'all' ? undefined : [group],
      window: windowFilter === 'all' ? undefined : [windowFilter],
      query,
    })
    if (sort === 'closing') return sortByClosingSoon(results)
    if (sort === 'az') return sortAlphabetically(results)
    return sortByBestMatch(results)
  }, [all, status, group, windowFilter, query, sort])

  const savedIds = useMemo(
    () => new Set(tracker.map((entry) => entry.schemeId)),
    [tracker]
  )

  function handleSave(schemeId: string) {
    const existing = tracker.find((entry) => entry.schemeId === schemeId)
    const next = existing
      ? removeTrackerEntry(tracker, schemeId)
      : upsertTrackerEntry(tracker, schemeId, 'saved')
    setTracker(next)
    saveTracker(next)
  }

  const hasProfile = profile !== null && Object.keys(profile).length > 0
  const filtersActive =
    query.trim() !== '' || status !== 'all' || group !== 'all' || windowFilter !== 'all'

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl tracking-tight sm:text-4xl">Your matches</h1>
          <p className="mt-2 max-w-2xl text-muted">
            {all.length} post-matric schemes checked against your profile. Status
            is advisory — always confirm on the official portal.
          </p>
        </div>
        <LinkButton to="/profile" variant="secondary" size="sm">
          {hasProfile ? 'Edit profile' : 'Answer profile'}
        </LinkButton>
      </div>

      {!hasProfile && (
        <div className="mt-5 rounded-soft border border-[#e8d9ac] bg-[#fdf6e3] p-4 text-sm leading-relaxed text-[#6b4d00]">
          <strong className="font-semibold">You have not answered anything yet.</strong>{' '}
          Every scheme currently shows as Likely. Answer a few questions — even
          just category and income — to see firm matches and real exclusions.
        </div>
      )}

      <ul className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4" aria-label="Match summary">
        {[
          ['eligible', counts.eligible, 'Eligible'],
          ['likely', counts.likely, 'Likely'],
          ['not-eligible', counts.not_eligible, 'Not eligible'],
          ['accent', counts.closing_soon, 'Closing soon'],
        ].map(([tone, count, label]) => (
          <li
            key={label}
            className={`rounded-soft border p-3 ${
              tone === 'eligible'
                ? 'border-[#c4e3d1] bg-[#e7f4ec] text-[#0b5d3b]'
                : tone === 'likely'
                  ? 'border-[#ecd9a8] bg-[#fbf3df] text-[#7a5200]'
                  : tone === 'not-eligible'
                    ? 'border-[#d9dfdb] bg-[#eef1ef] text-[#4d5b55]'
                    : 'border-[#efe0b6] bg-[#fdf3dc] text-[#7a5200]'
            }`}
          >
            <span className="block text-2xl font-bold leading-none">{count}</span>
            <span className="mt-1 block text-xs font-semibold">{label}</span>
          </li>
        ))}
      </ul>

      <div className="mt-6 rounded-soft border border-[#e4ddcd] bg-surface p-4">
        <div className="flex items-center gap-2">
          <SlidersHorizontal aria-hidden="true" size={16} className="text-muted" />
          <h2 className="text-sm font-semibold">Find schemes</h2>
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative sm:col-span-2 lg:col-span-1">
            <label htmlFor="scheme-search" className="sr-only">
              Search schemes
            </label>
            <Search
              aria-hidden="true"
              size={16}
              className="pointer-events-none absolute left-3 top-3.5 text-muted"
            />
            <input
              id="scheme-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by name or provider"
              className={`${inputClass} pl-9`}
            />
          </div>

          <div>
            <label htmlFor="status-filter" className="sr-only">
              Filter by eligibility
            </label>
            <select
              id="status-filter"
              value={status}
              onChange={(event) =>
                setStatus(event.target.value as EligibilityStatus | 'all')
              }
              className={inputClass}
            >
              {statusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="window-filter" className="sr-only">
              Filter by deadline
            </label>
            <select
              id="window-filter"
              value={windowFilter}
              onChange={(event) =>
                setWindowFilter(event.target.value as DeadlineStatus | 'all')
              }
              className={inputClass}
            >
              {windowOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="sort-results" className="sr-only">
              Sort results
            </label>
            <select
              id="sort-results"
              value={sort}
              onChange={(event) => setSort(event.target.value as SortKey)}
              className={inputClass}
            >
              <option value="best">Best match</option>
              <option value="closing">Closing soon</option>
              <option value="az">A–Z</option>
            </select>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-xs font-semibold uppercase tracking-wide text-muted">
            Group
          </span>
          {(
            [
              ['all', 'All'],
              ['central', 'Central'],
              ['state', 'Kerala state'],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={group === value}
              onClick={() => setGroup(value)}
              className={`min-h-9 rounded-full border px-3 text-xs font-semibold ${
                group === value
                  ? 'border-primary bg-[#e7efe9] text-primary'
                  : 'border-[#d8d2c4] bg-surface text-muted'
              }`}
            >
              {label}
            </button>
          ))}
          {filtersActive && (
            <Button
              size="sm"
              variant="ghost"
              className="ml-auto"
              onClick={() => {
                setQuery('')
                setStatus('all')
                setGroup('all')
                setWindowFilter('all')
              }}
            >
              <X aria-hidden="true" size={15} />
              Clear filters
            </Button>
          )}
        </div>
      </div>

      <p className="mt-5 text-sm text-muted" aria-live="polite">
        Showing {filtered.length} of {all.length} schemes
      </p>

      {filtered.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            title="No schemes match these filters"
            action={
              <Button
                variant="secondary"
                onClick={() => {
                  setQuery('')
                  setStatus('all')
                  setGroup('all')
                  setWindowFilter('all')
                }}
              >
                Clear filters
              </Button>
            }
          >
            Try a different search term, or clear the filters to see every
            scheme.
          </EmptyState>
        </div>
      ) : (
        <ul className="mt-4 grid gap-4 xl:grid-cols-2">
          {filtered.map((result) => (
            <li key={result.scheme.id}>
              <SchemeCard
                result={result}
                saved={savedIds.has(result.scheme.id)}
                onSave={handleSave}
              />
            </li>
          ))}
        </ul>
      )}

      <p className="mt-8 text-xs leading-relaxed text-muted">
        {DATA_CHECKED_LABEL}. Dates use Asia/Kolkata. “Likely eligible” means a
        rule depends on an answer you skipped or a detail we could not verify.
      </p>
    </div>
  )
}
