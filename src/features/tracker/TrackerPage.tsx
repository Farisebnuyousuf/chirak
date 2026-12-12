import { useCallback, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Bookmark, CheckCircle2, Trash2 } from 'lucide-react'
import { Button, LinkButton } from '@/components/Button'
import { EmptyState } from '@/components/EmptyState'
import { Card, CardBody } from '@/components/Card'
import { Badge } from '@/components/Badge'
import { DeadlineBadge } from '@/features/schemes/DeadlineBadge'
import { PrivacyPanel } from '@/features/privacy/PrivacyPanel'
import { removeTrackerEntry, upsertTrackerEntry } from './tracker'
import { schemes } from '@/data/schemes'
import { getDeadlineStatus } from '@/domain/deadlines/deadlines'
import { loadTracker, saveTracker } from '@/lib/storage'
import type { TrackerEntry } from '@/domain/schemas'
import type { Scheme } from '@/domain/schemas'

const stateLabels: Record<TrackerEntry['state'], string> = {
  saved: 'Saved',
  applied: 'Applied',
  awarded: 'Awarded',
}

const stateOrder: TrackerEntry['state'][] = ['saved', 'applied', 'awarded']

export function TrackerPage() {
  const [entries, setEntries] = useState<TrackerEntry[]>(() => loadTracker())

  const reload = useCallback(() => {
    setEntries(loadTracker())
  }, [])

  const withSchemes = useMemo(
    () =>
      entries
        .map((entry) => ({
          entry,
          scheme: schemes.find((item) => item.id === entry.schemeId),
        }))
        .filter(
          (item): item is { entry: TrackerEntry; scheme: Scheme } =>
            item.scheme !== undefined
        ),
    [entries]
  )

  function updateState(schemeId: string, state: TrackerEntry['state']) {
    const next = upsertTrackerEntry(entries, schemeId, state)
    setEntries(next)
    saveTracker(next)
  }

  function saveNote(schemeId: string, note: string) {
    const existing = entries.find((entry) => entry.schemeId === schemeId)
    if (!existing) return
    const next = entries.map((entry) =>
      entry.schemeId === schemeId
        ? { ...entry, note: note.trim() === '' ? undefined : note.trim() }
        : entry
    )
    setEntries(next)
    saveTracker(next)
  }

  function remove(schemeId: string) {
    const next = removeTrackerEntry(entries, schemeId)
    setEntries(next)
    saveTracker(next)
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl tracking-tight sm:text-4xl">Your tracker</h1>
          <p className="mt-2 max-w-2xl text-muted">
            Saved, applied and awarded schemes. Everything here stays in this
            browser.
          </p>
        </div>
        <LinkButton to="/schemes" variant="secondary" size="sm">
          Find more schemes
        </LinkButton>
      </div>

      {entries.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="Nothing tracked yet"
            action={<LinkButton to="/schemes">Browse your matches</LinkButton>}
          >
            Open a scheme and choose “Save for later”. It will appear here so you
            can record when you apply and add a private note.
          </EmptyState>
        </div>
      ) : (
        <div className="mt-6 space-y-8">
          {stateOrder.map((state) => {
            const group = withSchemes
              .filter(({ entry }) => entry.state === state)
              .sort((a, b) => deadlineRank(a.scheme) - deadlineRank(b.scheme))
            if (group.length === 0) return null
            return (
              <section key={state} aria-labelledby={`tracker-${state}`}>
                <h2 id={`tracker-${state}`} className="flex items-center gap-2 text-xl">
                  {stateLabels[state]}
                  <Badge tone="neutral">{group.length}</Badge>
                </h2>
                <ul className="mt-3 space-y-3">
                  {group.map(({ entry, scheme }) => (
                    <li key={scheme.id}>
                      <Card>
                        <CardBody className="py-4">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <h3 className="text-lg leading-snug">
                                <Link
                                  to={`/schemes/${scheme.id}`}
                                  className="inline-flex items-center gap-1.5 rounded-sm text-ink underline-offset-4 hover:text-primary hover:underline"
                                >
                                  {scheme.name}
                                  <ArrowUpRight aria-hidden="true" size={15} className="text-muted" />
                                </Link>
                              </h3>
                              <p className="mt-0.5 text-sm text-muted">{scheme.provider}</p>
                            </div>
                            <DeadlineBadge deadline={getDeadlineStatus(scheme.window)} />
                          </div>

                          <div className="mt-3 flex flex-wrap items-center gap-2">
                            <label
                              htmlFor={`state-${scheme.id}`}
                              className="text-xs font-semibold text-muted"
                            >
                              Status
                            </label>
                            <select
                              id={`state-${scheme.id}`}
                              value={entry.state}
                              onChange={(event) =>
                                updateState(
                                  scheme.id,
                                  event.target.value as TrackerEntry['state']
                                )
                              }
                              className="min-h-9 rounded-base border border-[#cfc8b8] bg-surface px-2 text-sm"
                            >
                              <option value="saved">Saved</option>
                              <option value="applied">Applied</option>
                              <option value="awarded">Awarded</option>
                            </select>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-[#8a2f1f] hover:bg-[#fbece6]"
                              onClick={() => remove(scheme.id)}
                            >
                              <Trash2 aria-hidden="true" size={15} />
                              Remove
                            </Button>
                          </div>

                          <TrackerNote
                            key={`${scheme.id}-${entry.note ?? ''}`}
                            schemeId={scheme.id}
                            initialNote={entry.note ?? ''}
                            onSave={(note) => saveNote(scheme.id, note)}
                          />
                        </CardBody>
                      </Card>
                    </li>
                  ))}
                </ul>
              </section>
            )
          })}
        </div>
      )}

      <PrivacyPanel onImported={reload} onDeleted={() => setEntries([])} />

      <p className="mt-4 flex items-center gap-2 text-xs text-muted">
        <Bookmark aria-hidden="true" size={14} />
        Notes are visible only in this browser. Do not store Aadhaar, bank or
        document numbers here.
      </p>
    </div>
  )
}

