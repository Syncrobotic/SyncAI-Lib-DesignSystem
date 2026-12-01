"use client"

import * as React from "react"
import { RotateCw } from "lucide-react"
import { StatusPage } from "@/registry/syncrobotic/blocks/status-pages"

// What a page or a layout below the root throws, inside the root layout (its font, styles and theme stay).
export default function RouteError({ error, retry }: { error: unknown; retry: () => void }) {
  const digest =
    error instanceof Error && "digest" in error && typeof error.digest === "string" ? error.digest : undefined
  React.useEffect(() => {
    console.error(error)
  }, [error])
  return (
    <StatusPage
      icon={RotateCw}
      code="500"
      title="Something went wrong"
      body={
        digest ? (
          <>
            Try again. If it keeps happening, report this reference:{" "}
            <span className="font-mono text-foreground">{digest}</span>
          </>
        ) : (
          "Try again. If it keeps happening, open an issue on GitHub."
        )
      }
      primary={{ label: "Try again", onClick: retry }}
      secondary={{ label: "Go home", href: "/" }}
    />
  )
}
