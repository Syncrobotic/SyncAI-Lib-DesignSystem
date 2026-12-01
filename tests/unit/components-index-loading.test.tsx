import { cleanup, fireEvent, render } from "@testing-library/react"
import { afterAll, describe, expect, it, vi } from "vitest"

const prefetch = vi.fn()
vi.mock("next/navigation", () => ({ useRouter: () => ({ prefetch }), usePathname: () => "/docs/components" }))
// next/link as a plain anchor that keeps its prefetch prop, so the test can read it.
vi.mock("next/link", () => ({
  default: ({ prefetch: p, ...props }: React.ComponentProps<"a"> & { prefetch?: boolean | null }) => (
    <a data-prefetch={String(p)} {...props} />
  ),
}))

import ComponentsIndex from "../../app/(site)/(docs)/docs/components/page"

afterAll(cleanup)

// How /docs/components loads on a phone (about 140 pictures, 50 screens): only the first card's picture is fetched at once
// and first (the page's largest paint); every other one waits until it nears the screen. Each has its size before it
// loads (no shift) and a sizes list, so a phone fetches the picture for its card, not the screen. Cards prefetch their
// page on intent, not as they scroll by (that was every page on the way down).
describe("/docs/components loading", () => {
  const { container } = render(<ComponentsIndex />)
  const imgs = [...container.querySelectorAll(".component-cards img")]
  const cards = [...container.querySelectorAll<HTMLAnchorElement>(".component-cards a")]

  it("pictures every card in both themes", () => {
    expect(cards.length).toBeGreaterThan(100)
    expect(imgs.length).toBe(cards.length * 2)
  })

  it("fetches only the first card's picture eagerly, at high priority", () => {
    const eager = imgs.filter((i) => i.getAttribute("loading") !== "lazy")
    expect(eager).toEqual(imgs.slice(0, 2))
    for (const i of eager) expect(i.getAttribute("fetchpriority")).toBe("high")
    expect(imgs.slice(2).filter((i) => i.hasAttribute("fetchpriority"))).toEqual([])
  })

  it("gives every picture its size and a sizes list for the card's width", () => {
    const bad = imgs.filter(
      (i) =>
        i.getAttribute("width") !== "400" ||
        i.getAttribute("height") !== "250" ||
        !/ 800w$/.test(i.getAttribute("srcset") ?? "") ||
        !/calc\(100vw - 2rem\)$/.test(i.getAttribute("sizes") ?? ""),
    )
    expect(bad.map((i) => i.getAttribute("src"))).toEqual([])
  })

  it("prefetches a card's page on intent only", () => {
    expect(cards.filter((a) => a.dataset.prefetch !== "false").map((a) => a.getAttribute("href"))).toEqual([])
    fireEvent.pointerEnter(cards[3])
    fireEvent.focus(cards[4])
    expect(prefetch.mock.calls.map(([href]) => href)).toEqual([
      cards[3].getAttribute("href"),
      cards[4].getAttribute("href"),
    ])
  })
})
