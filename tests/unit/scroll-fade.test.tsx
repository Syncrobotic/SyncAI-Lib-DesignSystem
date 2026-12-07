import { cleanup, render } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { ScrollFade } from "@/registry/syncrobotic/ui/scroll-area"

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
})
