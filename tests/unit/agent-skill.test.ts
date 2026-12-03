// The agent skill is markdown an agent reads after install: its frontmatter must parse, every file it points to must
// ship with it, and every block it names must be in the registry.
import { existsSync, readFileSync } from "node:fs"
import { dirname, join, relative } from "node:path"
import { describe, expect, it } from "vitest"

type File = { path: string; target?: string }
type Item = { name: string; files?: File[] }
const registry = JSON.parse(readFileSync("registry.json", "utf8")) as { items: Item[] }
const skill = registry.items.find((i) => i.name === "agent-skill")!
const root = "registry/syncrobotic/skill"
const text = readFileSync(join(root, "SKILL.md"), "utf8")

describe("agent-skill", () => {
  it("has frontmatter with a name that matches its install folder, and a description within the agent's limit", () => {
    const front = /^---\n([\s\S]*?)\n---\n/.exec(text)?.[1] ?? ""
    const fields = Object.fromEntries(
      front.split("\n").map((l) => [l.slice(0, l.indexOf(":")), l.slice(l.indexOf(":") + 1).trim()]),
    )
    expect(fields.name).toMatch(/^[a-z0-9-]+$/)
    expect(skill.files![0]!.target).toBe(`.claude/skills/${fields.name}/SKILL.md`)
    expect(fields.description.length).toBeGreaterThan(0)
    expect(fields.description.length).toBeLessThanOrEqual(1024)
  })

  it("ships every file at the same place under its install folder", () => {
    for (const f of skill.files!) {
      expect(existsSync(f.path), f.path).toBe(true)
      expect(f.target, f.path).toBe(join(dirname(skill.files![0]!.target!), relative(root, f.path)))
    }
  })

  it("every reference it names ships with it", () => {
    const shipped = new Set(skill.files!.map((f) => relative(root, f.path)))
    const named = [...text.matchAll(/`(references\/[^`]+\.md)`/g)].map((m) => m[1]!)
    expect(named.length).toBeGreaterThan(0)
    for (const r of named) expect(shipped.has(r), r).toBe(true)
  })

  it("every block it tells the agent to start from is in the registry", () => {
    const names = new Set(registry.items.map((i) => i.name))
    const step = text.split("\n").find((l) => l.includes("**Start from a block.**"))!
    const blocks = [...step.matchAll(/`([a-z][a-z0-9-]+)`/g)].map((m) => m[1]!)
    expect(blocks.length).toBeGreaterThan(5)
    for (const b of blocks) expect(names.has(b), b).toBe(true)
  })
})
