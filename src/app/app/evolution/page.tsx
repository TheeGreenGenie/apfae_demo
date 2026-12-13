import type { Metadata } from "next";
import { ConceptSwitcher } from "@/components/ConceptSwitcher";
import { AppEvolution } from "@/components/app/AppEvolution";
import { demoEvents } from "@/lib/demo-data/events";
import "./app-evolution.css";

export const metadata: Metadata = { title: "App — Evolution" };

export default function Page() {
  return (
    <>
      <ConceptSwitcher current="/app/evolution/" />
      <AppEvolution events={demoEvents} />
    </>
  );
}
