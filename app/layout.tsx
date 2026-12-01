import type { Metadata, Viewport } from "next"
import localFont from "next/font/local"
import { site, snippet } from "@/site/config"
import { MotionProvider } from "@/site/motion-provider"
import { revealScript } from "@/site/reveal-script"
import { themeScript } from "@/site/theme-toggle"
import { color } from "@/site/theme-tokens"
import "./globals.css"

// The geist package's files, loaded here rather than through geist/font/* to set two things. Sans: the only preload, and
// fallback faces sized to Geist per weight (app/globals.css), so the text keeps its lines when Geist swaps in; next/font
// sizes regular Arial only, so bold text and Android or Linux (no Arial) reflowed the first screen.
const GeistSans = localFont({
  src: "../node_modules/geist/dist/fonts/geist-sans/Geist-Variable.woff2",
  variable: "--font-geist-sans",
  weight: "100 900",
  adjustFontFallback: false,
  fallback: ["Geist Fallback Arial", "Geist Fallback Roboto"],
})
// Mono: not preloaded. Only code listings use it, never a first screen, and its preload took half a phone's bandwidth
// for the first screen, so Geist Sans arrived after the first paint.
const GeistMono = localFont({
  src: "../node_modules/geist/dist/fonts/geist-mono/GeistMono-Variable.woff2",
  variable: "--font-geist-mono",
  weight: "100 900",
  preload: false,
  adjustFontFallback: false,
  fallback: [
    "ui-monospace",
    "SFMono-Regular",
    "Roboto Mono",
    "Menlo",
    "Monaco",
    "Liberation Mono",
    "DejaVu Sans Mono",
    "Courier New",
    "monospace",
  ],
})

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.name, template: `%s · ${site.name}` },
  description: snippet(site.description),
  applicationName: site.name,
  keywords: site.keywords,
  authors: [{ name: "SYNCROBOTIC", url: site.repo }],
  creator: "SYNCROBOTIC",
  publisher: "SYNCROBOTIC",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: site.name,
    title: site.name,
    description: snippet(site.description),
  },
  twitter: { card: "summary_large_image", title: site.name, description: snippet(site.description) },
  robots: site.public
    ? {
        index: true,
        follow: true,
        googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
      }
    : { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  category: "technology",
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: color("background").dark },
    { media: "(prefers-color-scheme: light)", color: color("background").light },
  ],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${GeistSans.variable} ${GeistMono.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen">
        {/* Before anything paints. Not in a hand-written <head>: that made hydration fail intermittently (React error 418). */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script dangerouslySetInnerHTML={{ __html: revealScript }} />
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  )
}
