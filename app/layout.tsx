import type { Metadata, Viewport } from "next";
import { Host_Grotesk, Inter } from "next/font/google";
import { preload } from "react-dom";
import Effects from "@/components/Effects";
import ClickSpark from "@/components/rb/ClickSpark";
import GradualBlur from "@/components/rb/GradualBlur";
import BottomGlow from "@/components/BottomGlow";
import { DESCRIPTION, NAME, SEARCH_TITLE, SITE, TITLE, TWITTER } from "@/lib/site";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const host = Host_Grotesk({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-host", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  // Search results get the searched-for words; shares keep the name and role (openGraph below).
  title: SEARCH_TITLE,
  description: DESCRIPTION,
  applicationName: NAME,
  authors: [{ name: NAME, url: SITE }],
  creator: NAME,
  robots: { index: true, follow: true, googleBot: { "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
  openGraph: {
    type: "website",
    url: "/",
    siteName: NAME,
    locale: "en_IN",
    title: TITLE,
    description: "I take SaaS products from logo to launch.",
  },
  twitter: { card: "summary_large_image", site: TWITTER, creator: TWITTER },
};

/*
 * Prefetch a page's HTML as soon as the pointer rests on a link to it (or on press),
 * so moving between the home page, case studies and builds feels instant. Chrome and
 * Edge use it; other browsers ignore it. Files (anything with an extension) are left out.
 */
const SPECULATION = JSON.stringify({
  prefetch: [{ source: "document", where: { and: [{ href_matches: "/*" }, { not: { href_matches: "/*.*" } }] }, eagerness: "moderate" }],
});

export const viewport: Viewport = {
  themeColor: "#0A0A0B",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // The bottom glow is the largest thing on screen: fetch it with the page, not after the CSS.
  preload("/glow-spectrum.webp", { as: "image", fetchPriority: "high" });
  return (
    <html lang="en" className={`${inter.variable} ${host.variable}`} suppressHydrationWarning>
      <head>
        {/* Runs before paint: lets CSS hide below-the-fold sections only when JS will reveal them. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        <script type="speculationrules" dangerouslySetInnerHTML={{ __html: SPECULATION }} />
      </head>
      <body>
        {/* React Bits ClickSpark: a small burst of sparks wherever you click */}
        <ClickSpark sparkColor="#EDEDEF" sparkCount={8} sparkSize={7} sparkRadius={16} sparkWidth={1.5} duration={420}>
          {children}
        </ClickSpark>
        {/* Faint rainbow light rising from the bottom edge (voice-glow) */}
        <BottomGlow />
        {/* React Bits GradualBlur: content softly blurs out under the top and bottom edges */}
        <GradualBlur target="page" position="top" height="3.5rem" strength={1.2} layers={4} autoHide zIndex={20} />
        <GradualBlur target="page" position="bottom" height="5rem" strength={1.5} layers={5} autoHide zIndex={20} />
        <Effects />
      </body>
    </html>
  );
}
