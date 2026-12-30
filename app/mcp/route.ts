import pkg from "../../package.json"
import registry from "../../registry.json"
import { blockMarkdown, componentMarkdown, designLanguage, robotIconsMarkdown } from "@/site/ai"
import { demoParent } from "@/site/block-demos"
import { blockFlags, getBlockType, placement, wiringText } from "@/site/block-types"
import { getItem, items, readSource } from "@/site/catalog"
import { site } from "@/site/config"
import { overviews } from "@/site/overview"

// A read-only MCP server (Streamable HTTP, stateless, JSON responses) so coding agents can look the kit up while they
// work. It answers from the same data as the pages and their markdown twins; it reads nothing private and writes nothing.
// Connect: claude mcp add --transport http syncrobotic <site>/mcp

const PROTOCOL = "2025-06-18"
// Caps that keep one request cheap; the per-IP rate limit is a Vercel Firewall rule (/docs/ai#mcp-limits).
const MAX_BODY = 64 * 1024
const MAX_BATCH = 20
const MAX_QUERY = 200
// A -demo item is not listed on its own: get_item on it answers with its block (site/block-demos.ts).
const blocks = registry.items.filter((i) => i.type === "registry:block" && !demoParent(i.name))
// Installable names that are neither a component page nor a block.
const extras = ["syncrobotic-theme", "agent-skill", "robot-icons"]
/** A block, or a pattern: a ready-made use of one component, as blockMarkdown calls it. */
const blockKind = (name: string) => (getBlockType(placement[name]?.type ?? "")?.home ? "pattern" : "block")
/** "block · Fleet operations · beta, demo data": kind, group, status and wiring, so an agent can tell an example or a sample from a controlled block. */
const blockLabel = (b: (typeof blocks)[number]) => {
  const t = getBlockType(placement[b.name]?.type ?? "")
  const f = blockFlags(b.meta)
  return [blockKind(b.name), t && !t.home ? t.group : null, `${f.status}, ${wiringText[f.wiring].short}`]
    .filter(Boolean)
    .join(" · ")
}
const install = (names: string[]) => `npx shadcn add ${names.map((n) => `@syncrobotic/${n}`).join(" ")}`

type Tool = {
  name: string
  description: string
  inputSchema: Record<string, unknown>
  run: (args: Record<string, unknown>) => string
}

const tools: Tool[] = [
  {
    name: "search",
    description:
      "Find SYNCROBOTIC components and blocks for a need (e.g. 'battery level', 'confirm delete', 'robot list'). Returns name, kind, one-line description and when to use it.",
    inputSchema: {
      type: "object",
      properties: { query: { type: "string", maxLength: MAX_QUERY } },
      required: ["query"],
    },
    run: ({ query }) => {
      const words = String(query ?? "")
        .toLowerCase()
        .split(/\s+/)
        .filter(Boolean)
      const rows = [
        ...items.map((i) => ({
          name: i.name,
          kind: `component · ${i.group}`,
          text: i.description ?? "",
          use: overviews[i.name]?.use.join(" ") ?? "",
        })),
        ...blocks.map((b) => ({ name: b.name, kind: blockLabel(b), text: b.description ?? "", use: "" })),
        {
          name: "robot-icons",
          kind: "icons",
          text: registry.items.find((i) => i.name === "robot-icons")?.description ?? "",
          use: "",
        },
      ]
      // Rank by how many of the query's words an item matches; at a tie, components before blocks and patterns (built
      // from components, so the component is the answer to a need and the block an example of it); then by weight (a word
      // in the name counts more). "battery level" finds Meter before the chart blocks that show a battery.
      const score = (r: (typeof rows)[number]) => {
        const hay = `${r.name} ${r.text} ${r.use}`.toLowerCase()
        const matched = words.filter((w) => hay.includes(w)).length
        const weight = words.reduce((s, w) => s + (r.name.includes(w) ? 3 : 0) + (hay.includes(w) ? 1 : 0), 0)
        return { matched, weight }
      }
      const hits = rows
        .map((r) => ({ r, s: score(r) }))
        .filter((x) => x.s.matched > 0)
        .sort(
          (a, b) =>
            b.s.matched - a.s.matched ||
            Number(!a.r.kind.startsWith("component")) - Number(!b.r.kind.startsWith("component")) ||
            b.s.weight - a.s.weight,
        )
        .slice(0, 10)
      if (!hits.length) return `Nothing matches "${query}". Read ${site.url}/llms.txt for the full index.`
      return hits.map(({ r }) => `- ${r.name} (${r.kind}): ${r.text}${r.use ? `\n  Use for: ${r.use}` : ""}`).join("\n")
    },
  },
  {
    name: "get_item",
    description:
      "Everything about one component, block, pattern or robot-icons: what it is, when to use it and what to use instead, rules, keyboard, agent notes, install command, version, and for a block its status and wiring (example, demo data or controlled). Call this before using an item.",
    inputSchema: {
      type: "object",
      properties: { name: { type: "string", description: "e.g. meter, app-shell" } },
      required: ["name"],
    },
    run: ({ name }) => {
      const n = String(name ?? "")
      return (
        componentMarkdown(n) ??
        blockMarkdown(n) ??
        robotIconsMarkdown(n) ??
        `No item "${n}". Use search, or read ${site.url}/llms.txt.`
      )
    },
  },
  {
    name: "get_install_command",
    description: "The shadcn CLI command that installs these items (and their dependencies) into the project.",
    inputSchema: {
      type: "object",
      properties: { names: { type: "array", items: { type: "string" } } },
      required: ["names"],
    },
    run: ({ names }) => {
      const list = (Array.isArray(names) ? names : []).map(String)
      const unknown = list.filter(
        (n) => !getItem(n) && !blocks.some((b) => b.name === n) && !demoParent(n) && !extras.includes(n),
      )
      if (unknown.length) return `Unknown: ${unknown.join(", ")}. Use search to find the right names.`
      return `${install(list)}\n\nFirst time in a project: ${install(["syncrobotic-theme"])}`
    },
  },
  {
    name: "get_design_language",
    description:
      "The design language every screen must follow: colour, spacing, type, radius, motion, touch and accessibility rules.",
    inputSchema: { type: "object", properties: {} },
    run: () => designLanguage(),
  },
  {
    name: "get_checklist",
    description:
      "The checks to run on every UI change before reporting it done. Each line names where its rules live: get_design_language, or the item's own rules in get_item.",
    inputSchema: { type: "object", properties: {} },
    run: () => readSource("registry/syncrobotic/skill/references/checklist.md").trim(),
  },
]

