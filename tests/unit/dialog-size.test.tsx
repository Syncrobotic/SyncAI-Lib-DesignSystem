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
  type DialogWidth,
} from "@/registry/syncrobotic/ui/dialog"

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

type Sizing = { size?: DialogSize; width?: DialogWidth; variant?: "default" | "media" }
const open = (sizing?: DialogSize | Sizing, className?: string) => {
  const props = typeof sizing === "string" ? { size: sizing } : sizing
  render(
    <Dialog>
      <DialogTrigger asChild>
        <Button>Open camera</Button>
      </DialogTrigger>
      <DialogContent {...props} className={className}>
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
    // Only a dialog with a DialogBody is capped (has-[…]:max-h-…); this one is not.
    expect(classes(dialog).filter((c) => /^(max-h-|overflow-y-auto)/.test(c))).toEqual([])
    expect(classes(dialog)).toEqual(expect.arrayContaining(["inset-x-4", "mx-auto"]))
  })

  it("is 672 px wide for wide", () => {
    const dialog = open("wide")
    expect(classes(dialog)).toContain("max-w-2xl")
    expect(classes(dialog)).not.toContain("max-w-md")
    expect(dialog.getAttribute("data-size")).toBe("wide")
  })

  it("for media is up to 1280 px, narrower on a short screen so a 16:9 picture fits, and scrolls only past that", () => {
    const dialog = open("media")
    expect(dialog.getAttribute("data-size")).toBe("media")
    expect(classes(dialog)).toEqual(
      expect.arrayContaining([
        "max-w-7xl",
        "inset-x-4",
        // The screen's width less 32 px, or the width a 16:9 picture takes with 192 px of rows and margins above and
        // below it, whichever is less.
        "w-[min(calc(100%-var(--spacing)*8),calc((100dvh-var(--spacing)*48)*16/9+var(--spacing)*12))]",
        "max-h-[calc(100dvh-var(--spacing)*8)]",
        "overflow-y-auto",
        "overscroll-contain",
      ]),
    )
    // Every length is from the spacing token.
    expect(dialog.className).not.toMatch(/\d(px|rem)/)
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

describe("DialogContent width and variant", () => {
  it("is md by default and lg on asking, each the class of the deprecated size it replaces", () => {
    const md = open()
    expect(md.getAttribute("data-width")).toBe("md")
    expect(md.getAttribute("data-variant")).toBe("default")
    const mdClass = md.className
    cleanup()
    expect(open({ width: "md" }).className).toBe(mdClass)
    cleanup()
    expect(open("default").className).toBe(mdClass)
    cleanup()
    const lg = open({ width: "lg" })
    expect(classes(lg)).toContain("max-w-2xl")
    expect(lg.getAttribute("data-width")).toBe("lg")
    const lgClass = lg.className
    cleanup()
    expect(open("wide").className).toBe(lgClass)
  })

  it("draws variant media as size media did, and width does nothing with it", () => {
    const old = open("media").className
    cleanup()
    const media = open({ variant: "media" })
    expect(media.className).toBe(old)
    expect(media.getAttribute("data-variant")).toBe("media")
    expect(media.hasAttribute("data-width")).toBe(false)
    cleanup()
    expect(open({ variant: "media", width: "lg" }).className).toBe(old)
  })

  it("keeps data-size while size is deprecated, so a selector on it still matches", () => {
    expect(open({ width: "lg" }).getAttribute("data-size")).toBe("wide")
    cleanup()
    expect(open({ variant: "media" }).getAttribute("data-size")).toBe("media")
    cleanup()
    expect(open({ width: "md" }).hasAttribute("data-size")).toBe(false)
  })

  it("lets width win over a deprecated size", () => {
    expect(classes(open({ size: "wide", width: "md" }))).toContain("max-w-md")
  })
})
