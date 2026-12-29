import { cleanup, render } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { Progress } from "@/registry/syncrobotic/ui/progress"

afterEach(cleanup)

const offset = () => (document.querySelector("[data-slot=progress] > div") as HTMLElement).style.transform

describe("Progress", () => {
  it("fills the share of max, as screen readers hear it", () => {
    render(<Progress value={10} max={40} aria-label="Upload" />)
    expect(document.querySelector("[role=progressbar]")?.getAttribute("aria-valuemax")).toBe("40")
    expect(offset()).toBe("translateX(-75%)")
  })

  it("reads a value as a percentage when max is left out, and never overfills", () => {
    const { rerender } = render(<Progress value={30} aria-label="Upload" />)
    expect(offset()).toBe("translateX(-70%)")
    rerender(<Progress value={120} aria-label="Upload" />)
    expect(offset()).toBe("translateX(-0%)")
  })
})
