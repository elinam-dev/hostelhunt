"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

// Two icons stacked in one spot. Switching blurs one out while the other blurs in,
// so it reads as one icon changing shape, not a glitchy swap.
export function IconSwap({ on, from, to }: { on: boolean; from: ReactNode; to: ReactNode }) {
  return (
    <span className="hh-swap" data-on={on || undefined} aria-hidden="true">
      <span>{from}</span>
      <span>{to}</span>
    </span>
  );
}

// Animates its height to fit its content, so a box grows into its new content
// instead of jumping. The eye can follow it.
export function Grow({ children, className = "" }: { children: ReactNode; className?: string }) {
  const inner = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number>();
  useEffect(() => {
    const el = inner.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setHeight(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div className={`hh-grow ${className}`} style={{ height }}>
      <div ref={inner}>{children}</div>
    </div>
  );
}
