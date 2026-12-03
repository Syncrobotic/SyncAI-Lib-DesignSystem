// What a loading screen relies on from Bone and LoadingLine: bones are hidden from screen readers, and the one line
// saying what is loading is announced.
import { act, cleanup, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { Bone, LoadingLine } from "@/registry/syncrobotic/shell/skeleton"

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

describe("Bone", () => {
  it("is hidden from screen readers and takes the shape it is given", () => {
    const { container } = render(<Bone className="h-4 w-24 rounded-md" />)
    const bone = container.firstElementChild!
    expect(bone.getAttribute("aria-hidden")).toBe("true")
    expect(bone.className).toContain("animate-breath")
    expect(bone.className).toContain("rounded-md")
    expect(bone.className).not.toContain("rounded-xs")
  })
})

describe("LoadingLine", () => {
  it("is a status that says what we are waiting for, with its spinner after the spinner's delay", () => {
    vi.useFakeTimers()
    render(<LoadingLine>Loading the fleet</LoadingLine>)
    const line = screen.getByText("Loading the fleet")
    expect(line.getAttribute("role")).toBe("status")
    expect(line.querySelector("svg")).toBeNull()
    act(() => vi.advanceTimersByTime(300))
    expect(line.querySelector("svg")).toBeTruthy()
  })
})
