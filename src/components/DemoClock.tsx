"use client";

import { useId } from "react";
import { CLOCK_PRESETS, setDemoNow, useDemoNow, useIsSimulated } from "@/lib/demo-clock";

export function DemoClock() {
  const now = useDemoNow();
  const simulated = useIsSimulated();
  const id = useId();
  const match = simulated ? CLOCK_PRESETS.find((p) => p.at && Date.parse(p.at) === now.getTime()) : CLOCK_PRESETS[0];
  return (
    <div className="demo-clock">
      <label htmlFor={id}>Demo clock</label>
      <select
        id={id}
        value={match ? String(CLOCK_PRESETS.indexOf(match)) : "custom"}
        onChange={(e) => {
          const p = CLOCK_PRESETS[Number(e.target.value)];
          if (p) setDemoNow(p.at);
        }}
      >
        {!match && <option value="custom">Custom: {now.toISOString().slice(0, 16).replace("T", " ")} UTC</option>}
        {CLOCK_PRESETS.map((p, i) => (
          <option key={p.label} value={i}>{p.label}</option>
        ))}
      </select>
      {simulated && <span className="demo-clock-flag" role="status">Simulated time</span>}
    </div>
  );
}
