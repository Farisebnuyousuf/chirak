export function Logo({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={className}
      fill="none"
    >
      <rect width="32" height="32" rx="9" fill="#0F5132" />
      <path
        d="M8 22c4.5-1.2 7-4.6 7.6-10 .2-1.3 1.8-1.6 2.4-.4 1.4 3 3.1 5.4 6 7.2"
        stroke="#E8A317"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M8 15.5c3-.2 4.8-1.4 5.6-3.8"
        stroke="#FAF7F0"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="23" cy="9.5" r="1.6" fill="#FAF7F0" />
    </svg>
  )
}
