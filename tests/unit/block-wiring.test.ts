import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import registry from "../../registry.json"
import { blockFlags, placement } from "@/site/block-types"

const blocks = registry.items.filter((i) => i.type === "registry:block")
const wiringOf = (i: (typeof blocks)[number]) => (i.meta as { wiring?: string } | undefined)?.wiring
const exportsContent = (i: (typeof blocks)[number]) =>
  i.files.some((f) => /export (?:function|const) \w+Content\b/.test(readFileSync(f.path, "utf8")))
// CONTRIBUTING.md, "Controlled blocks": a shell, or a page with nothing to load, is controlled when every element comes
// from props; its exported component is the content, so it has no separate `…Content`.
const contentIsTheExport = new Set(["app-shell", "states"])

describe("block wiring", () => {
  it("every block declares example, demo or controlled", () => {
    expect(blocks.filter((i) => !["example", "demo", "controlled"].includes(wiringOf(i) ?? "")).map((i) => i.name)).toEqual([])
    // The site reads the same three values back, none collapsed into another.
    for (const i of blocks) expect(blockFlags(i.meta).wiring).toBe(wiringOf(i))
  })

  it("uses all three values", () => {
    expect(new Set(blocks.map(wiringOf))).toEqual(new Set(["example", "demo", "controlled"]))
  })

  it("no controlled block lacks a …Content export, but a shell or a status page", () => {
    const missing = blocks.filter((i) => wiringOf(i) === "controlled" && !exportsContent(i))
    expect(missing.filter((i) => !contentIsTheExport.has(placement[i.name]?.type ?? "")).map((i) => i.name)).toEqual([])
  })
})
