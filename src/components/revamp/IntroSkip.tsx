"use client";

export function IntroSkip() {
  return (
    <button
      type="button"
      className="rev-intro-skip"
      tabIndex={-1}
      onClick={() => document.documentElement.classList.add("intro-seen")}
    >
      Skip
    </button>
  );
}
