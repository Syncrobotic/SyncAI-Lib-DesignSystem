import { cleanup, render } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { Stepper, StepperItem } from "@/registry/syncrobotic/ui/stepper"

afterEach(cleanup)

const steps = (align?: "center" | "edges", n = 4, size?: "sm" | "md") => {
  const { container } = render(
    <Stepper value={2} align={align} size={size}>
      {Array.from({ length: n }, (_, i) => (
        <StepperItem key={i} title={`Step ${i + 1}`} />
      ))}
    </Stepper>,
  )
  return [...container.querySelectorAll<HTMLElement>("[data-slot=stepper-item]")]
}
const classes = (el: Element | null) => (el?.className ?? "").split(" ")
const connector = (li: HTMLElement) => li.querySelector<HTMLElement>("span[aria-hidden=true].absolute")

describe("Stepper align (#548)", () => {
  it("centres every step by default, as before", () => {
    const items = steps()
    for (const li of items) expect(classes(li)).toContain("items-center")
    expect(classes(connector(items[0]!))).toEqual(expect.arrayContaining(["left-1/2", "-right-1/2"]))
  })

  it("puts the first step at the start and the last at the end, the others centred", () => {
    const [first, second, third, last] = steps("edges")
    expect(classes(first)).toContain("items-start")
    expect(classes(second)).toContain("items-center")
    expect(classes(third)).toContain("items-center")
    expect(classes(last)).toContain("items-end")
    expect(first!.textContent).toContain("Step 1")
  })

  it("draws each connector from its dot's centre to the next dot's centre", () => {
    const [first, second, third] = steps("edges")
    // From the first dot (16 px in) to the second (its column's centre).
    expect(classes(connector(first!))).toEqual(expect.arrayContaining(["left-4", "-right-1/2"]))
    expect(classes(connector(second!))).toEqual(expect.arrayContaining(["left-1/2", "-right-1/2"]))
    // To the last dot, 16 px before its column's end.
    expect(classes(connector(third!))).toEqual(
      expect.arrayContaining(["left-1/2", "right-[calc(-100%+var(--spacing)*4)]"]),
    )
    const small = steps("edges", 2, "sm")
    expect(classes(connector(small[0]!))).toEqual(
      expect.arrayContaining(["left-3", "right-[calc(-100%+var(--spacing)*3)]"]),
    )
  })

  it("leaves a single step and the vertical stepper alone", () => {
    expect(classes(steps("edges", 1)[0])).toContain("items-center")
    const { container } = render(
      <Stepper value={1} align="edges" orientation="vertical">
        <StepperItem title="A" />
        <StepperItem title="B" />
      </Stepper>,
    )
    for (const li of container.querySelectorAll("[data-slot=stepper-item]")) {
      expect(classes(li)).not.toContain("items-start")
      expect(classes(li)).not.toContain("items-end")
    }
  })
})
