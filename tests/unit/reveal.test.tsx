import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { AnimatedHeight, Reveal } from "@/registry/syncrobotic/ui/reveal"

afterEach(cleanup)

const part = (msg: string | null) => (
  <Reveal open={!!msg}>{msg && <p data-testid="msg">{msg}</p>}</Reveal>
)

describe("Reveal", () => {
  it("keeps what it showed while it folds shut, and is inert and hidden from assistive tech", () => {
    const { container, rerender } = render(part("Could not save"))
    const reveal = container.querySelector("[data-slot=reveal]")!
    expect(reveal.getAttribute("data-state")).toBe("open")
    expect(reveal.hasAttribute("inert")).toBe(false)
    rerender(part(null))
    expect(screen.getByTestId("msg").textContent).toBe("Could not save")
    expect(reveal.getAttribute("data-state")).toBe("closed")
    expect(reveal.hasAttribute("inert")).toBe(true)
    expect(reveal.getAttribute("aria-hidden")).toBe("true")
  })

  it("shows new content the moment it opens again", () => {
    const { rerender } = render(part("First"))
    rerender(part(null))
    rerender(part("Second"))
    expect(screen.getByTestId("msg").textContent).toBe("Second")
  })
})

describe("AnimatedHeight", () => {
  it("renders its children in an auto-height box", () => {
    const { container } = render(
      <AnimatedHeight className="flex">
        <span>Dock A</span>
      </AnimatedHeight>,
    )
    const box = container.querySelector<HTMLElement>("[data-slot=animated-height]")!
    expect(box.style.height).toBe("")
    expect(box.firstElementChild!.className).toBe("flex")
    expect(screen.getByText("Dock A")).toBeTruthy()
  })
})
