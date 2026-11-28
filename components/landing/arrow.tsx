export function Arrow({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={`arrow ${className}`} width="22" height="14" viewBox="0 0 22 14" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M0 7h20M14 1l6 6-6 6" />
    </svg>
  )
}
