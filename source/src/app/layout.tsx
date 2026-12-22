import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import "./kinsppl-ds.css";
import "./kinsocial.css";

/* Apple devices show the built-in SF Pro; everywhere else, Inter. The same setup as Kinsmusic. */
const inter = localFont({ src: "./fonts/inter.woff2", weight: "100 900", variable: "--font-inter", display: "swap", preload: false });

const TITLE = "Kinsocial";
const DESCRIPTION = "A room of your own, and friends who drop by. Decorate it, make plans, keep memories.";

export const metadata: Metadata = {
  metadataBase: new URL("https://social.kinsppl.com"),
  title: TITLE,
  description: DESCRIPTION,
  applicationName: TITLE,
  openGraph: { type: "website", siteName: TITLE, title: TITLE, description: DESCRIPTION, locale: "en_CA" },
  appleWebApp: { capable: true, title: TITLE, statusBarStyle: "default" },
  formatDetection: { telephone: false, address: false, email: false },
  // A demo with sample people: not listed in search yet.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#f2f2f7",
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-CA" className={inter.variable}>
      <body className="min-h-dvh bg-app font-sans text-[15px] leading-[21px] text-ink">{children}</body>
    </html>
  );
}
