// What a product relies on from NavigationMenu: a named navigation whose triggers open panels of links and cards, the
// current page marked, Escape closing, and panels under their own trigger when there is no shared viewport.
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import {
  NavigationMenu,
  NavigationMenuCard,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/registry/syncrobotic/ui/navigation-menu"

afterEach(cleanup)

function Site(props: Partial<React.ComponentProps<typeof NavigationMenu>>) {
  return (
    <NavigationMenu aria-label="Site" {...props}>
      <NavigationMenuList>
        <NavigationMenuItem value="products">
          <NavigationMenuTrigger>Products</NavigationMenuTrigger>
          <NavigationMenuContent>
            <NavigationMenuCard href="/dog" icon={<svg />} title="Patrol dog" description="Walks the site at night" />
            <NavigationMenuCard href="/arm" title="Arm" />
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem value="docs">
          <NavigationMenuTrigger>Docs</NavigationMenuTrigger>
          <NavigationMenuContent>
            <NavigationMenuLink href="/docs/start">Getting started</NavigationMenuLink>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink href="/pricing" active className={navigationMenuTriggerStyle()}>
            Pricing
          </NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  )
}

const trigger = (name: string) => screen.getByRole("button", { name })

describe("NavigationMenu", () => {
  it("is a named navigation; closed, its panels are not shown", () => {
    render(<Site />)
    expect(screen.getByRole("navigation", { name: "Site" })).toBeTruthy()
    expect(trigger("Products").getAttribute("aria-expanded")).toBe("false")
    expect(screen.queryByRole("link", { name: /Patrol dog/ })).toBeNull()
  })

  it("marks the current page on a top-level link", () => {
    render(<Site />)
    expect(screen.getByRole("link", { name: "Pricing" }).getAttribute("aria-current")).toBe("page")
  })

  it("a click opens a trigger's panel of cards, and reports the open menu", () => {
    const onValueChange = vi.fn()
    render(<Site onValueChange={onValueChange} />)
    fireEvent.click(trigger("Products"))
    expect(trigger("Products").getAttribute("aria-expanded")).toBe("true")
    expect(onValueChange).toHaveBeenCalledWith("products")
    const card = screen.getByRole("link", { name: /Patrol dog/ })
    expect(card.getAttribute("href")).toBe("/dog")
    expect(card.textContent).toContain("Walks the site at night")
    expect(screen.getByRole("link", { name: "Arm" }).textContent).toBe("Arm")
  })

  it("Escape closes the open panel", () => {
    render(<Site defaultValue="docs" />)
    expect(screen.getByRole("link", { name: "Getting started" })).toBeTruthy()
    fireEvent.keyDown(trigger("Docs"), { key: "Escape" })
    expect(trigger("Docs").getAttribute("aria-expanded")).toBe("false")
  })

  it("draws one shared panel by default, or each panel under its own item without it", () => {
    const { container, unmount } = render(<Site defaultValue="products" />)
    expect(container.querySelector("[data-slot=navigation-menu-viewport]")).toBeTruthy()
    unmount()
    const { container: own } = render(<Site defaultValue="products" viewport={false} />)
    expect(own.querySelector("[data-slot=navigation-menu-viewport]")).toBeNull()
    const item = own.querySelector("[data-slot=navigation-menu-item]")!
    expect(item.querySelector("[data-slot=navigation-menu-content]")).toBeTruthy()
  })
})
