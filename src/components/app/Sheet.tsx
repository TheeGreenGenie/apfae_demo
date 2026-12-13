"use client";

import { useEffect, useRef } from "react";

/** Bottom sheet built on native <dialog>: focus trapping, Escape and focus return come for free. */
export function Sheet({ open, onClose, title, children, className = "" }: {
  open: boolean; onClose: () => void; title: string; children: React.ReactNode; className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      className={`app-sheet ${className}`}
      aria-label={title}
      onClose={onClose}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="app-sheet-body">
        <div className="app-sheet-head">
          <h2>{title}</h2>
          <button type="button" className="app-icon-btn" onClick={onClose}>
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 22 22"><path d="M5 5l12 12M17 5L5 17" stroke="currentColor" strokeWidth="2" /></svg>
            <span className="sr-only">Close</span>
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
