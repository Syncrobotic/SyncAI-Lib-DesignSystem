import { cleanup, render } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { Timeline, TimelineItem } from "@/registry/syncrobotic/ui/timeline"
import { Trace, TraceItem } from "@/registry/syncrobotic/ui/trace"

afterEach(cleanup)

type Size = "md" | "sm" | "default" | undefined

// The class of every element, so two renders compare without their generated ids.
const classes = (ui: React.ReactElement) => {
  const { container, unmount } = render(ui)
  const out = [...container.querySelectorAll("*")].map((e) => e.getAttribute("class"))
  unmount()
  return out
}

const timeline = (size: Size) => (
  <Timeline size={size}>
    <TimelineItem title="Docked" />
    <TimelineItem title="Patrol started" />
  </Timeline>
)

const trace = (size: Size) => (
  <Trace size={size}>
    <TraceItem status="done" title="Plan route" />
    <TraceItem status="running" title="Drive" />
  </Trace>
)

describe("size: sm | md, md the default", () => {
  it.each([
    ["Timeline", timeline],
    ["Trace", trace],
  ] as const)("%s: md draws as the default, the deprecated default still works, sm is tighter", (_, ui) => {
    const unset = classes(ui(undefined))
    expect(classes(ui("md"))).toEqual(unset)
    expect(classes(ui("default"))).toEqual(unset)
    expect(classes(ui("sm"))).not.toEqual(unset)
  })
})