function TrackerNote({
  schemeId,
  initialNote,
  onSave,
}: {
  schemeId: string
  initialNote: string
  onSave: (note: string) => void
}) {
  const [note, setNote] = useState(initialNote)
  const [saved, setSaved] = useState(false)
  const tooLong = note.length > 500
  const unchanged = note === initialNote

  return (
    <div className="mt-3">
      <label htmlFor={`note-${schemeId}`} className="sr-only">
        Private note
      </label>
      <textarea
        id={`note-${schemeId}`}
        value={note}
        rows={2}
        maxLength={600}
        onChange={(event) => {
          setNote(event.target.value)
          setSaved(false)
        }}
        placeholder="Private note — e.g. bank account seeded, waiting for income certificate"
        className="block w-full rounded-base border border-[#cfc8b8] bg-surface px-3 py-2 text-sm"
      />
      <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
        <span className={`text-xs ${tooLong ? 'font-semibold text-[#8a2f1f]' : 'text-muted'}`}>
          {note.length}/500 {tooLong ? '— note is too long' : ''}
        </span>
        <div className="flex items-center gap-2">
          {saved && (
            <span className="flex items-center gap-1 text-xs font-medium text-eligible" role="status">
              <CheckCircle2 aria-hidden="true" size={13} />
              Note saved
            </span>
          )}
          <Button
            size="sm"
            variant="secondary"
            disabled={tooLong || unchanged}
            onClick={() => {
              onSave(note)
              setSaved(true)
            }}
          >
            Save note
          </Button>
        </div>
      </div>
    </div>
  )
}

const deadlinePriority = {
  closing_soon: 0,
  open: 1,
  expected: 2,
  rolling: 3,
  unknown: 4,
  closed: 5,
} as const

function deadlineRank(scheme: Scheme): number {
  return deadlinePriority[getDeadlineStatus(scheme.window).status]
}
