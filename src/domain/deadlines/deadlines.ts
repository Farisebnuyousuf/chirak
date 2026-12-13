import type { SchemeWindow } from '../schemas'

export type DeadlineStatus =
  | 'open'
  | 'closing_soon'
  | 'closed'
  | 'expected'
  | 'rolling'
  | 'unknown'

export interface DeadlineInfo {
  status: DeadlineStatus
  daysLeft?: number
  label: string
}

const CLOSING_SOON_DAYS = 30

function toISTDate(date: Date): Date {
  // Convert to a date-only value in the Asia/Kolkata time zone
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
    .formatToParts(date)
  const y = Number(parts.find((p) => p.type === 'year')!.value)
  const m = Number(parts.find((p) => p.type === 'month')!.value)
  const d = Number(parts.find((p) => p.type === 'day')!.value)
  return new Date(y, m - 1, d)
}

function parseDate(iso: string): Date {
  return new Date(iso)
}

function formatDateLabel(iso: string): string {
  const d = new Date(iso)
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  }).format(d)
}

export function getDeadlineStatus(
  window: SchemeWindow,
  now: Date = new Date()
): DeadlineInfo {
  const today = toISTDate(now)

  switch (window.kind) {
    case 'rolling':
      return {
        status: 'rolling',
        label: 'Applications open year-round',
      }

    case 'unknown':
      return {
        status: 'unknown',
        label: 'Date to be announced',
      }

    case 'expected': {
      if (window.expectedMonths) {
        return {
          status: 'expected',
          label: `Expected ${window.expectedMonths}`,
        }
      }
      return { status: 'expected', label: 'Expected dates to be confirmed' }
    }

    case 'dated': {
      const closesOn = window.closesOn
      const opensOn = window.opensOn
      const closeDate = closesOn ? toISTDate(parseDate(closesOn)) : null
      const openDate = opensOn ? toISTDate(parseDate(opensOn)) : null

      // Not yet open
      if (openDate && today < openDate) {
        return {
          status: 'expected',
          label: `Opens ${formatDateLabel(opensOn!)}`,
        }
      }

      // Closed
      if (closeDate && today > closeDate) {
        return { status: 'closed', label: 'Window closed' }
      }

      // Open — compute days left
      if (closeDate) {
        const diff = closeDate.getTime() - today.getTime()
        const daysLeft = Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)))
        if (daysLeft >= 1 && daysLeft <= CLOSING_SOON_DAYS) {
          return {
            status: 'closing_soon',
            daysLeft,
            label: `Closes ${formatDateLabel(closesOn!)}`,
          }
        }
        return {
          status: 'open',
          daysLeft,
          label: `Closes ${formatDateLabel(closesOn!)}`,
        }
      }

      return { status: 'open', label: 'Open' }
    }

    default:
      return { status: 'unknown', label: 'Date to be announced' }
  }
}
