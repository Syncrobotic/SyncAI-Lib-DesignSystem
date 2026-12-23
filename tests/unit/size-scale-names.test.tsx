import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { Inbox } from "lucide-react"
import { DataState } from "@/registry/syncrobotic/ui/data-state"
import { EmptyState } from "@/registry/syncrobotic/ui/empty-state"
import { PageHeader } from "@/registry/syncrobotic/ui/page-header"

afterEach(cleanup)

// The markup a size draws, without the text, so two renders compare equal.
const drawn = (el: Element) => el.outerHTML.replace(/>[^<]*</g, "><")

describe("size takes the scale's names", () => {
  it("PageHeader: lg is the default, sm is smaller", () => {
    const title = (size?: "sm" | "lg") => {
      render(<PageHeader size={size} title="Datasets" />)
      const h = screen.getByRole("heading", { name: "Datasets" }).className
      cleanup()
      return h
    }
    expect(title()).toBe(title("lg"))
    expect(title("sm")).not.toBe(title("lg"))
  })

  it("EmptyState: md is the default, sm is smaller, an overlay is sm unless set", () => {
    const empty = (size?: "sm" | "md", variant?: "overlay") => {
      const { container } = render(<EmptyState size={size} variant={variant} icon={Inbox} title="No robots" />)
      const html = drawn(container.firstElementChild!)
      cleanup()
      return html
    }
    expect(empty()).toBe(empty("md"))
    expect(empty("sm")).not.toBe(empty("md"))
    expect(empty()).toContain('data-size="md"')
    expect(empty("sm")).toContain('data-size="sm"')
    expect(empty(undefined, "overlay")).toContain('data-size="sm"')
  })

  it("DataState: md is the default, sm is smaller", () => {
    const state = (size?: "sm" | "md") => {
      const { container } = render(
        <DataState size={size} state="error" error={{ code: "UNAVAILABLE" }} onRetry={() => {}} />,
      )
      const html = drawn(container)
      cleanup()
      return html
    }
    expect(state()).toBe(state("md"))
    expect(state("sm")).not.toBe(state("md"))
  })
})

describe("data-size and data-variant are on the root by default", () => {
  it("writes the scale name", () => {
    const attr = (el: React.ReactElement, slot: string, name: string) => {
      const { container } = render(el)
      const v = container.querySelector(`[data-slot="${slot}"]`)?.getAttribute(name)
      cleanup()
      return v
    }
    expect(attr(<PageHeader title="Datasets" />, "page-header", "data-size")).toBe("lg")
    expect(attr(<PageHeader size="sm" title="Datasets" />, "page-header", "data-size")).toBe("sm")
    expect(attr(<DataState state="loading" />, "data-state", "data-size")).toBe("md")
    expect(attr(<DataState size="sm" state="loading" />, "data-state", "data-size")).toBe("sm")
    expect(attr(<EmptyState icon={Inbox} title="No runs" />, "empty-state", "data-variant")).toBe("default")
  })
})
