import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { renderToString } from "react-dom/server"
import { afterEach, describe, expect, it, vi } from "vitest"
import RouteError from "../../app/error"
import GlobalError from "../../app/global-error"

// next/font runs only under Next's compiler.
vi.mock("geist/font/sans", () => ({ GeistSans: { variable: "font-geist" } }))

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const failure = () => Object.assign(new Error("boom"), { digest: "abc123" })

describe("error boundaries", () => {
  it("app/error.tsx shows the reference and retries", () => {
    vi.spyOn(console, "error").mockImplementation(() => {})
    const retry = vi.fn()
    render(<RouteError error={failure()} retry={retry} />)
    expect(screen.getByRole("heading", { level: 1, name: "Something went wrong" })).toBeTruthy()
    expect(screen.getByText("abc123")).toBeTruthy()
    fireEvent.click(screen.getByRole("button", { name: "Try again" }))
    expect(retry).toHaveBeenCalledOnce()
  })

  it("app/global-error.tsx renders its own html and body", () => {
    const html = renderToString(<GlobalError error={new Error("boom")} retry={() => {}} />)
    expect(html).toMatch(/^<html lang="en" class="font-geist">/)
    expect(html).toContain("<body")
    expect(html).toContain("Something went wrong")
    expect(html).toContain('href="/"')
  })
})