type Rpc = { jsonrpc: "2.0"; id?: string | number | null; method: string; params?: Record<string, unknown> }
type Prop = { type: string; maxLength?: number; items?: { type: string } }

const result = (id: Rpc["id"], value: unknown) => ({ jsonrpc: "2.0", id, result: value })
const failure = (id: Rpc["id"], code: number, message: string) => ({
  jsonrpc: "2.0",
  id: id ?? null,
  error: { code, message },
})

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v)
const typeOk = (v: unknown, type: string) => (type === "array" ? Array.isArray(v) : typeof v === type)

/** The first way args break the tool's inputSchema (required, type, maxLength, item type), or null. */
function invalidArgs(tool: Tool, args: unknown): string | null {
  if (!isObject(args)) return "arguments must be an object"
  const props = (tool.inputSchema.properties ?? {}) as Record<string, Prop>
  for (const key of (tool.inputSchema.required ?? []) as string[]) if (!(key in args)) return `missing "${key}"`
  for (const [key, v] of Object.entries(args)) {
    const p = props[key]
    if (!p) continue
    if (!typeOk(v, p.type)) return `"${key}" must be ${p.type === "array" ? "an array" : `a ${p.type}`}`
    if (p.maxLength !== undefined && typeof v === "string" && v.length > p.maxLength)
      return `"${key}" is over ${p.maxLength} characters`
    if (p.items && Array.isArray(v) && !v.every((x) => typeOk(x, p.items!.type)))
      return `"${key}" must hold only ${p.items.type}s`
  }
  return null
}

function handle(msg: unknown) {
  if (!isObject(msg) || typeof msg.method !== "string") return failure(null, -32600, "Invalid Request")
  return dispatch(msg as Rpc)
}

function dispatch(msg: Rpc) {
  switch (msg.method) {
    case "initialize":
      return result(msg.id, {
        protocolVersion: PROTOCOL,
        capabilities: { tools: {} },
        serverInfo: { name: "syncrobotic-ui", version: pkg.version },
        instructions:
          "SYNCROBOTIC design system. Before building UI: search for the need, get_item for each item you use, follow its rules and agent notes, install with get_install_command, and run get_checklist on what you changed.",
      })
    case "ping":
      return result(msg.id, {})
    case "tools/list":
      return result(msg.id, {
        tools: tools.map(({ name, description, inputSchema }) => ({ name, description, inputSchema })),
      })
    case "tools/call": {
      const tool = tools.find((t) => t.name === msg.params?.name)
      if (!tool) return failure(msg.id, -32602, `Unknown tool: ${String(msg.params?.name)}`)
      const args = msg.params?.arguments ?? {}
      const bad = invalidArgs(tool, args)
      if (bad) return failure(msg.id, -32602, `Invalid params: ${bad}`)
      try {
        const text = tool.run(args as Record<string, unknown>)
        return result(msg.id, { content: [{ type: "text", text }] })
      } catch (e) {
        return result(msg.id, { content: [{ type: "text", text: `Error: ${(e as Error).message}` }], isError: true })
      }
    }
    default:
      return msg.id === undefined ? null : failure(msg.id, -32601, `Method not found: ${msg.method}`)
  }
}

/** The body as text, or null once it passes MAX_BODY bytes (read no further than that). */
async function readCapped(req: Request): Promise<string | null> {
  if (Number(req.headers.get("content-length") ?? 0) > MAX_BODY) return null
  if (!req.body) return ""
  const reader = req.body.getReader()
  const chunks: Uint8Array[] = []
  let size = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.byteLength
    if (size > MAX_BODY) {
      void reader.cancel()
      return null
    }
    chunks.push(value)
  }
  return new TextDecoder().decode(Buffer.concat(chunks))
}

export async function POST(req: Request) {
  const text = await readCapped(req)
  if (text === null)
    return Response.json(failure(null, -32600, `Request body over ${MAX_BODY / 1024} KB`), { status: 413 })
  let body: unknown
  try {
    body = JSON.parse(text)
  } catch {
    return Response.json(failure(null, -32700, "Parse error"), { status: 400 })
  }
  if (Array.isArray(body) && (body.length === 0 || body.length > MAX_BATCH))
    return Response.json(failure(null, -32600, `Invalid Request: a batch holds 1 to ${MAX_BATCH} requests`), {
      status: 400,
    })
  const replies = (Array.isArray(body) ? body : [body]).map(handle).filter((r) => r !== null)
  // Notifications only (no id): accepted, nothing to say.
  if (!replies.length) return new Response(null, { status: 202 })
  return Response.json(Array.isArray(body) ? replies : replies[0], { headers: { "mcp-protocol-version": PROTOCOL } })
}

// Stateless server: no server-to-client stream and no sessions to end.
export function GET() {
  return new Response("This MCP server answers POST requests (Streamable HTTP, JSON responses).", {
    status: 405,
    headers: { allow: "POST" },
  })
}
export const DELETE = GET
