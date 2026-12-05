export function LogoMark({ className = "h-8 w-auto" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 100" className={className} fill="none" aria-hidden="true">
      <polyline points="4,52 58,12 92,38 116,38" stroke="currentColor" strokeWidth="6" strokeLinejoin="miter" />
      <rect x="22" y="18" width="7" height="78" fill="currentColor" />
      <rect x="33" y="10" width="7" height="86" fill="currentColor" />
      <g stroke="#B00E0E" strokeWidth="2.5">
        <rect x="55" y="30" width="12" height="12" />
        <line x1="61" y1="30" x2="61" y2="42" />
        <line x1="55" y1="36" x2="67" y2="36" />
      </g>
    </svg>
  );
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-end gap-1.5 text-ink min-[380px]:gap-2 ${className}`}>
      <LogoMark className="h-8 w-auto" />
      <span className="text-base leading-none tracking-tight min-[380px]:text-xl">
        Hostel<b className="font-bold text-red">Hunt</b>
      </span>
    </span>
  );
}
