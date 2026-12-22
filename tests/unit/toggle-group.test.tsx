import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { ToggleGroup, ToggleGroupItem } from "@/registry/syncrobotic/ui/toggle-group"

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

// Radix moves roving focus on the next tick after the key.
const press = (el: Element, key: string) =>
  act(() => {
    fireEvent.keyDown(el, { key })
    vi.runAllTimers()
  })

const items = ["Map", "Camera", "Lidar"].map((v) => (
  <ToggleGroupItem key={v} value={v.toLowerCase()}>
    {v}
  </ToggleGroupItem>
))

describe("ToggleGroup", () => {
  it("single: one radio checked at a time, reported through onValueChange", () => {
    const onValueChange = vi.fn()
    render(
      <ToggleGroup type="single" aria-label="View" defaultValue="map" onValueChange={onValueChange}>
        {items}
      </ToggleGroup>,
    )
    expect(screen.getByRole("radiogroup", { name: "View" }).getAttribute("data-slot")).toBe("toggle-group")
    const map = screen.getByRole("radio", { name: "Map" })
    const camera = screen.getByRole("radio", { name: "Camera" })
    expect(map.getAttribute("aria-checked")).toBe("true")
    expect(map.getAttribute("data-slot")).toBe("toggle-group-item")
    act(() => fireEvent.click(camera))
    expect(onValueChange).toHaveBeenLastCalledWith("camera")
    expect(camera.getAttribute("aria-checked")).toBe("true")
    expect(camera.getAttribute("data-state")).toBe("on")
    expect(map.getAttribute("aria-checked")).toBe("false")
  })

  it("multiple: a toolbar of buttons with aria-pressed, any mix on", () => {
    const onValueChange = vi.fn()
    render(
      <ToggleGroup type="multiple" aria-label="Layers" onValueChange={onValueChange}>
        {items}
      </ToggleGroup>,
    )
    expect(screen.getByRole("toolbar", { name: "Layers" })).toBeTruthy()
    const map = screen.getByRole("button", { name: "Map" })
    const lidar = screen.getByRole("button", { name: "Lidar" })
    act(() => fireEvent.click(map))
    act(() => fireEvent.click(lidar))
    expect(onValueChange).toHaveBeenLastCalledWith(["map", "lidar"])
    expect(map.getAttribute("aria-pressed")).toBe("true")
    expect(lidar.getAttribute("aria-pressed")).toBe("true")
    act(() => fireEvent.click(map))
    expect(map.getAttribute("aria-pressed")).toBe("false")
    expect(onValueChange).toHaveBeenLastCalledWith(["lidar"])
  })

  it("follows a controlled value", () => {
    const { rerender } = render(
      <ToggleGroup type="single" aria-label="View" value="map">
        {items}
      </ToggleGroup>,
    )
    act(() => fireEvent.click(screen.getByRole("radio", { name: "Lidar" })))
    expect(screen.getByRole("radio", { name: "Map" }).getAttribute("aria-checked")).toBe("true")
    rerender(
      <ToggleGroup type="single" aria-label="View" value="lidar">
        {items}
      </ToggleGroup>,
    )
    expect(screen.getByRole("radio", { name: "Lidar" }).getAttribute("aria-checked")).toBe("true")
  })

  it("moves focus with the arrow keys (roving tabindex), wrapping at the ends", () => {
    vi.useFakeTimers()
    render(
      <ToggleGroup type="single" aria-label="View" defaultValue="map">
        {items}
      </ToggleGroup>,
    )
    const [map, camera, lidar] = screen.getAllByRole("radio")
    // One tab stop: the group takes it and hands focus to the item that is on.
    act(() => screen.getByRole("radiogroup").focus())
    expect(document.activeElement).toBe(map)
    press(map!, "ArrowRight")
    expect(document.activeElement).toBe(camera)
    press(camera!, "End")
    expect(document.activeElement).toBe(lidar)
    press(lidar!, "ArrowRight")
    expect(document.activeElement).toBe(map)
  })

  it("lays out vertically, and Down moves focus", () => {
    vi.useFakeTimers()
    render(
      <ToggleGroup type="single" aria-label="View" orientation="vertical">
        {items}
      </ToggleGroup>,
    )
    const group = screen.getByRole("radiogroup")
    expect(group.getAttribute("data-orientation")).toBe("vertical")
    expect(group.className).toContain("flex-col")
    const [map, camera] = screen.getAllByRole("radio")
    act(() => map!.focus())
    press(map!, "ArrowDown")
    expect(document.activeElement).toBe(camera)
  })

  it("joined outline: one rounded track, the items rounded inside it with no edge of their own", () => {
    render(
      <ToggleGroup type="single" aria-label="Tool" defaultValue="map">
        {items}
      </ToggleGroup>,
    )
    const group = screen.getByRole("radiogroup", { name: "Tool" })
    for (const c of ["rounded-sm", "p-1", "gap-1", "ring-1", "h-(--h-md)"]) expect(group.className).toContain(c)
    expect(group.className).not.toMatch(/rounded-[lrtb]-none|-m[lt]-px/)
    const map = screen.getByRole("radio", { name: "Map" })
    expect(map.className).toContain("rounded-xs")
    expect(map.className).toContain("h-full")
    expect(map.className).not.toContain("ring-1")
  })

  it("spaced or ghost: no track, each item keeps its own corners", () => {
    render(
      <>
        <ToggleGroup type="multiple" aria-label="Spaced" joined={false}>
          {items}
        </ToggleGroup>
        <ToggleGroup type="multiple" aria-label="Ghost" variant="ghost">
          {items}
        </ToggleGroup>
      </>,
    )
    const spaced = screen.getByRole("toolbar", { name: "Spaced" })
    const ghost = screen.getByRole("toolbar", { name: "Ghost" })
    expect(spaced.className).toContain("gap-2")
    expect(ghost.className).toContain("gap-1")
    for (const g of [spaced, ghost]) {
      expect(g.className).not.toContain("ring-1")
      expect(g.querySelector("[data-slot=toggle-group-item]")!.className).toContain("rounded-sm")
    }
  })

  it("writes its look as data attributes, defaults included", () => {
    const { container } = render(
      <>
        <ToggleGroup type="single" aria-label="a">
          <ToggleGroupItem value="x">X</ToggleGroupItem>
        </ToggleGroup>
        <ToggleGroup type="single" aria-label="b" variant="ghost" size="sm" joined={false}>
          <ToggleGroupItem value="x">X</ToggleGroupItem>
        </ToggleGroup>
      </>,
    )
    const [a, b] = [...container.querySelectorAll("[data-slot=toggle-group]")]
    expect([a!.getAttribute("data-variant"), a!.getAttribute("data-size"), a!.hasAttribute("data-joined")]).toEqual([
      "outline",
      "md",
      true,
    ])
    expect([b!.getAttribute("data-variant"), b!.getAttribute("data-size"), b!.hasAttribute("data-joined")]).toEqual([
      "ghost",
      "sm",
      false,
    ])
  })
})
