"use client";

import { useEffect, useId, useRef, useState } from "react";

/**
 * Horizontal snap-scrolling rail with visible previous/next buttons (desktop users should
 * not have to rely on swipe). Native scrolling is kept, so touch, trackpad, and keyboard all work.
 */
export function Rail({ label, children }: { label: string; children: React.ReactNode }) {
  const ref = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });
  const id = useId();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () =>
      setEdges({ start: el.scrollLeft <= 2, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2 });
    update();
    el.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, []);

  const page = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <div className="evo-rail" role="region" aria-roledescription="carousel" aria-labelledby={id}>
      <div className="evo-rail-head">
        <h2 id={id}>{label}</h2>
        <div className="evo-rail-btns">
          <button type="button" className="evo-icon-btn" onClick={() => page(-1)} disabled={edges.start}>
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 12 12"><path d="M8 2L4 6l4 4" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg>
            <span className="sr-only">Previous</span>
          </button>
          <button type="button" className="evo-icon-btn" onClick={() => page(1)} disabled={edges.end}>
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 12 12"><path d="M4 2l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg>
            <span className="sr-only">Next</span>
          </button>
        </div>
      </div>
      <ul ref={ref} className="evo-rail-track">{children}</ul>
    </div>
  );
}
