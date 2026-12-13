"use client";

import { useState } from "react";

/** Inline phone-sized preview so desktop reviewers see the app at its primary viewport. */
export function PhonePreview({ src, title }: { src: string; title: string }) {
  const [open, setOpen] = useState(false);
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  return (
    <div className="phone-preview">
      <button type="button" className="chooser-btn chooser-btn-ghost" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? "Hide phone preview" : "Preview at phone size"}
      </button>
      {open && (
        <div className="phone-frame">
          <iframe src={`${base}${src}`} title={`${title} at phone size`} loading="lazy" />
        </div>
      )}
    </div>
  );
}
