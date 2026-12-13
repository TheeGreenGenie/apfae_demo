import type { Metadata } from "next";
import { ConceptSwitcher } from "@/components/ConceptSwitcher";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { mainNav } from "@/lib/navigation";
import { EVO_BASE, buildNow, festCta } from "@/lib/site";
import "./evolution.css";

export const metadata: Metadata = {
  title: { default: "Website — Evolution", template: "%s · Website Evolution" },
};

export default function EvolutionLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="evo">
      <ConceptSwitcher current={EVO_BASE} />
      <SiteHeader base={EVO_BASE} nav={mainNav} cta={festCta(buildNow())} />
      {children}
      <SiteFooter base={EVO_BASE} nav={mainNav} />
    </div>
  );
}
