import type { Metadata } from "next";
import { ConceptPlaceholder } from "@/components/ConceptPlaceholder";

export const metadata: Metadata = { title: "Website — Evolution" };

export default function Page() {
  return <ConceptPlaceholder href="/website/evolution/" />;
}
