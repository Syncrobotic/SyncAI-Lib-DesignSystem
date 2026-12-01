"use client"

import * as React from "react"
import { GeistSans } from "geist/font/sans"
import { RotateCw } from "lucide-react"
import { StatusPage } from "@/registry/syncrobotic/blocks/status-pages"
import { applyStoredTheme, themeScript } from "@/site/theme-toggle"
import "./globals.css"

// Replaces the root layout when it throws, so it brings its own <html>, <body>, font, styles and theme
// (the recipe in site/snippets/global-error.tsx).
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  const digest = error instanceof Error && "digest" in error && typeof error.digest === "string" ? error.digest : undefined
  React.useEffect(() => {
    console.error(error)
  }, [error])
  React.useLayoutEffect(applyStoredTheme, [])
  return (
    <html lang="en" className={GeistSans.variable} suppressHydrationWarning>
      <body className="min-h-screen">
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <title>Something went wrong</title>
        <StatusPage
          icon={RotateCw}
          code="500"
          title="Something went wrong"
          body={digest ? <>Try again. If it keeps happening, report this reference: <span className="font-mono text-foreground">{digest}</span></> : "Try again. If it keeps happening, open an issue on GitHub."}
          primary={{ label: "Try again", onClick: retry }}
          secondary={{ label: "Go home", href: "/" }}
        />
      </body>
    </html>
  )
}
