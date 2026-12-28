import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { contrast } from "@/site/theme-tokens"

// WCAG 1.4.11: what identifies a control reaches 3:1. On a card a field's fill is the card's own colour, so its edge
// (--input: fields, checkboxes, radios, a switch that is off) is all that shows where it is. Every theme, every surface
// a control sits on. Dividers and card edges (--border) only group things and stay quiet, so they are not held to it.
const surfaces = ["card", "background", "muted"] as const

describe("field edges", () => {
  for (const mode of ["light", "dark", "light-hc", "dark-hc"] as const) {
    it(`${mode}: --input is 3:1 on the card, the page and a muted tile`, () => {
      for (const bg of surfaces) expect(contrast("input", bg, mode), `input on ${bg}`).toBeGreaterThanOrEqual(3)
    })
  }
})

// The declarations of the first rule whose selector is exactly `selector`, as { "--h-md": "3rem" }.
const block = (css: string, selector: string) => {
  const at = css.indexOf(`${selector} {`)
  expect(at, selector).toBeGreaterThan(-1)
  const body = css.slice(css.indexOf("{", at) + 1, css.indexOf("}", at))
  return Object.fromEntries([...body.matchAll(/([\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]))
}

// Design language, Spacing: glove is 48 px controls and 64 px rows and stop; compact is 36 px controls and 40 px rows,
// mouse only; the stop never shrinks.
describe("density", () => {
  const css = readFileSync("registry/syncrobotic/styles/syncrobotic-theme.css", "utf8")
  it("glove: 48 px controls, 64 px rows and stop", () => {
    expect(block(css, '[data-density="glove"]')).toMatchObject({
      "--h-sm": "3rem",
      "--h-md": "3rem",
      "--h-row": "4rem",
      "--h-stop": "4rem",
    })
  })
  it("compact: 36 px controls and 40 px rows, only with a fine pointer, and the stop keeps its size", () => {
    const compact = block(css, '  [data-density="compact"]')
    expect(compact).toMatchObject({ "--h-md": "2.25rem", "--h-row": "2.5rem" })
    expect(compact).not.toHaveProperty("--h-stop")
    const media = css.slice(0, css.indexOf('[data-density="compact"]')).lastIndexOf("@media (pointer: fine)")
    expect(media, "compact sits inside a fine-pointer media query").toBeGreaterThan(
      css.indexOf('[data-density="glove"]'),
    )
  })
})

// Design language, Motion: a view transition blocks clicks while it runs, so the root is never snapshotted.
describe("page transitions", () => {
  const css = readFileSync("app/globals.css", "utf8")
  it("never snapshot the root, and let the pointer through", () => {
    expect(css).toMatch(/:root\s*\{\s*view-transition-name:\s*none;\s*\}/)
    expect(block(css, "::view-transition")).toMatchObject({ "pointer-events": "none" })
  })
})

describe("high contrast", () => {
  const css = readFileSync("registry/syncrobotic/styles/syncrobotic-theme.css", "utf8")
  // A scrim dims what is behind a modal: being see-through is its job.
  const SEE_THROUGH = ["--scrim"]
  for (const selector of ['[data-contrast="more"]', '[data-contrast="more"] .dark']) {
    it(`${selector}: nothing translucent`, () => {
      for (const [name, value] of Object.entries(block(css, selector))) {
        if (SEE_THROUGH.includes(name) || !name.startsWith("--")) continue
        const alpha = value.match(/\/\s*([\d.]+)(%?)\s*\)/)
        const a = alpha ? Number(alpha[1]) / (alpha[2] ? 100 : 1) : 1
        expect(a, `${name}: ${value}`).toBe(1)
        expect(value, name).not.toMatch(/transparent|#[\da-f]{8}\b/i)
      }
    })
  }
})
