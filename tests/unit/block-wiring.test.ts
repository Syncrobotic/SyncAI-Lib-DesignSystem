import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import registry from "../../registry.json"
import { demoParent } from "@/site/block-demos"
import { blockFlags, placement } from "@/site/block-types"

const blocks = registry.items.filter((i) => i.type === "registry:block")
const wiringOf = (i: (typeof blocks)[number]) => (i.meta as { wiring?: string } | undefined)?.wiring
const exportsContent = (i: (typeof blocks)[number]) =>
  i.files.some((f) => /export (?:function|const) \w+Content\b/.test(readFileSync(f.path, "utf8")))
// CONTRIBUTING.md, "Controlled blocks": a shell, a page with nothing to load, or one surface with no frame to split off
// (an editor) is controlled when every element comes from props; its exported component is the content, so it has no
// separate `…Content`.
const contentIsTheExport = new Set(["app-shell", "states", "rich-text"])

describe("block wiring", () => {
  it("every block declares example, demo or controlled", () => {
    expect(
      blocks.filter((i) => !["example", "demo", "controlled"].includes(wiringOf(i) ?? "")).map((i) => i.name),
    ).toEqual([])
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

// CONTRIBUTING.md, "Demos": only a shell or a <block>-demo brings app-shell; a demo depends on the block it shows.
const isShell = (name: string) => name === "app-shell" || name.startsWith("app-shell-") || name.endsWith("-shell")
const deps = (i: (typeof registry.items)[number]) =>
  "registryDependencies" in i ? (i.registryDependencies as string[]) : []

describe("block demos", () => {
  const demos = registry.items.filter((i) => demoParent(i.name))

  it("every -demo item depends on its block, and is an example", () => {
    expect(demos.length).toBeGreaterThan(0)
    for (const d of demos) {
      expect(deps(d), d.name).toContain(`@syncrobotic/${demoParent(d.name)}`)
      expect((d.meta as { wiring?: string }).wiring, d.name).toBe("example")
    }
  })

  it("no item but a shell or a demo depends on app-shell or imports it", () => {
    const others = registry.items.filter((i) => !isShell(i.name) && !demoParent(i.name))
    expect(others.filter((i) => deps(i).includes("@syncrobotic/app-shell")).map((i) => i.name)).toEqual([])
    expect(
      others
        .filter((i) => i.files.some((f) => /blocks\/app-shell["']/.test(readFileSync(f.path, "utf8"))))
        .map((i) => i.name),
    ).toEqual([])
  })

  it("a block with a demo keeps a …Content export, and its demo renders it", () => {
    for (const d of demos) {
      const block = registry.items.find((i) => i.name === demoParent(d.name))!
      const content = readFileSync(block.files[0].path, "utf8").match(/^export function (\w+Content)\b/m)?.[1]
      expect(content, block.name).toBeDefined()
      expect(readFileSync(d.files[0].path, "utf8"), d.name).toContain(`<${content}`)
    }
  })

  it("has no page, preview or card of its own", () => {
    for (const d of demos) expect(placement[d.name], d.name).toBeUndefined()
  })
})
