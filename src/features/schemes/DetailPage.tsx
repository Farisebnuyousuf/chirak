import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  CircleHelp,
  ExternalLink,
  FileText,
  ShieldCheck,
  XCircle,
} from 'lucide-react'
import { Button, LinkButton } from '@/components/Button'
import { Badge } from '@/components/Badge'
import { VerificationBadge } from '@/components/StatusBadge'
import { Card, CardBody, CardHeader } from '@/components/Card'
import { EmptyState } from '@/components/EmptyState'
import { StatusBadge } from '@/components/StatusBadge'
import { DeadlineBadge } from './DeadlineBadge'
import { groupReasons } from './reasons'
import { evaluateAll } from './results'
import { schemes } from '@/data/schemes'
import { loadProfile, loadTracker, saveTracker } from '@/lib/storage'
import { removeTrackerEntry, upsertTrackerEntry } from '@/features/tracker/tracker'
import type { TrackerEntry } from '@/domain/schemas'
import type { ReactNode } from 'react'

function formatVerified(iso: string): string {
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  }).format(new Date(iso))
}

const statusCopy = {
  eligible: 'You meet every listed rule for this scheme.',
  likely:
    'You meet the listed rules, but something is unconfirmed. Check the official page before relying on this.',
  not_eligible: 'At least one rule excludes you based on your answers.',
} as const

