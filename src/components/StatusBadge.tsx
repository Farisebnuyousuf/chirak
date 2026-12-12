import type { ReactNode } from 'react'
import { CheckCircle2, HelpCircle, XCircle } from 'lucide-react'
import { Badge } from './Badge'
import type { EligibilityStatus } from '@/domain/eligibility/types'

const meta: Record<
  EligibilityStatus,
  { label: string; tone: 'eligible' | 'likely' | 'not-eligible'; Icon: typeof CheckCircle2 }
> = {
  eligible: { label: 'Eligible', tone: 'eligible', Icon: CheckCircle2 },
  likely: { label: 'Likely eligible', tone: 'likely', Icon: HelpCircle },
  not_eligible: { label: 'Not eligible', tone: 'not-eligible', Icon: XCircle },
}

export function StatusBadge({ status }: { status: EligibilityStatus }) {
  const { label, tone, Icon } = meta[status]
  return (
    <Badge tone={tone}>
      <Icon aria-hidden="true" size={14} strokeWidth={2.5} />
      {label}
    </Badge>
  )
}

export function VerificationBadge({ verification }: { verification: 'verified' | 'partial' }) {
  if (verification === 'verified') return null
  return (
    <Badge tone="accent">
      <HelpCircle aria-hidden="true" size={14} strokeWidth={2.5} />
      Details unconfirmed
    </Badge>
  )
}

export function BadgeRow({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center gap-2">{children}</div>
}
