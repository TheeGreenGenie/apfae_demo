import type { Metadata } from "next";
import { ConceptSwitcher } from "@/components/ConceptSwitcher";
import { AppRevamp } from "@/components/app/AppRevamp";
import { demoEvents } from "@/lib/demo-data/events";
import "../evolution/app-evolution.css";
import "./app-revamp.css";

export const metadata: Metadata = { title: "App — Revamp" };

export default function Page() {
  return (
    <>
      <ConceptSwitcher current="/app/revamp/" />
      <AppRevamp events={demoEvents} />
    </>
  );
}
