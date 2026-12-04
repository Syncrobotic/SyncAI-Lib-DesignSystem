// StatusGlyph's shapes: the fleet states draw exactly what they drew before the work states (0.72) were added, and each
// work state has its own shape, tone and word.
import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { InlineStatus } from "@/registry/syncrobotic/shell/status-eyebrow"
import { defaultWorkStatusLabels, StatusGlyph, type GlyphStatus } from "@/registry/syncrobotic/shell/status-glyph"
import { workStatusLabels } from "@/registry/syncrobotic/lib/labels-zh-tw"

afterEach(cleanup)

const svg = (status: GlyphStatus) => render(<StatusGlyph status={status} />).container.querySelector("svg")!

// The markup as of 0.71, copied from the rendered output: a change here changes every fleet console.
const before = {
  active: ["text-foreground", '<circle cx="6" cy="6" r="5" fill="currentColor"></circle>'],
  normal: [
    "text-foreground",
    '<circle cx="6" cy="6" r="4" fill="none" stroke="currentColor" stroke-width="2"></circle>',
  ],
  warning: [
    "text-warning",
    '<path d="M6 2.2 10.2 9.6H1.8Z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"></path>',
  ],
  danger: ["text-danger", '<rect x="1.5" y="1.5" width="9" height="9" rx="2" fill="currentColor"></rect>'],
  offline: [
    "text-muted-foreground",
    '<circle cx="6" cy="6" r="4" fill="none" stroke="currentColor" stroke-width="2"></circle><path d="M2.5 9.5 9.5 2.5" stroke="currentColor" stroke-width="2"></path>',
  ],
  none: [
    "text-muted-foreground",
    '<circle cx="6" cy="6" r="4" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="2.19 2"></circle>',
  ],
} as const

describe("StatusGlyph", () => {
  it.each(Object.entries(before))("draws %s as before", (status, [tone, markup]) => {
    const el = svg(status as GlyphStatus)
    expect(el.getAttribute("class")).toBe(`size-3 shrink-0 ${tone}`)
    expect(el.innerHTML).toBe(markup)
  })

  it("draws notStarted as the dashed circle of none, in grey", () => {
    const el = svg("notStarted")
    expect(el.innerHTML).toBe(before.none[1])
    expect(el.classList.contains("text-muted-foreground")).toBe(true)
  })

  it("draws waiting as a clock in the info tone", () => {
    const el = svg("waiting")
    expect(el.classList.contains("text-info")).toBe(true)
    expect(el.querySelector("circle")?.getAttribute("fill")).toBe("none")
    expect(el.querySelector("path")?.getAttribute("d")).toBe("M6 3.75V6h2.25")
  })

  it("draws done as a check in the text colour, never green", () => {
    const el = svg("done")
    expect(el.classList.contains("text-foreground")).toBe(true)
    expect(el.classList.contains("text-success")).toBe(false)
    expect(el.querySelector("circle")).toBeNull()
    expect(el.querySelector("path")?.getAttribute("d")).toBe("M2 6.5 4.75 9.25 10 3")
  })

  it("gives every state but notStarted a shape of its own", () => {
    const all: GlyphStatus[] = ["active", "normal", "warning", "danger", "offline", "none", "waiting", "done"]
    expect(new Set(all.map((s) => svg(s).innerHTML)).size).toBe(all.length)
  })
})

describe("InlineStatus with a work state", () => {
  it.each(["notStarted", "waiting", "done"] as const)("says %s in words, the glyph hidden", (status) => {
    render(<InlineStatus status={status}>{defaultWorkStatusLabels[status]}</InlineStatus>)
    const el = screen.getByText(defaultWorkStatusLabels[status])
    expect(el.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true")
    // Only the glyph takes the tone: the word stays calm.
    expect(el.classList.contains(status === "notStarted" ? "text-muted-foreground" : "text-foreground")).toBe(true)
  })

  it("has the words in zh-TW", () => {
    expect(Object.keys(workStatusLabels).sort()).toEqual(Object.keys(defaultWorkStatusLabels).sort())
    expect(workStatusLabels.done).toBe("已完成")
  })
})
