import { Bookmark, BookmarkCheck, ExternalLink } from 'lucide-react'
import { Link } from 'react-router-dom'
import { BadgeRow, StatusBadge, VerificationBadge } from '@/components/StatusBadge'
import { Button, LinkButton } from '@/components/Button'
import { Card, CardBody, CardFooter } from '@/components/Card'
import { DeadlineBadge } from './DeadlineBadge'
import type { SchemeResult } from './results'
import type { Reason } from '@/domain/eligibility/types'

function topReason(result: SchemeResult): Reason | undefined {
  const { reasons, status } = result.evaluation
  const preferred = status === 'likely' ? 'unknown' : status === 'not_eligible' ? 'fail' : 'pass'
  return reasons.find((reason) => reason.status === preferred) ?? reasons[0]
}

export function SchemeCard({
  result,
  saved,
  onSave,
}: {
  result: SchemeResult
  saved: boolean
  onSave: (schemeId: string) => void
}) {
  const { scheme, evaluation, deadline } = result
  const reason = topReason(result)
  const detailId = `scheme-${scheme.id}-detail`

  return (
    <Card className={evaluation.status === 'not_eligible' ? 'bg-[#fbfaf7]' : ''}>
      <CardBody className="pb-4">
        <BadgeRow>
          <StatusBadge status={evaluation.status} />
          <DeadlineBadge deadline={deadline} />
          <VerificationBadge verification={scheme.verification} />
        </BadgeRow>

        <h3 className="mt-3 text-xl leading-snug">
          <Link
            to={`/schemes/${scheme.id}`}
            className="rounded-sm text-ink underline-offset-4 hover:text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {scheme.name}
          </Link>
        </h3>
        <p className="mt-1 text-sm text-muted">{scheme.provider}</p>

        <div className="mt-3 grid gap-2 text-sm sm:grid-cols-[auto_1fr] sm:gap-x-6">
          <p>
            <span className="font-semibold text-ink">Benefit:</span>{' '}
            <span className="text-muted">{scheme.benefit}</span>
          </p>
        </div>

        {reason && (
          <p className="mt-3 rounded-base bg-[#f7f3e9] px-3 py-2 text-sm text-[#46534d]">
            <span className="font-semibold">
              {evaluation.status === 'eligible'
                ? 'Why it fits: '
                : evaluation.status === 'likely'
                  ? 'What to confirm: '
                  : 'Why not: '}
            </span>
            {reason.label}
            {reason.detail ? ` — ${reason.detail}` : ''}
          </p>
        )}

        {evaluation.status === 'not_eligible' && evaluation.reasons.length > 0 && (
          <details className="mt-3 text-sm">
            <summary className="cursor-pointer rounded-sm font-semibold text-primary">
              See all {evaluation.reasons.length} reasons
            </summary>
            <ul className="mt-2 space-y-1.5 text-muted">
              {evaluation.reasons.map((item, index) => (
                <li key={`${item.label}-${index}`} className="flex gap-2">
                  <span aria-hidden="true" className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#b9afa0]" />
                  <span>
                    {item.label}
                    {item.detail ? ` — ${item.detail}` : ''}
                  </span>
                </li>
              ))}
            </ul>
          </details>
        )}
        <span id={detailId} className="sr-only">
          {scheme.summary}
        </span>
      </CardBody>

      <CardFooter className="justify-between">
        <LinkButton to={`/schemes/${scheme.id}`} size="sm" variant="secondary">
          View details
          <ExternalLink aria-hidden="true" size={15} />
        </LinkButton>
        {saved ? (
          <Button
            size="sm"
            variant="ghost"
            onClick={() => onSave(scheme.id)}
            aria-pressed="true"
          >
            <BookmarkCheck aria-hidden="true" size={16} />
            Saved
          </Button>
        ) : (
          <Button size="sm" variant="ghost" onClick={() => onSave(scheme.id)}>
            <Bookmark aria-hidden="true" size={16} />
            Save
          </Button>
        )}
      </CardFooter>
    </Card>
  )
}
