import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Afro Plus Concept Demo", template: "%s · Afro Plus Concept Demo" },
  description: "Concept demonstrations for theafroplus.com and theafroplusfest.app. Not an official Afro Plus site.",
  // Concept pages should not be indexed or mistaken for the official site.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0e0b12" },
  ],
};

const buildTime = process.env.NEXT_PUBLIC_BUILD_TIME ?? "";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <div className="banner" role="note">
          Concept demonstration. Not the official Afro Plus site. Event data is demo data and may be unconfirmed.
        </div>
        <div id="main">{children}</div>
        <footer className="container footer">
          <p>Created by Swipas International <span className="muted">(credit wording pending approval)</span></p>
          {buildTime && <p className="muted">Build {buildTime.slice(0, 16).replace("T", " ")} UTC · demo data</p>}
        </footer>
      </body>
    </html>
  );
}
