"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

// Bottom sheet on phones, centered dialog on bigger screens.
// Drag the top down to close. Dragging up past the top meets resistance (rubber band).
export function Sheet({
  open,
  onClose,
  labelledBy,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  labelledBy: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  const [mounted, setMounted] = useState(open);
  const [closing, setClosing] = useState(false);
  const [drag, setDrag] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const start = useRef<{ y: number; t: number } | null>(null);
  const panel = useRef<HTMLDivElement>(null);

  if (open && !mounted) setMounted(true);
  if (!open && mounted && !closing) setClosing(true);
  if (open && closing) setClosing(false);

  useEffect(() => {
    if (!mounted) return;
    panel.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mounted, onClose]);

  if (!mounted) return null;

  const finish = () => {
    if (!closing) return;
    setClosing(false);
    setMounted(false);
    setDrag(null);
  };

  // Past the top: the further you pull, the less it moves (never more than ~40px).
  const offset = drag == null ? 0 : drag >= 0 ? drag : -40 * (1 - 1 / (-drag / 120 + 1));

  const grip = {
    onPointerDown: (e: React.PointerEvent) => {
      start.current = { y: e.clientY, t: e.timeStamp };
      e.currentTarget.setPointerCapture(e.pointerId);
      setDrag(0);
      setDragging(true);
    },
    onPointerMove: (e: React.PointerEvent) => {
      if (start.current) setDrag(e.clientY - start.current.y);
    },
    onPointerUp: (e: React.PointerEvent) => {
      const s = start.current;
      start.current = null;
      setDragging(false);
      if (!s) return;
      const dy = e.clientY - s.y;
      const fast = dy / Math.max(1, e.timeStamp - s.t) > 0.5;
      if (dy > 100 || (fast && dy > 30)) onClose();
      else setDrag(null);
    },
    onPointerCancel: () => {
      start.current = null;
      setDragging(false);
      setDrag(null);
    },
  };

  return (
    <div className="hh-backdrop fixed inset-0 z-40 flex items-end justify-center sm:items-center" data-closing={closing || undefined} onClick={onClose}>
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        tabIndex={-1}
        data-closing={closing || undefined}
        data-dragging={dragging || undefined}
        onAnimationEnd={(e) => e.target === e.currentTarget && finish()}
        style={offset ? { transform: `translateY(${offset}px)` } : undefined}
        className="hh-sheet flex max-h-[90vh] w-full flex-col overflow-hidden rounded-t-3xl bg-paper outline-none sm:max-w-lg sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div {...grip} className="flex h-6 shrink-0 cursor-grab touch-none items-center justify-center sm:hidden" aria-hidden="true">
          <span className="h-1.5 w-10 rounded-full bg-line" />
        </div>
        <div className="flex-1 overflow-y-auto px-6 pb-6 sm:pt-6">{children}</div>
        <div className="flex gap-3 border-t border-line bg-paper p-4">{footer}</div>
      </div>
    </div>
  );
}
