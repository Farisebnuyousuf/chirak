export const inputClass =
  'block w-full min-h-11 rounded-base border border-[#cfc8b8] bg-surface px-3 py-2 text-base text-ink placeholder:text-[#8a938e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'

export function fieldDescribedBy(htmlFor: string, hint?: string, error?: string) {
  return (
    [hint ? `${htmlFor}-hint` : null, error ? `${htmlFor}-error` : null]
      .filter(Boolean)
      .join(' ') || undefined
  )
}
