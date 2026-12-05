import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import { renderToString } from "react-dom/server"
import { afterEach, describe, expect, it, vi } from "vitest"
import { Trace, TraceItem } from "@/registry/syncrobotic/ui/trace"
import { Tree, type TreeNode } from "@/registry/syncrobotic/ui/tree"

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

// What the expand animation is gated on, as in Collapsible and Accordion: open, and measured by Radix.
const animates = `[data-state="open"][style*="--radix-collapsible-content-height:"]`
const openRegion = (root: ParentNode) => root.querySelector<HTMLElement>('[data-state="open"][class*="animate-expand"]')

const items: TreeNode[] = [
  { id: "images", label: "images", children: [{ id: "a.jpg", label: "a.jpg" }] },
  { id: "labels", label: "labels", children: [{ id: "boxes.json", label: "boxes.json" }] },
]
const tree = (expanded?: string[]) => <Tree label="Files" items={items} defaultExpanded={expanded} />
const trace = (open?: boolean) => (
  <Trace>
    <TraceItem status="done" title="Plan" defaultOpen={open}>
      Read the map.
    </TraceItem>
  </Trace>
)

describe.each([
  ["Tree", () => tree(["images"]), () => tree(), () => screen.getByRole("button", { name: "Items under images" })],
  ["TraceItem", () => trace(true), () => trace(), () => screen.getByRole("button", { name: /Plan/ })],
])("%s first paint", (_, openOnServer, closed, trigger) => {
  it("does not animate a branch that is open in the server's HTML", () => {
    const host = document.createElement("div")
    host.innerHTML = renderToString(openOnServer())
    const open = openRegion(host)
    expect(open).toBeTruthy()
    expect(open!.matches(animates)).toBe(false)
    // Neither way is ungated, so nothing plays before Radix has measured.
    expect(open!.className).not.toMatch(/(^|\s)data-\[state=(open|closed)\]:animate-/)
  })

  it("animates a branch the user opens, once Radix has measured it", () => {
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({ height: 48, width: 320 } as DOMRect)
    render(closed())
    act(() => fireEvent.click(trigger()))
    expect(openRegion(document)!.matches(animates)).toBe(true)
  })
})
