// What a canvas view relies on from onThemeChange: a call when the theme's attributes or the system's preferences
// change, none for other attributes, and none once it has stopped listening.
import { afterEach, describe, expect, it, vi } from "vitest"
import { onThemeChange } from "@/registry/syncrobotic/lib/theme-change"

// MutationObserver delivers its records in a microtask.
const tick = () => Promise.resolve()

afterEach(() => {
  vi.restoreAllMocks()
  document.documentElement.removeAttribute("class")
  document.documentElement.removeAttribute("data-theme")
})

describe("onThemeChange", () => {
  it("calls on a theme attribute of the root, not on others, and stops when asked", async () => {
    const listener = vi.fn()
    const stop = onThemeChange(listener)
    document.documentElement.classList.add("dark")
    await tick()
    expect(listener).toHaveBeenCalledTimes(1)
    document.documentElement.setAttribute("lang", "en")
    await tick()
    expect(listener).toHaveBeenCalledTimes(1)
    stop()
    document.documentElement.setAttribute("data-theme", "light")
    await tick()
    expect(listener).toHaveBeenCalledTimes(1)
  })

  it("watches the elements it is given instead of the root", async () => {
    const section = document.createElement("section")
    document.body.append(section)
    const listener = vi.fn()
    const stop = onThemeChange(listener, [section])
    section.setAttribute("data-contrast", "more")
    document.documentElement.classList.add("dark")
    await tick()
    expect(listener).toHaveBeenCalledTimes(1)
    stop()
    section.remove()
  })

  it("follows the system's dark mode, contrast and forced colours, and lets them go on stop", () => {
    const queries = new Map<
      string,
      { addEventListener: ReturnType<typeof vi.fn>; removeEventListener: ReturnType<typeof vi.fn> }
    >()
    vi.spyOn(window, "matchMedia").mockImplementation((q: string) => {
      const mql = { addEventListener: vi.fn(), removeEventListener: vi.fn() }
      queries.set(q, mql)
      return mql as unknown as MediaQueryList
    })
    const listener = vi.fn()
    const stop = onThemeChange(listener)
    expect([...queries.keys()]).toEqual([
      "(prefers-color-scheme: dark)",
      "(prefers-contrast: more)",
      "(forced-colors: active)",
    ])
    for (const mql of queries.values()) expect(mql.addEventListener).toHaveBeenCalledWith("change", listener)
    stop()
    for (const mql of queries.values()) expect(mql.removeEventListener).toHaveBeenCalledWith("change", listener)
  })
})
