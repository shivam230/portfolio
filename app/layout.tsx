import type { Metadata, Viewport } from "next";
import { Host_Grotesk, Inter } from "next/font/google";
import Effects from "@/components/Effects";
import ClickSpark from "@/components/rb/ClickSpark";
import GradualBlur from "@/components/rb/GradualBlur";
import BottomGlow from "@/components/BottomGlow";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const host = Host_Grotesk({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-host", display: "swap" });

const site = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: "Shivam Itankar — Creative Design Engineer",
  description:
    "I take SaaS products from logo to launch. Brand design, product design and development, from Pune. Off the clock, I ship my own apps and shoot films.",
  openGraph: {
    title: "Shivam Itankar — Creative Design Engineer",
    description: "I take SaaS products from logo to launch.",
    type: "website",
  },
  twitter: { card: "summary_large_image", creator: "@ShivamItankar02" },
};

export const viewport: Viewport = {
  themeColor: "#0A0A0B",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${host.variable}`} suppressHydrationWarning>
      <head>
        {/* Runs before paint: lets CSS hide below-the-fold sections only when JS will reveal them. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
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
