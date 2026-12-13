import type { Metadata } from "next";
import { ConceptSwitcher } from "@/components/ConceptSwitcher";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { Intro } from "@/components/revamp/Intro";
import { mainNav } from "@/lib/navigation";
import { REV_BASE, festEvent } from "@/lib/site";
import "../evolution/evolution.css";
import "./revamp.css";

export const metadata: Metadata = {
  title: { default: "Website — Revamp", template: "%s · Website Revamp" },
};

export default function RevampLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="evo rev">
      <Intro />
      <ConceptSwitcher current={REV_BASE} />
      <SiteHeader base={REV_BASE} nav={mainNav} fest={festEvent()} themeToggle={false} />
      {children}
      <SiteFooter base={REV_BASE} nav={mainNav} />
    </div>
  );
}
