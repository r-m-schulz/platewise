export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="15" fill="#1f3d2c" />
      <circle cx="16" cy="16" r="10.5" fill="none" stroke="#a7bd9b" strokeWidth="1.4" />
      <path d="M11.5 19.5c0-5 3.6-8.4 9-8.6-.2 5.4-3.6 9-8.6 9-.2 0-.4-.2-.4-.4z" fill="#a7bd9b" />
      <path d="M12 20l5.2-5.2" stroke="#1f3d2c" strokeWidth="1.1" strokeLinecap="round" />
      <circle cx="21.6" cy="20.6" r="1.7" fill="#e5792a" />
    </svg>
  )
}

export function Wordmark() {
  return (
    <span className="inline-flex items-center gap-2">
      <LogoMark />
      <span className="font-display text-[22px] leading-none tracking-[-0.01em] text-forest">Platewise</span>
    </span>
  )
}
