import type { Metadata } from "next";
import { ConceptPlaceholder } from "@/components/ConceptPlaceholder";

export const metadata: Metadata = { title: "App — Evolution" };

export default function Page() {
  return <ConceptPlaceholder href="/app/evolution/" />;
}
