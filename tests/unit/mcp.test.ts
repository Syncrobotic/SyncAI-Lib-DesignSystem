// @vitest-environment node
import { describe, expect, it } from "vitest"
import { POST } from "../../app/mcp/route"

const call = async (body: unknown) => {
  const res = await POST(
    new Request("http://x/mcp", {
      method: "POST",
      body: JSON.stringify(body),
      headers: { "content-type": "application/json" },
    }),
  )
  return { status: res.status, json: res.status === 202 ? null : await res.json() }
}

describe("MCP server", () => {
  it("initializes and lists the tools", async () => {
    const init = await call({
      jsonrpc: "2.0",
      id: 1,
      method: "initialize",
      params: { protocolVersion: "2025-06-18", capabilities: {} },
    })
    expect(init.json.result.serverInfo.name).toBe("syncrobotic-ui")
    expect((await call({ jsonrpc: "2.0", method: "notifications/initialized" })).status).toBe(202)
    const list = await call({ jsonrpc: "2.0", id: 2, method: "tools/list" })
    expect(list.json.result.tools.map((t: { name: string }) => t.name)).toEqual([
      "search",
      "get_item",
      "get_install_command",
      "get_design_language",
      "get_checklist",
    ])
  })

  it("finds an item for a need and returns its twin", async () => {
    const text = async (name: string, args: unknown) =>
      (await call({ jsonrpc: "2.0", id: 3, method: "tools/call", params: { name, arguments: args } })).json.result
        .content[0].text as string
    expect(await text("search", { query: "battery level" })).toMatch(/^- meter /)
    expect(await text("get_item", { name: "meter" })).toMatch(/^# Meter/)
    expect(await text("get_install_command", { names: ["meter"] })).toContain("npx shadcn add @syncrobotic/meter")
    expect(await text("get_install_command", { names: ["nope"] })).toContain("Unknown: nope")
  })

  it("answers unknown methods and bad JSON with JSON-RPC errors", async () => {
    expect((await call({ jsonrpc: "2.0", id: 4, method: "nope" })).json.error.code).toBe(-32601)
    const bad = await POST(new Request("http://x/mcp", { method: "POST", body: "{" }))
    expect(bad.status).toBe(400)
  })

  it("caps the body, the batch and the search query", async () => {
    const big = await POST(
      new Request("http://x/mcp", {
        method: "POST",
        body: JSON.stringify({ jsonrpc: "2.0", id: 5, method: "ping", pad: "x".repeat(65 * 1024) }),
      }),
    )
    expect(big.status).toBe(413)
    expect((await big.json()).error.code).toBe(-32600)
    const ping = (id: number) => ({ jsonrpc: "2.0", id, method: "ping" })
    expect((await call(Array.from({ length: 20 }, (_, i) => ping(i)))).json).toHaveLength(20)
    const over = await call(Array.from({ length: 21 }, (_, i) => ping(i)))
    expect(over.status).toBe(400)
    expect(over.json.error.code).toBe(-32600)
    expect((await call([])).json.error.code).toBe(-32600)
    const long = await call({
      jsonrpc: "2.0",
      id: 6,
      method: "tools/call",
      params: { name: "search", arguments: { query: "a".repeat(201) } },
    })
    expect(long.json.error).toMatchObject({ code: -32602, message: expect.stringContaining("Invalid params") })
  })

  it("rejects tool arguments of the wrong type with -32602", async () => {
    const err = async (name: string, args: unknown) =>
      (await call({ jsonrpc: "2.0", id: 7, method: "tools/call", params: { name, arguments: args } })).json.error
    for (const [name, args] of [
      ["search", {}],
      ["search", { query: 42 }],
      ["get_item", { name: ["meter"] }],
      ["get_install_command", { names: "meter" }],
      ["get_install_command", { names: [1] }],
      ["get_item", "meter"],
    ] as const)
      expect(await err(name, args)).toMatchObject({ code: -32602, message: expect.stringMatching(/^Invalid params/) })
    expect((await call([null, { jsonrpc: "2.0", id: 8, method: "ping" }])).json[0].error.code).toBe(-32600)
  })
})
