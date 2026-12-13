import type { Metadata } from "next";
import { ConceptPlaceholder } from "@/components/ConceptPlaceholder";

export const metadata: Metadata = { title: "Website — Revamp" };

export default function Page() {
  return <ConceptPlaceholder href="/website/revamp/" />;
}
