import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { Button } from "@/registry/syncrobotic/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  type DialogSize,
} from "@/registry/syncrobotic/ui/dialog"

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

const open = (size?: DialogSize, className?: string) => {
  render(
    <Dialog>
      <DialogTrigger asChild>
        <Button>Open camera</Button>
      </DialogTrigger>
      <DialogContent size={size} className={className}>
        <DialogHeader>
          <DialogTitle>Lobby camera</DialogTitle>
        </DialogHeader>
        <p>Picture</p>
      </DialogContent>
    </Dialog>,
  )
  const trigger = screen.getByRole("button", { name: "Open camera" })
  act(() => trigger.focus())
  fireEvent.click(trigger)
  return screen.getByRole("dialog", { name: "Lobby camera" })
}
const classes = (el: Element) => el.className.split(" ")

describe("DialogContent size", () => {
  it("is 448 px wide with no size, as before, with no data-size and no height cap", () => {
    const dialog = open()
    expect(classes(dialog)).toContain("max-w-md")
    expect(dialog.hasAttribute("data-size")).toBe(false)
    expect(dialog.className).not.toMatch(/max-h-|overflow-y-auto/)
    expect(classes(dialog)).toEqual(expect.arrayContaining(["inset-x-4", "mx-auto"]))
  })

  it("is 672 px wide for wide", () => {
    const dialog = open("wide")
    expect(classes(dialog)).toContain("max-w-2xl")
    expect(classes(dialog)).not.toContain("max-w-md")
    expect(dialog.getAttribute("data-size")).toBe("wide")
  })

  it("for media is 1280 px wide, 16 px from every edge of the screen, and scrolls when the screen is too short", () => {
    const dialog = open("media")
    expect(dialog.getAttribute("data-size")).toBe("media")
    expect(classes(dialog)).toEqual(
      expect.arrayContaining([
        "max-w-7xl",
        "inset-x-4",
        "max-h-[calc(100dvh-var(--spacing)*8)]",
        "overflow-y-auto",
        "overscroll-contain",
      ]),
    )
    expect(classes(dialog)).not.toContain("max-w-md")
  })

  it("lets a className still change the width", () => {
    expect(classes(open("media", "max-w-5xl"))).toContain("max-w-5xl")
    cleanup()
    expect(classes(open("media", "max-w-5xl"))).not.toContain("max-w-7xl")
  })

  it("keeps focus management at every size: focus inside, Escape closes and gives focus back to the trigger", () => {
    vi.useFakeTimers()
    for (const size of ["default", "wide", "media"] as const) {
      const dialog = open(size)
      expect(dialog.contains(document.activeElement)).toBe(true)
      expect(screen.getByRole("button", { name: "Close" })).toBeTruthy()
      act(() => void fireEvent.keyDown(document.activeElement!, { key: "Escape" }))
      expect(screen.queryByRole("dialog")).toBeNull()
      // Radix hands focus back on the next tick after the content unmounts.
      act(() => void vi.runAllTimers())
      expect(document.activeElement).toBe(screen.getByRole("button", { name: "Open camera" }))
      cleanup()
    }
  })
})
