import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { Button } from "@/registry/syncrobotic/ui/button"
import { PageHeader } from "@/registry/syncrobotic/ui/page-header"
import { SectionHeader } from "@/registry/syncrobotic/ui/section-header"
import { Switch } from "@/registry/syncrobotic/ui/switch"
import { ThemeToggle } from "@/registry/syncrobotic/ui/theme-toggle"

afterEach(cleanup)

describe("design rules held by parts", () => {
  it("ThemeToggle offers Light, Match system and Dark", () => {
    render(<ThemeToggle value="system" onValueChange={() => {}} />)
    for (const name of ["Light", "Match system", "Dark"]) expect(screen.getByLabelText(name)).toBeTruthy()
  })

  it("a switch that is on is primary, never green", () => {
    render(<Switch checked aria-label="Night mode" onCheckedChange={() => {}} />)
    const s = screen.getByRole("switch")
    expect(s.getAttribute("data-state")).toBe("checked")
    expect(s.className).toContain("data-[state=checked]:bg-primary")
    expect(s.className).not.toMatch(/success|green/)
  })

  it("a button's words are 500, a page's and a section's heading 700", () => {
    render(
      <>
        <Button>Save</Button>
        <PageHeader title="Fleet" />
        <SectionHeader title="Robots" />
      </>,
    )
    expect(screen.getByRole("button", { name: "Save" }).className).toContain("font-medium")
    expect(screen.getByRole("heading", { name: "Fleet" }).className).toContain("font-bold")
    expect(screen.getByRole("heading", { name: "Robots" }).className).toContain("font-bold")
  })
})
