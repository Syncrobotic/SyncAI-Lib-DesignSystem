import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { Button } from "@/registry/syncrobotic/ui/button"
import { ButtonGroup, ButtonGroupSeparator, ButtonGroupText } from "@/registry/syncrobotic/ui/button-group"

afterEach(cleanup)

describe("ButtonGroup", () => {
  it("is a group named by its label, with its children in order", () => {
    render(
      <ButtonGroup aria-label="Page">
        <button type="button">Previous</button>
        <ButtonGroupText>3 / 12</ButtonGroupText>
        <button type="button">Next</button>
      </ButtonGroup>,
    )
    const group = screen.getByRole("group", { name: "Page" })
    expect(group.getAttribute("data-slot")).toBe("button-group")
    expect(group.getAttribute("data-orientation")).toBe("horizontal")
    expect(Array.from(group.children).map((c) => c.textContent)).toEqual(["Previous", "3 / 12", "Next"])
    expect(screen.getAllByRole("button").map((b) => b.textContent)).toEqual(["Previous", "Next"])
  })

  it("stacks vertically and merges className", () => {
    render(<ButtonGroup aria-label="Zoom" orientation="vertical" className="custom" />)
    const group = screen.getByRole("group", { name: "Zoom" })
    expect(group.getAttribute("data-orientation")).toBe("vertical")
    expect(group.className).toContain("flex-col")
    expect(group.className).toContain("custom")
  })

  it("ButtonGroupText is a plain span, or its child with asChild", () => {
    render(
      <>
        <ButtonGroupText>GB</ButtonGroupText>
        <ButtonGroupText asChild>
          <label htmlFor="q">Scope</label>
        </ButtonGroupText>
      </>,
    )
    expect(screen.getByText("GB").tagName).toBe("SPAN")
    const label = screen.getByText("Scope")
    expect(label.tagName).toBe("LABEL")
    expect(label.getAttribute("data-slot")).toBe("button-group-text")
  })

  it("ButtonGroupSeparator is a separator, vertical by default", () => {
    render(
      <>
        <ButtonGroupSeparator />
        <ButtonGroupSeparator orientation="horizontal" />
      </>,
    )
    const [v, h] = screen.getAllByRole("separator")
    expect(v!.getAttribute("aria-orientation")).toBe("vertical")
    expect(h!.getAttribute("aria-orientation")).toBe("horizontal")
  })

  it("is one rounded track: its parts 4 px in and 4 px apart, rounded, never a squared inner corner", () => {
    render(
      <ButtonGroup aria-label="Route">
        <Button variant="outline">Edit</Button>
        <Button variant="outline">Export</Button>
      </ButtonGroup>,
    )
    const group = screen.getByRole("group", { name: "Route" })
    for (const c of ["rounded-sm", "p-1", "gap-1", "ring-1", "*:rounded-xs", "*:data-[variant=outline]:ring-0"])
      expect(group.className).toContain(c)
    expect(group.className).not.toMatch(/rounded-[lrtb]-none|-m[lt]-px/)
  })

  it("takes the height of one of its buttons, by their size", () => {
    render(
      <>
        <ButtonGroup aria-label="Default">
          <Button variant="outline">Copy</Button>
        </ButtonGroup>
        <ButtonGroup aria-label="Small">
          <Button variant="outline" size="sm">
            Copy
          </Button>
        </ButtonGroup>
      </>,
    )
    const group = screen.getByRole("group", { name: "Default" })
    expect(group.className).toContain("h-(--h-md)")
    expect(group.className).toContain("has-[>[data-size=sm]]:h-(--h-sm)")
    expect(screen.getByRole("group", { name: "Small" }).querySelector("[data-size=sm]")).not.toBeNull()
  })
})
