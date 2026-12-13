import type { Metadata, Viewport } from "next";
import "./globals.css";
import { themeInitScript } from "@/lib/theme-script";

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
    { media: "(prefers-color-scheme: dark)", color: "#160827" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <div className="banner" role="note">
          Concept demonstration for internal Afro Plus review. Not the official site.
        </div>
        <div id="main">{children}</div>
      </body>
    </html>
  );
}
