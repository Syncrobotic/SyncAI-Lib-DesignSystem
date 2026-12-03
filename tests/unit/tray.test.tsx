// Tray is the frame other floating panels build on: it must pass through what a product gives a div.
import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { Tray } from "@/registry/syncrobotic/shell/tray"

afterEach(cleanup)

describe("Tray", () => {
  it("draws its children in the floating frame, and keeps the product's props and classes", () => {
    render(
      <Tray role="region" aria-label="Quick actions" className="fixed bottom-4" data-testid="tray">
        <button type="button">Stop</button>
      </Tray>,
    )
    const tray = screen.getByRole("region", { name: "Quick actions" })
    expect(tray.getAttribute("data-testid")).toBe("tray")
    expect(tray.className).toContain("rounded-xl")
    expect(tray.className).toContain("fixed bottom-4")
    expect(screen.getByRole("button", { name: "Stop" }).parentElement).toBe(tray)
  })
})
