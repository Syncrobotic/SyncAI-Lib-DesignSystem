import { describe, expect, it } from "vitest"
import { inlineJson } from "@/site/inline-json"

describe("inlineJson", () => {
  it("escapes what could end an inline script, and parses back the same", () => {
    const value = { a: "</script><script>alert(1)</script>", b: "\u2028\u2029" }
    const out = inlineJson(value)
    expect(out).not.toMatch(/[<\u2028\u2029]/)
    expect(JSON.parse(out)).toEqual(value)
  })
})
