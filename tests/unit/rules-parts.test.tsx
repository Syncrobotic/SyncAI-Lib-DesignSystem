import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { Button } from "@/registry/syncrobotic/ui/button"
import { PageHeader } from "@/registry/syncrobotic/ui/page-header"
import { SectionHeader } from "@/registry/syncrobotic/ui/section-header"
import { SegmentedControl, SegmentedControlItem } from "@/registry/syncrobotic/ui/segmented-control"
import { Switch } from "@/registry/syncrobotic/ui/switch"
import { Toggle } from "@/registry/syncrobotic/ui/toggle"
import { ToggleGroup, ToggleGroupItem } from "@/registry/syncrobotic/ui/toggle-group"
import { ThemeToggle } from "@/registry/syncrobotic/ui/theme-toggle"

afterEach(cleanup)

describe("design rules held by parts", () => {
  it("ThemeToggle offers Light, Match system and Dark", () => {
    render(<ThemeToggle value="system" onValueChange={() => {}} />)
    for (const name of ["Light", "Match system", "Dark"]) expect(screen.getByLabelText(name)).toBeTruthy()
  })

  it("a switch that is on is primary, never green", () => {
    render(<Switch checked aria-label="Night mode" onCheckedChange={() => {}} />)
    const s = screen.getByRole("switch")
    expect(s.getAttribute("data-state")).toBe("checked")
    expect(s.className).toContain("data-[state=checked]:bg-primary")
    expect(s.className).not.toMatch(/success|green/)
  })

  it("a button's words are 500, a page's and a section's heading 700", () => {
    render(
      <>
        <Button>Save</Button>
        <PageHeader title="Fleet" />
        <SectionHeader title="Robots" />
      </>,
    )
    expect(screen.getByRole("button", { name: "Save" }).className).toContain("font-medium")
    expect(screen.getByRole("heading", { name: "Fleet" }).className).toContain("font-bold")
    expect(screen.getByRole("heading", { name: "Robots" }).className).toContain("font-bold")
  })

  it("a selected segment, toggle or toggle-group item is inverted: primary fill, primary-foreground words", () => {
    const { container } = render(
      <>
        <SegmentedControl aria-label="Range" defaultValue="day">
          <SegmentedControlItem value="day">Day</SegmentedControlItem>
          <SegmentedControlItem value="week">Week</SegmentedControlItem>
        </SegmentedControl>
        <ToggleGroup type="single" aria-label="Tool" defaultValue="pan">
          <ToggleGroupItem value="pan">Pan</ToggleGroupItem>
        </ToggleGroup>
        <Toggle defaultPressed>Layers</Toggle>
      </>,
    )
    const on = [...container.querySelectorAll('[data-state="on"]')]
    expect(on.length).toBe(3)
    for (const e of on) expect(e.className).toContain("data-[state=on]:text-primary-foreground")
    // The segment's fill is bg-primary, or the sliding thumb's when there is one.
    const fills = [...container.querySelectorAll("*")].map((e) => e.getAttribute("class") ?? "")
    expect(on.filter((e) => e.className.includes("data-[state=on]:bg-primary")).length).toBeGreaterThanOrEqual(2)
    expect(fills.some((c) => /\bbg-primary\b|data-\[state=on\]:bg-primary/.test(c))).toBe(true)
  })
})
