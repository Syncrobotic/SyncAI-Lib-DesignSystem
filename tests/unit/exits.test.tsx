// Every enter has an exit (design language, motion): a mark, a check and a note that leave fade or fold instead of
// vanishing in one frame. And a chart's parts keep their 2 px gap, and a share bar its three parts and Other.
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { CardMission, sampleMissions } from "@/registry/syncrobotic/blocks/card-mission"
import { Autocomplete } from "@/registry/syncrobotic/ui/autocomplete"
import { Checkbox } from "@/registry/syncrobotic/ui/checkbox"
import { RadioGroup, RadioGroupItem } from "@/registry/syncrobotic/ui/radio-group"
import { ShareBar } from "@/registry/syncrobotic/ui/share-bar"

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const indicator = (el: Element) => el.querySelector("[data-state]:not([role])") as HTMLElement

describe("a mark that leaves fades out", () => {
  it("a checkbox keeps its check mounted, faded out on the exit curve when unchecked", () => {
    render(<Checkbox aria-label="Notify" />)
    const box = screen.getByRole("checkbox", { name: "Notify" })
    const mark = indicator(box)
    expect(mark.getAttribute("data-state")).toBe("unchecked")
    expect(mark.className).toContain("data-[state=unchecked]:opacity-0")
    expect(mark.className).toContain("data-[state=unchecked]:ease-(--ease-exit)")
    fireEvent.click(box)
    expect(indicator(box).getAttribute("data-state")).toBe("checked")
    fireEvent.click(box)
    expect(indicator(box)).toBe(mark)
  })

  it("a select-all going from some to none fades its dash, not a check", () => {
    const { rerender } = render(<Checkbox aria-label="All" checked="indeterminate" />)
    const mark = indicator(screen.getByRole("checkbox"))
    rerender(<Checkbox aria-label="All" checked={false} />)
    expect(mark.hasAttribute("data-dash")).toBe(true)
    rerender(<Checkbox aria-label="All" checked />)
    expect(mark.hasAttribute("data-dash")).toBe(false)
  })

  it("an uncontrolled box checked from an indeterminate default fades a check when unchecked, not a dash", () => {
    render(<Checkbox aria-label="All" defaultChecked="indeterminate" />)
    const box = screen.getByRole("checkbox")
    expect(indicator(box).hasAttribute("data-dash")).toBe(true)
    fireEvent.click(box)
    expect(indicator(box).getAttribute("data-state")).toBe("checked")
    fireEvent.click(box)
    expect(indicator(box).getAttribute("data-state")).toBe("unchecked")
    expect(indicator(box).hasAttribute("data-dash")).toBe(false)
  })

  it("a radio's dot stays mounted in every item, so it fades out of the old choice", () => {
    render(
      <RadioGroup aria-label="Digest" defaultValue="daily">
        <RadioGroupItem value="daily" aria-label="Daily" />
        <RadioGroupItem value="weekly" aria-label="Weekly" />
      </RadioGroup>,
    )
    const weekly = screen.getByRole("radio", { name: "Weekly" })
    expect(indicator(weekly).getAttribute("data-state")).toBe("unchecked")
    fireEvent.click(weekly)
    expect(indicator(screen.getByRole("radio", { name: "Daily" })).getAttribute("data-state")).toBe("unchecked")
    expect(indicator(weekly).getAttribute("data-state")).toBe("checked")
  })

  it("an autocomplete draws the check on every option, shown only on the chosen one", () => {
    render(
      <Autocomplete
        aria-label="Robot"
        value="dock"
        options={[
          { value: "dog", label: "Patrol dog" },
          { value: "dock", label: "Dock A" },
        ]}
      />,
    )
    fireEvent.keyDown(screen.getByRole("combobox", { name: "Robot" }), { key: "ArrowDown" })
    const [dog, dock] = screen.getAllByRole("option")
    expect(dog!.querySelector("svg")!.getAttribute("class")).toContain("opacity-0")
    expect(dock!.querySelector("svg")!.getAttribute("class")).not.toContain("opacity-0")
  })
})

describe("a note that leaves folds", () => {
  it("Card Mission's blocked note sits in a Reveal that shuts when the block clears", () => {
    const blocked = sampleMissions[1]!
    const { container, rerender } = render(<CardMission missions={[blocked]} />)
    const reveal = container.querySelector("[data-slot=reveal]")!
    expect(reveal.getAttribute("data-state")).toBe("open")
    rerender(<CardMission missions={[{ ...blocked, reason: undefined }]} />)
    expect(reveal.getAttribute("data-state")).toBe("closed")
    // It keeps the words while it folds.
    expect(reveal.textContent).toContain(blocked.reason)
  })
})

describe("a share bar's parts", () => {
  it("a share bar's parts are 2 px apart, and a fifth part is warned about", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    const parts = ["a", "b", "c", "d", "e"].map((key) => ({ key, label: key, value: 1 }))
    render(<ShareBar label="Use" segments={parts.slice(0, 4)} />)
    expect(screen.getByRole("img").className).toContain("gap-0.5")
    expect(warn).not.toHaveBeenCalled()
    cleanup()
    render(<ShareBar label="Use" segments={parts} />)
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("fold the rest into one Other part"))
  })
})
