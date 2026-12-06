import { act, cleanup, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { RotateCw } from "lucide-react"
import { Button } from "@/registry/syncrobotic/ui/button"

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

describe("Button loading", () => {
  it.each(["icon", "icon-sm"] as const)("size=%s: the spinner takes the icon's place, in the same box", (size) => {
    vi.useFakeTimers()
    render(
      <Button size={size} loading aria-label="Re-check">
        <RotateCw aria-hidden="true" />
      </Button>,
    )
    const button = screen.getByRole("button", { name: "Re-check" })
    expect(button).toHaveProperty("disabled", true)
    expect(button.getAttribute("aria-busy")).toBe("true")
    act(() => vi.advanceTimersByTime(300))
    const spinner = screen.getByRole("status")
    expect(spinner.classList.contains("absolute")).toBe(true)
    expect(spinner.classList.contains("size-4")).toBe(size === "icon-sm")
    // The icon stays in the layout (keeping the size) but is hidden while the spinner shows.
    expect(button.className).toContain("*:not-[[role=status]]:invisible")
  })

  it("a labelled button keeps the spinner beside its words", () => {
    vi.useFakeTimers()
    render(<Button loading>Saving</Button>)
    act(() => vi.advanceTimersByTime(300))
    expect(screen.getByRole("status").classList.contains("absolute")).toBe(false)
    expect(screen.getByRole("button").className).not.toContain("invisible")
  })
})
