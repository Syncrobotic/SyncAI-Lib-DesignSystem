import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { Inbox } from "lucide-react"
import { DataState } from "@/registry/syncrobotic/ui/data-state"
import { EmptyState } from "@/registry/syncrobotic/ui/empty-state"
import { PageHeader } from "@/registry/syncrobotic/ui/page-header"

afterEach(cleanup)

// The markup a size draws, without the text, so two names for one size compare equal.
const drawn = (el: Element) => el.outerHTML.replace(/>[^<]*</g, "><")

describe("size takes the scale's names, and the old place names still draw the same", () => {
  it("PageHeader: lg is the default and was page, sm was shell", () => {
    const title = (size?: "sm" | "lg" | "page" | "shell") => {
      render(<PageHeader size={size} title="Datasets" />)
      const h = screen.getByRole("heading", { name: "Datasets" }).className
      cleanup()
      return h
    }
    expect(title()).toBe(title("lg"))
    expect(title("page")).toBe(title("lg"))
    expect(title("shell")).toBe(title("sm"))
    expect(title("sm")).not.toBe(title("lg"))
  })

  it("EmptyState: md is the default and was panel, sm was inline; data-size says the name passed, the old default name when none", () => {
    const empty = (size?: "sm" | "md" | "panel" | "inline") => {
      const { container } = render(<EmptyState size={size} icon={Inbox} title="No robots" />)
      const html = drawn(container.firstElementChild!)
      cleanup()
      return html
    }
    const look = (html: string) => html.replace(/ data-size="[^"]*"/, "")
    expect(look(empty())).toBe(look(empty("md")))
    expect(look(empty("panel"))).toBe(look(empty("md")))
    expect(look(empty("inline"))).toBe(look(empty("sm")))
    expect(look(empty("sm"))).not.toBe(look(empty("md")))
    expect(empty()).toContain('data-size="panel"')
    expect(empty("sm")).toContain('data-size="sm"')
    expect(empty("inline")).toContain('data-size="inline"')
  })

  it("DataState: md is the default and was panel, sm was inline", () => {
    const state = (size?: "sm" | "md" | "panel" | "inline") => {
      const { container } = render(
        <DataState size={size} state="error" error={{ code: "UNAVAILABLE" }} onRetry={() => {}} />,
      )
      const html = drawn(container)
      cleanup()
      return html
    }
    expect(state()).toBe(state("md"))
    expect(state("panel")).toBe(state("md"))
    expect(state("inline")).toBe(state("sm"))
    expect(state("sm")).not.toBe(state("md"))
  })
})

describe("data-size and data-variant are on the root by default", () => {
  it("writes the scale name, whichever name was passed", () => {
    const attr = (el: React.ReactElement, slot: string, name: string) => {
      const { container } = render(el)
      const v = container.querySelector(`[data-slot="${slot}"]`)?.getAttribute(name)
      cleanup()
      return v
    }
    expect(attr(<PageHeader title="Datasets" />, "page-header", "data-size")).toBe("lg")
    expect(attr(<PageHeader size="shell" title="Datasets" />, "page-header", "data-size")).toBe("sm")
    expect(attr(<DataState state="loading" />, "data-state", "data-size")).toBe("md")
    expect(attr(<DataState size="inline" state="loading" />, "data-state", "data-size")).toBe("sm")
    expect(attr(<EmptyState icon={Inbox} title="No runs" />, "empty-state", "data-variant")).toBe("default")
  })
})
