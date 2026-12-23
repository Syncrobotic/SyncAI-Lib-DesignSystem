import { cleanup, render } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { IconTile, IconTileDot } from "@/registry/syncrobotic/ui/icon-tile"
import { Progress } from "@/registry/syncrobotic/ui/progress"

afterEach(cleanup)

// 0.40 removed the tones that rendered grey under a colour's name: they are type errors now, not a silent neutral.
describe("tones that only ever drew grey are gone", () => {
  it("IconTile takes neutral, warning and danger", () => {
    const { container } = render(
      <>
        <IconTile variant="soft" tone="warning" />
        {/* @ts-expect-error info was removed in 0.40 */}
        <IconTile variant="soft" tone="info" />
        {/* @ts-expect-error success was removed in 0.40 */}
        <IconTile variant="soft" tone="success" />
      </>,
    )
    const [warning, info, success] = container.querySelectorAll("[data-slot=icon-tile]")
    expect(warning.className).toContain("bg-warning-subtle")
    for (const t of [info, success]) expect(t.className).not.toMatch(/(info|success|neutral)-subtle/)
  })

  it("IconTileDot takes status; the deprecated success is active and neutral normal", () => {
    const { container } = render(
      <>
        <IconTileDot status="active" label="a" />
        <IconTileDot tone="success" label="b" />
        <IconTileDot label="c" />
        <IconTileDot tone="neutral" label="d" />
      </>,
    )
    const [a, b, c, d] = [...container.querySelectorAll("[role=img]")].map((x) => x.className)
    expect(b).toBe(a)
    expect(a).toContain("bg-foreground")
    expect(d).toBe(c)
    expect(c).toContain("bg-muted-foreground")
    const states = [...container.querySelectorAll("[role=img]")].map((x) => x.getAttribute("data-status"))
    expect(states).toEqual(["active", "active", "normal", "normal"])
  })

  it("IconTileDot draws a warning as the lighter warning mark, as every small fill does", () => {
    const { container } = render(<IconTileDot status="warning" label="w" />)
    const dot = container.querySelector("[role=img]")!.className
    expect(dot).toContain("bg-warning-mark")
  })

  it("IconTile writes each prop with a default as a data attribute, defaults included", () => {
    const { container } = render(
      <>
        <IconTile />
        <IconTile variant="soft" size="lg" shape="circle" status="warning" />
      </>,
    )
    const attrs = [...container.querySelectorAll("[data-slot=icon-tile]")].map((x) =>
      ["variant", "status", "size", "shape"].map((k) => x.getAttribute(`data-${k}`)),
    )
    expect(attrs).toEqual([
      ["outline", "normal", "md", "square"],
      ["soft", "warning", "lg", "circle"],
    ])
  })

  it("IconTile takes status; the deprecated tone draws the same, its neutral as normal", () => {
    const { container } = render(
      <>
        <IconTile variant="soft" status="warning" />
        <IconTile variant="soft" tone="warning" />
        <IconTile variant="solid" status="normal" />
        <IconTile variant="solid" tone="neutral" />
        <IconTile />
      </>,
    )
    const [s, t, n, nt, plain] = [...container.querySelectorAll("[data-slot=icon-tile]")]
    expect(t.className).toBe(s.className)
    expect(nt.className).toBe(n.className)
    expect([s, t, n, nt, plain].map((x) => x.getAttribute("data-status"))).toEqual([
      "warning",
      "warning",
      "normal",
      "normal",
      "normal",
    ])
  })

  it("Progress takes info, warning, danger and neutral; a finished bar is neutral", () => {
    const { container } = render(
      <>
        <Progress value={100} tone="neutral" />
        {/* @ts-expect-error success was removed in 0.40 */}
        <Progress value={100} tone="success" />
      </>,
    )
    const bars = container.querySelectorAll("[data-slot=progress] > div")
    expect(bars[0].className).toContain("bg-neutral")
    expect(bars[1].className).not.toContain("bg-neutral")
  })
})
