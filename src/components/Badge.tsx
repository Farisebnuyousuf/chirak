import type { ReactNode } from 'react'

export type BadgeTone =
  | 'neutral'
  | 'accent'
  | 'eligible'
  | 'likely'
  | 'not-eligible'
  | 'closed'

const tones: Record<BadgeTone, string> = {
  neutral: 'bg-[#f0ece1] text-[#41504a] border-[#ddd6c6]',
  accent: 'bg-[#fdf3dc] text-[#7a5200] border-[#efe0b6]',
  eligible: 'bg-[#e7f4ec] text-[#0b5d3b] border-[#c4e3d1]',
  likely: 'bg-[#fbf3df] text-[#7a5200] border-[#ecd9a8]',
  'not-eligible': 'bg-[#eef1ef] text-[#4d5b55] border-[#d9dfdb]',
  closed: 'bg-[#f7ebe4] text-[#7c3f22] border-[#e8cdbd]',
}

export function Badge({
  tone = 'neutral',
  className = '',
  children,
}: {
  tone?: BadgeTone
  className?: string
  children: ReactNode
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  )
}
