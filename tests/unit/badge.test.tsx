import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { Badge, CountBadge, ResultBadge } from "@/registry/syncrobotic/ui/badge"

afterEach(cleanup)

describe("Badge", () => {
  it("is neutral by default, or an outline", () => {
    render(
      <>
        <Badge>Beta</Badge>
        <Badge variant="outline">Production</Badge>
      </>,
    )
    expect(screen.getByText("Beta").className).toContain("bg-neutral-subtle")
    expect(screen.getByText("Production").className).toContain("ring-border")
  })

  it('still draws the deprecated tone="outline" as the outline', () => {
    render(
      <>
        <Badge variant="outline">New</Badge>
        <Badge tone="outline">Old</Badge>
      </>,
    )
    expect(screen.getByText("Old").className).toBe(screen.getByText("New").className)
  })

  it("has no status tones since 0.40: a state is an InlineStatus", () => {
    render(
      <>
        {/* @ts-expect-error the tinted tones were removed in 0.40 */}
        <Badge tone="warning">Low battery</Badge>
        {/* @ts-expect-error the tinted tones were removed in 0.40 */}
        <Badge tone="success">Docked</Badge>
      </>,
    )
    for (const t of ["Low battery", "Docked"])
      expect(screen.getByText(t).className).not.toMatch(/(warning|success|danger|info)/)
  })
})

describe("CountBadge and ResultBadge keep their own looks", () => {
  it("draws a count in grey by default, and one of problems in danger on its tint", () => {
    const { rerender } = render(<CountBadge count={3} />)
    expect(screen.getByText("3").className).toContain("bg-muted")
    expect(screen.getByText("3").className).not.toContain("text-danger")
    rerender(<CountBadge count={3} tone="danger" />)
    expect(screen.getByText("3").className).toContain("bg-danger-subtle")
    expect(screen.getByText("3").className).toContain("text-danger")
  })

  it("draws a failed result as a danger outline and a pass in grey", () => {
    render(
      <>
        <ResultBadge result="passed" />
        <ResultBadge result="failed" />
      </>,
    )
    expect(screen.getByText("Passed").className).toContain("bg-neutral-subtle")
    expect(screen.getByText("Failed").className).toContain("ring-danger")
    expect(screen.getByText("Failed").className).toContain("text-danger")
    expect(screen.getByText("Failed").className).not.toContain("bg-neutral-subtle")
  })

  it("writes its look as data attributes, the deprecated tone as the variant it draws", () => {
    const { container } = render(
      <>
        <Badge>Beta</Badge>
        <Badge variant="outline">v2</Badge>
        <Badge tone="outline">Staging</Badge>
        <CountBadge count={3} />
        <CountBadge count={2} tone="danger" />
      </>,
    )
    expect([...container.querySelectorAll("[data-slot=badge]")].map((b) => b.getAttribute("data-variant"))).toEqual([
      "default",
      "outline",
      "outline",
    ])
    expect([...container.querySelectorAll("[data-slot=count-badge]")].map((b) => b.getAttribute("data-tone"))).toEqual([
      "neutral",
      "danger",
    ])
  })
})
