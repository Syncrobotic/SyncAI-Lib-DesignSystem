import { cleanup, render } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { ResponsiveTable } from "@/registry/syncrobotic/ui/responsive-table"
import { ScrollFade } from "@/registry/syncrobotic/ui/scroll-fade"
import { scrollFadeMask } from "@/registry/syncrobotic/ui/table"

afterEach(cleanup)

// jsdom has no layout, so make the box report that it scrolls.
const scrolling = (el: HTMLElement) => {
  Object.defineProperties(el, {
    scrollHeight: { configurable: true, value: 1000 },
    clientHeight: { configurable: true, value: 200 },
  })
  el.dispatchEvent(new Event("scroll"))
}

describe("ScrollFade", () => {
  it("is a Tab stop while it scrolls, fading the edge that hides content", async () => {
    const { container, rerender } = render(<ScrollFade>text</ScrollFade>)
    const box = container.firstElementChild as HTMLElement
    expect(box.hasAttribute("tabindex")).toBe(false)
    scrolling(box)
    rerender(<ScrollFade>text</ScrollFade>)
    expect(box.getAttribute("tabindex")).toBe("0")
    expect(box.style.getPropertyValue("--fade-end")).toBe("1.5rem")
    expect(box.style.getPropertyValue("--fade-start")).toBe("0rem")
  })

  it("holding a control, it is not a Tab stop: a sheet opens on its first field", () => {
    const { container, rerender } = render(
      <ScrollFade>
        <input aria-label="Name" />
      </ScrollFade>,
    )
    const box = container.firstElementChild as HTMLElement
    scrolling(box)
    rerender(
      <ScrollFade>
        <input aria-label="Name" />
      </ScrollFade>,
    )
    expect(box.style.getPropertyValue("--fade-end")).toBe("1.5rem")
    expect(box.hasAttribute("tabindex")).toBe(false)
  })

  it("fadeSize sets how far each fade runs", () => {
    const { container, rerender } = render(<ScrollFade fadeSize="4rem">text</ScrollFade>)
    const box = container.firstElementChild as HTMLElement
    scrolling(box)
    rerender(<ScrollFade fadeSize="4rem">text</ScrollFade>)
    expect(box.style.getPropertyValue("--fade-end")).toBe("4rem")
  })
})

describe("scrollFadeMask", () => {
  it("runs 2rem by default and as far as size says", () => {
    expect(scrollFadeMask({ start: false, end: true }, undefined, "y")?.maskImage).toBe(
      "linear-gradient(to bottom, black, black, black calc(100% - 2rem), transparent)",
    )
    expect(scrollFadeMask({ start: true, end: false }, "40px", "y", "var(--h-row)")?.maskImage).toBe(
      "linear-gradient(to bottom, black 40px, transparent 40px, black calc(40px + var(--h-row)), black)",
    )
  })
})

describe("ResponsiveTable", () => {
  it("passes maxHeight and fadeSize on to its table", () => {
    render(
      <ResponsiveTable
        layout="table"
        label="Robots"
        rows={[{ id: "7F3A" }]}
        columns={[{ id: "id", header: "Robot", cell: (r: { id: string }) => r.id }]}
        rowKey={(r) => r.id}
        maxHeight="20rem"
        fadeSize="var(--h-row)"
      />,
    )
    const box = document.querySelector<HTMLElement>("[data-slot=table-container]")!
    expect(box.style.maxHeight).toBe("20rem")
    expect(box.className).toMatch(/overflow-y-auto/)
  })
})