export function DetailPage() {
  const { id } = useParams()
  const profile = useMemo(() => loadProfile(), [])
  const scheme = schemes.find((item) => item.id === id)
  const result = useMemo(() => {
    if (!scheme) return undefined
    return evaluateAll(profile ?? {}, [scheme])[0]
  }, [profile, scheme])

  const [tracker, setTracker] = useState<TrackerEntry[]>(() => loadTracker())
  const saved = tracker.some((entry) => entry.schemeId === id)

  if (!scheme || !result) {
    return (
      <EmptyState
        title="Scheme not found"
        action={<LinkButton to="/schemes">Back to matches</LinkButton>}
      >
        This scheme does not exist in the Chirak dataset. It may have been removed
        or renamed.
      </EmptyState>
    )
  }

  const { evaluation, deadline } = result
  const grouped = groupReasons(evaluation.reasons)

  function toggleSave() {
    if (!scheme || !id) return
    const next = saved
      ? removeTrackerEntry(tracker, id)
      : upsertTrackerEntry(tracker, id, 'saved')
    setTracker(next)
    saveTracker(next)
  }

  return (
    <div className="mx-auto max-w-3xl">
      <Link
        to="/schemes"
        className="inline-flex items-center gap-1.5 rounded-sm text-sm font-semibold text-muted hover:text-primary"
      >
        <ArrowLeft aria-hidden="true" size={16} />
        Back to matches
      </Link>

      <h1 className="mt-4 text-3xl leading-tight tracking-tight sm:text-4xl">
        {scheme.name}
      </h1>
      <p className="mt-2 text-muted">{scheme.provider}</p>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <StatusBadge status={evaluation.status} />
        <DeadlineBadge deadline={deadline} />
        <VerificationBadge verification={scheme.verification} />
        <Badge tone="neutral">
          {scheme.group === 'central' ? 'Central government' : 'Kerala state'}
        </Badge>
        <Badge tone="neutral">Academic year {scheme.academicYear}</Badge>
      </div>

      <div
        className={`mt-5 rounded-soft border p-4 text-sm leading-relaxed ${
          evaluation.status === 'eligible'
            ? 'border-[#c4e3d1] bg-[#e7f4ec] text-[#0b5d3b]'
            : evaluation.status === 'likely'
              ? 'border-[#ecd9a8] bg-[#fbf3df] text-[#6b4d00]'
              : 'border-[#d9dfdb] bg-[#eef1ef] text-[#41504a]'
        }`}
      >
        <p className="font-semibold">{statusCopy[evaluation.status]}</p>
        <p className="mt-1">
          {evaluation.status === 'likely' && scheme.verification === 'partial'
            ? 'Our dataset marks this scheme as not fully verified, so it can never show as Eligible.'
            : 'Status is a guide, not a decision. The official portal has the final say.'}
        </p>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <a
          href={scheme.applyUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-base bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0b3f27] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          Apply on the official portal
          <ExternalLink aria-hidden="true" size={16} />
        </a>
        <Button variant="secondary" onClick={toggleSave} aria-pressed={saved}>
          {saved ? (
            <BookmarkCheck aria-hidden="true" size={17} />
          ) : (
            <Bookmark aria-hidden="true" size={17} />
          )}
          {saved ? 'Saved to tracker' : 'Save for later'}
        </Button>
      </div>

      <div className="mt-4 flex items-start gap-2 rounded-soft border border-[#dfe8e2] bg-[#f2f7f4] p-3 text-xs leading-relaxed text-[#335145]">
        <ShieldCheck aria-hidden="true" size={16} className="mt-0.5 shrink-0" />
        <p>
          Chirak only links out. It never collects documents, payments or bank
          details. The link above goes to {new URL(scheme.applyUrl).hostname}.
        </p>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <h2 className="text-xl">Benefit</h2>
        </CardHeader>
        <CardBody className="pt-3">
          <p className="text-sm leading-relaxed">{scheme.benefit}</p>
        </CardBody>
      </Card>

      <Card className="mt-4">
        <CardHeader>
          <h2 className="text-xl">Why this status</h2>
        </CardHeader>
        <CardBody className="pt-3">
          <div className="space-y-5">
            {grouped.missing.length > 0 && (
              <ReasonGroup
                title="What does not match"
                reasons={grouped.missing}
                icon={<XCircle aria-hidden="true" size={17} className="text-[#8a4b2a]" />}
              />
            )}
            {grouped.unknown.length > 0 && (
              <ReasonGroup
                title="What we could not confirm"
                reasons={grouped.unknown}
                icon={<CircleHelp aria-hidden="true" size={17} className="text-likely" />}
                note="These are why the scheme is not marked Eligible. Adding the missing answer to your profile can turn Likely into Eligible."
              />
            )}
            {grouped.met.length > 0 && (
              <ReasonGroup
                title="What you meet"
                reasons={grouped.met}
                icon={<CheckCircle2 aria-hidden="true" size={17} className="text-eligible" />}
              />
            )}
            {evaluation.reasons.length === 0 && (
              <p className="text-sm text-muted">
                No eligibility rules are recorded for this scheme yet.
              </p>
            )}
          </div>
        </CardBody>
      </Card>

      <Card className="mt-4">
        <CardHeader>
          <h2 className="text-xl">Documents to keep ready</h2>
        </CardHeader>
        <CardBody className="pt-3">
          <ul className="space-y-2 text-sm">
            {scheme.documents.map((document) => (
              <li key={document} className="flex gap-2.5">
                <FileText aria-hidden="true" size={16} className="mt-0.5 shrink-0 text-muted" />
                <span>{document}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs leading-relaxed text-muted">
            This is a preparation checklist, not an upload. Apply only on the
            official portal.
          </p>
        </CardBody>
      </Card>

      <Card className="mt-4">
        <CardHeader>
          <h2 className="text-xl">Dates and source</h2>
        </CardHeader>
        <CardBody className="pt-3">
          <dl className="space-y-3 text-sm">
            <div className="flex flex-wrap justify-between gap-2 border-b border-[#efe9db] pb-3">
              <dt className="text-muted">Application window</dt>
              <dd className="font-medium">{deadline.label}</dd>
            </div>
            <div className="flex flex-wrap justify-between gap-2 border-b border-[#efe9db] pb-3">
              <dt className="text-muted">Academic year</dt>
              <dd className="font-medium">{scheme.academicYear}</dd>
            </div>
            <div className="flex flex-wrap justify-between gap-2 border-b border-[#efe9db] pb-3">
              <dt className="text-muted">Last verified</dt>
              <dd className="font-medium">{formatVerified(scheme.lastVerified)}</dd>
            </div>
            <div className="flex flex-wrap justify-between gap-2">
              <dt className="text-muted">Official source</dt>
              <dd>
                <a
                  href={scheme.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-primary underline-offset-2 hover:underline"
                >
                  {new URL(scheme.sourceUrl).hostname}
                  <ExternalLink aria-hidden="true" size={13} />
                </a>
              </dd>
            </div>
          </dl>
          {scheme.notes && (
            <p className="mt-4 rounded-base bg-[#f7f3e9] px-3 py-2 text-xs leading-relaxed text-muted">
              {scheme.notes}
            </p>
          )}
        </CardBody>
      </Card>

      <p className="mt-6 text-xs leading-relaxed text-muted">
        Eligibility is evaluated from the answers saved in this browser. Update
        your profile if your situation changes. This page is not legal or
        financial advice.
      </p>
    </div>
  )
}

function ReasonGroup({
  title,
  reasons,
  icon,
  note,
}: {
  title: string
  reasons: { label: string; detail?: string }[]
  icon: ReactNode
  note?: string
}) {
  return (
    <section>
      <h3 className="flex items-center gap-2 text-sm font-semibold">
        {icon}
        {title}
      </h3>
      <ul className="mt-2 space-y-2 pl-6">
        {reasons.map((reason, index) => (
          <li key={`${reason.label}-${index}`} className="text-sm leading-relaxed">
            <span>{reason.label}</span>
            {reason.detail && (
              <span className="text-muted"> — {reason.detail}</span>
            )}
          </li>
        ))}
      </ul>
      {note && <p className="mt-2 pl-6 text-xs leading-relaxed text-muted">{note}</p>}
    </section>
  )
}
