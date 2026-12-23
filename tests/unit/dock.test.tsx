// What the robot shell relies on from Dock: its tiers in order (state, action, navigation), two named actions, and a
// tab bar that marks the current tab and carries an event count.
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { Dock, DockActions, DockNav, type NavItem } from "@/registry/syncrobotic/shell/dock"

afterEach(cleanup)

const Icon = (p: React.SVGProps<SVGSVGElement>) => <svg {...p} />
const items: NavItem[] = [
  { key: "home", label: "Home", icon: Icon },
  { key: "events", label: "Events", icon: Icon, badge: 120 },
  { key: "map", label: "Map", icon: Icon, badge: 0 },
]

describe("Dock", () => {
  it("stacks the state action, the page's action and the navigation, top to bottom", () => {
    const { container } = render(<Dock state={<p>state</p>} action={<p>action</p>} nav={<p>nav</p>} />)
    expect(container.firstElementChild?.textContent).toBe("stateactionnav")
  })

  it("leaves out the tiers a page does not have", () => {
    const { container } = render(<Dock state={<p>state</p>} />)
    expect(container.firstElementChild?.children).toHaveLength(1)
  })
})

describe("DockActions", () => {
  it("are two buttons that each run their own action", () => {
    const back = vi.fn()
    const save = vi.fn()
    render(
      <DockActions
        secondary={{ label: "Back", onClick: back, icon: Icon }}
        primary={{ label: "Save", onClick: save }}
      />,
    )
    fireEvent.click(screen.getByRole("button", { name: "Back" }))
    fireEvent.click(screen.getByRole("button", { name: "Save" }))
    expect(back).toHaveBeenCalledTimes(1)
    expect(save).toHaveBeenCalledTimes(1)
  })

  it("a destructive primary is a danger outline, never a solid fill", () => {
    render(
      <DockActions
        secondary={{ label: "Cancel", onClick: () => {} }}
        primary={{ label: "Delete 38 GB", onClick: () => {} }}
        tone="danger"
      />,
    )
    const del = screen.getByRole("button", { name: "Delete 38 GB" })
    expect(del.className).toContain("ring-danger")
    expect(del.className).not.toMatch(/\bbg-danger\b/)
  })
})

describe("DockNav", () => {
  it("is a named navigation that marks the current tab and reports a choice", () => {
    const onSelect = vi.fn()
    render(<DockNav items={items} active="home" onSelect={onSelect} label="Robot" />)
    const nav = screen.getByRole("navigation", { name: "Robot" })
    const tabs = within(nav).getAllByRole("button")
    expect(tabs.map((t) => t.getAttribute("aria-current"))).toEqual(["page", null, null])
    fireEvent.click(screen.getByRole("button", { name: /Events/ }))
    expect(onSelect).toHaveBeenCalledWith("events")
  })

  it("caps a large count, and shows none for zero", () => {
    render(<DockNav items={items} active="home" onSelect={() => {}} />)
    expect(screen.getByRole("navigation", { name: "Primary" })).toBeTruthy()
    expect(screen.getByRole("button", { name: /Events/ }).textContent).toBe("Events99+")
    expect(screen.getByRole("button", { name: /Map/ }).textContent).toBe("Map")
  })
})
