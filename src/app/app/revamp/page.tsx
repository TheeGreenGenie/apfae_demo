import type { Metadata } from "next";
import { ConceptPlaceholder } from "@/components/ConceptPlaceholder";

export const metadata: Metadata = { title: "App — Revamp" };

export default function Page() {
  return <ConceptPlaceholder href="/app/revamp/" />;
}
