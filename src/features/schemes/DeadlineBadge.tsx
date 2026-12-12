import {
  CalendarClock,
  CalendarDays,
  CircleHelp,
  Clock3,
  Infinity as InfinityIcon,
  XCircle,
} from 'lucide-react'
import { Badge, type BadgeTone } from '@/components/Badge'
import type { DeadlineInfo, DeadlineStatus } from '@/domain/deadlines/deadlines'

const meta: Record<
  DeadlineStatus,
  { tone: BadgeTone; Icon: typeof Clock3 }
> = {
  closing_soon: { tone: 'accent', Icon: Clock3 },
  open: { tone: 'eligible', Icon: CalendarDays },
  expected: { tone: 'neutral', Icon: CalendarClock },
  rolling: { tone: 'eligible', Icon: InfinityIcon },
  unknown: { tone: 'neutral', Icon: CircleHelp },
  closed: { tone: 'closed', Icon: XCircle },
}

export function DeadlineBadge({ deadline }: { deadline: DeadlineInfo }) {
  const { tone, Icon } = meta[deadline.status]
  const prefix =
    deadline.status === 'closing_soon'
      ? deadline.daysLeft === 0
        ? 'Closes today'
        : `Closing in ${deadline.daysLeft} day${deadline.daysLeft === 1 ? '' : 's'}`
      : null

  return (
    <Badge tone={tone}>
      <Icon aria-hidden="true" size={14} strokeWidth={2.5} />
      {prefix ? `${prefix} · ${deadline.label}` : deadline.label}
    </Badge>
  )
}
