import type * as React from "react"
import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { SectionHeader } from "@/registry/syncrobotic/ui/section-header"

// Typography's two section levels in one part (#385): md 16 px bold on the page, sm 14 px medium inside a surface;
// the count in full.
afterEach(cleanup)

describe("SectionHeader", () => {
  it("is a page section by default: an h2, 16 px bold", () => {
    render(<SectionHeader title="Robots" />)
    const h = screen.getByRole("heading", { name: "Robots" })
    expect(h.tagName).toBe("H2")
    expect(h.className).toContain("text-base font-bold")
    expect(h.closest("[data-slot=section-header]")?.getAttribute("data-size")).toBe("md")
  })

  it("inside a surface it is an h3 at 14 px medium, never bold", () => {
    render(<SectionHeader size="sm" title="Sensors" />)
    const h = screen.getByRole("heading", { name: "Sensors" })
    expect(h.tagName).toBe("H3")
    expect(h.className).toContain("text-sm font-medium")
    expect(h.className).not.toContain("font-bold")
  })

  it.each([
    ["md", "h3"],
    ["sm", "h2"],
    ["sm", "h4"],
  ] as const)("an %s header takes as=%s and keeps its look", (size, as) => {
    render(
      <>
        <SectionHeader size={size} as={as} title="Shifts" />
        <SectionHeader size={size} title="Base" />
      </>,
    )
    const h = screen.getByRole("heading", { name: "Shifts" })
    expect(h.tagName).toBe(as.toUpperCase())
    expect(h.className).toBe(screen.getByRole("heading", { name: "Base" }).className)
  })

  it("still takes the deprecated variant: page is md, surface is sm, and size wins", () => {
    const drawn = (el: React.ReactElement) => {
      const { container } = render(el)
      const html = container.innerHTML
      cleanup()
      return html
    }
    expect(drawn(<SectionHeader variant="surface" title="A" />)).toBe(drawn(<SectionHeader size="sm" title="A" />))
    expect(drawn(<SectionHeader variant="page" title="A" />)).toBe(drawn(<SectionHeader title="A" />))
    expect(drawn(<SectionHeader variant="surface" size="md" title="A" />)).toBe(drawn(<SectionHeader title="A" />))
  })

  it("writes the count in full with grouping, in the heading's name", () => {
    render(<SectionHeader title="Images" count={135287} />)
    expect(screen.getByRole("heading", { name: "Images 135,287" })).toBeTruthy()
    const count = document.querySelector("[data-slot=section-header-count]")!
    expect(count.textContent).toBe("135,287")
    expect(count.className).toContain("tabular-nums")
  })

  it("writes the count in the locale it is given, and shows a count of 0", () => {
    const { rerender } = render(<SectionHeader title="Bilder" count={135287} locale="de" />)
    expect(document.querySelector("[data-slot=section-header-count]")!.textContent).toBe("135.287")
    rerender(<SectionHeader title="Alarms" count={0} />)
    expect(document.querySelector("[data-slot=section-header-count]")!.textContent).toBe("0")
  })

  it("puts the id on the heading, the description under it and the actions beside it", () => {
    render(
      <section aria-labelledby="fleet">
        <SectionHeader
          id="fleet"
          title="Fleet"
          description="Every robot on site."
          actions={<button type="button">Add robot</button>}
        />
      </section>,
    )
    expect(screen.getByRole("region", { name: "Fleet" })).toBeTruthy()
    expect(screen.getByText("Every robot on site.").tagName).toBe("P")
    const actions = document.querySelector("[data-slot=section-header-actions]")!
    expect(actions.contains(screen.getByRole("button", { name: "Add robot" }))).toBe(true)
  })

  it("renders no count, line or actions when none are given", () => {
    render(<SectionHeader title="Fleet" />)
    expect(document.querySelector("[data-slot=section-header-count]")).toBeNull()
    expect(document.querySelector("[data-slot=section-header-actions]")).toBeNull()
    expect(document.querySelector("[data-slot=section-header] p")).toBeNull()
  })
})
