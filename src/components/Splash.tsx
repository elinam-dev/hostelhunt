"use client";

// HostelHunt splash: draws in, holds, then plays backwards, then the page shows.
// Once per browser session. The inline script in app/layout.tsx marks
// <html data-splash-seen> before paint on repeat visits, so CSS hides it with no flash.

import { useEffect, useRef, useState } from "react";

const INK = "#16181D";
const RED = "#B00E0E";
const HOLD_MS = 900;

export default function Splash() {
  const [show, setShow] = useState(true);

  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    // Resolves even if the animations ended before React loaded.
    const played = () => Promise.allSettled((root.current?.getAnimations({ subtree: true }) ?? []).map((a) => a.finished));

    (async () => {
      if (!("splashSeen" in document.documentElement.dataset)) {
        await played();
        await wait(HOLD_MS);
        if (cancelled) return;
        root.current?.classList.add("hh-out");
        await played();
        if (cancelled) return;
        try {
          sessionStorage.setItem("hh-splash", "1");
        } catch {}
      }
      if (!cancelled) setShow(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (!show) return null;

  return (
    <div ref={root} className="hh-splash" aria-hidden="true">
      <style>{css}</style>
      <noscript>
        <style>{".hh-splash{display:none}"}</style>
      </noscript>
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

// In: 2.4s. Out: the same animations mirrored (the -out copies let them restart).
const css = `
html:not([data-splash-seen]):has(.hh-splash){overflow:hidden}
.hh-splash{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;background:#fff}
html[data-splash-seen] .hh-splash{display:none}
.hh-out{animation:hh-fade .3s ease 2.4s both}
.hh-lockup{display:flex;flex-direction:column;align-items:center;gap:14px}
.hh-mark{width:min(34vw,150px);height:auto;overflow:visible}
.hh-bar{transform-box:fill-box;transform-origin:bottom}
.hh-roof{stroke-dasharray:1}
.hh-window{transform-box:fill-box;transform-origin:center}
.hh-word{font-family:"Space Grotesk Variable",system-ui,sans-serif;font-size:clamp(28px,7vw,40px);letter-spacing:-1px;color:${INK}}
.hh-word b{font-weight:700;color:${RED}}
.hh-b1{animation:hh-rise .8s cubic-bezier(.2,.8,.2,1) 0s both}
.hh-b2{animation:hh-rise .8s cubic-bezier(.2,.8,.2,1) .2s both}
.hh-roof{animation:hh-draw 1s cubic-bezier(.65,0,.35,1) .7s both}
.hh-window{animation:hh-pop .5s cubic-bezier(.3,1.6,.5,1) 1.5s both}
.hh-word{animation:hh-up .7s ease-out 1.7s both}
.hh-out .hh-b1{animation:hh-rise-out .8s cubic-bezier(.2,.8,.2,1) 1.6s reverse both}
.hh-out .hh-b2{animation:hh-rise-out .8s cubic-bezier(.2,.8,.2,1) 1.4s reverse both}
.hh-out .hh-roof{animation:hh-draw-out 1s cubic-bezier(.65,0,.35,1) .7s reverse both}
.hh-out .hh-window{animation:hh-pop-out .5s cubic-bezier(.3,1.6,.5,1) .4s reverse both}
.hh-out .hh-word{animation:hh-up-out .7s ease-out 0s reverse both}
@keyframes hh-rise{from{transform:scaleY(0)}to{transform:none}}
@keyframes hh-rise-out{from{transform:scaleY(0)}to{transform:none}}
@keyframes hh-draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
@keyframes hh-draw-out{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
@keyframes hh-pop{from{opacity:0;transform:scale(.4)}to{opacity:1;transform:none}}
@keyframes hh-pop-out{from{opacity:0;transform:scale(.4)}to{opacity:1;transform:none}}
@keyframes hh-up{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@keyframes hh-up-out{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@keyframes hh-fade{to{opacity:0}}
@media (prefers-reduced-motion:reduce){.hh-splash *,.hh-out{animation:none!important}}
`;
