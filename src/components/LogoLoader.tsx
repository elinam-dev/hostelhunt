// Shown while a page loads: the mark draws and un-draws mid-screen until content is ready.
// Keyframes live in globals.css.
export function LogoLoader() {
  return (
    <div role="status" aria-label="Loading" className="fixed inset-x-0 bottom-0 top-16 z-20 grid place-items-center bg-paper">
      <svg viewBox="0 0 120 100" className="hh-load h-auto w-24 overflow-visible text-ink" fill="none" aria-hidden="true">
        <rect className="hh-load-bar" x="22" y="18" width="7" height="78" fill="currentColor" />
        <rect className="hh-load-bar hh-load-bar2" x="33" y="10" width="7" height="86" fill="currentColor" />
        <polyline className="hh-load-roof" points="4,52 58,12 92,38 116,38" pathLength={1} stroke="currentColor" strokeWidth="6" />
        <g className="hh-load-window stroke-red" strokeWidth="2.5">
          <rect x="55" y="30" width="12" height="12" />
          <line x1="61" y1="30" x2="61" y2="42" />
          <line x1="55" y1="36" x2="67" y2="36" />
        </g>
      </svg>
    </div>
  );
}
