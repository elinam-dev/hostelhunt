"use client";

// HostelHunt splash: shows once per browser session, ~2.4s, then fades out.
// The inline script in app/layout.tsx marks <html data-splash-seen> before paint
// on repeat visits, so the splash is hidden by CSS with no flash.

import { useEffect, useState } from "react";

const INK = "#16181D";
const RED = "#B00E0E";

export default function Splash() {
  const [show, setShow] = useState(true);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem("hh-splash") === "1";
      sessionStorage.setItem("hh-splash", "1");
    } catch {}
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t1 = setTimeout(() => setLeaving(true), seen ? 0 : reduce ? 600 : 2000);
    const t2 = setTimeout(() => setShow(false), seen ? 0 : reduce ? 900 : 2400);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  if (!show) return null;

  return (
    <div className={`hh-splash${leaving ? " hh-out" : ""}`} aria-hidden="true">
      <style>{css}</style>
      <div className="hh-lockup">
        <svg viewBox="0 0 120 100" className="hh-mark">
          <rect className="hh-bar hh-b1" x="22" y="18" width="7" height="78" fill={INK} />
          <rect className="hh-bar hh-b2" x="33" y="10" width="7" height="86" fill={INK} />
          <polyline
            className="hh-roof"
            points="4,52 58,12 92,38 116,38"
            pathLength={1}
            fill="none"
            stroke={INK}
            strokeWidth={6}
            strokeLinejoin="miter"
          />
          <g className="hh-window" fill="none" stroke={RED} strokeWidth={2.5}>
            <rect x="55" y="30" width="12" height="12" />
            <line x1="61" y1="30" x2="61" y2="42" />
            <line x1="55" y1="36" x2="67" y2="36" />
          </g>
        </svg>
        <div className="hh-word">
          Hostel<b>Hunt</b>
        </div>
      </div>
    </div>
  );
}

const css = `
.hh-splash{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;background:#fff;transition:opacity .4s ease,visibility .4s}
html[data-splash-seen] .hh-splash{display:none}
.hh-splash.hh-out{opacity:0;visibility:hidden}
.hh-lockup{display:flex;flex-direction:column;align-items:center;gap:14px}
.hh-mark{width:min(34vw,150px);height:auto;overflow:visible}
.hh-bar{transform-box:fill-box;transform-origin:bottom;transform:scaleY(0);animation:hh-rise .5s cubic-bezier(.2,.8,.2,1) forwards}
.hh-b2{animation-delay:.12s}
.hh-roof{stroke-dasharray:1;stroke-dashoffset:1;animation:hh-draw .65s cubic-bezier(.65,0,.35,1) .4s forwards}
.hh-window{transform-box:fill-box;transform-origin:center;opacity:0;transform:scale(.4);animation:hh-pop .35s cubic-bezier(.3,1.6,.5,1) 1s forwards}
.hh-word{font-family:"Space Grotesk Variable",system-ui,sans-serif;font-size:clamp(28px,7vw,40px);letter-spacing:-1px;color:${INK};opacity:0;transform:translateY(8px);animation:hh-up .45s ease-out 1.15s forwards}
.hh-word b{font-weight:700;color:${RED}}
@keyframes hh-rise{to{transform:scaleY(1)}}
@keyframes hh-draw{to{stroke-dashoffset:0}}
@keyframes hh-pop{to{opacity:1;transform:scale(1)}}
@keyframes hh-up{to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.hh-bar,.hh-roof,.hh-window,.hh-word{animation:none;transform:none;opacity:1;stroke-dashoffset:0}}
`;
