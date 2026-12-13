"use client";

import { useState } from "react";

/** Native share sheet where available, otherwise copy link, with visible feedback either way. */
export function ShareButton({ title }: { title: string }) {
  const [msg, setMsg] = useState("");
  const share = async () => {
    const url = window.location.href.split("?")[0]!;
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setMsg("Link copied");
    } catch (e) {
      if ((e as Error).name !== "AbortError") setMsg("Couldn't copy. Use the address bar instead.");
    }
    window.setTimeout(() => setMsg(""), 3000);
  };
  return (
    <span className="rev-share">
      <button type="button" className="evo-cta evo-cta-ghost" onClick={share}>Share</button>
      <span role="status" className="rev-share-msg">{msg}</span>
    </span>
  );
}
