// @vitest-environment node
// What a product relies on from app-metadata: search stays off unless public, a page keeps the site's name and locale in
// its link preview, the icons and colours are the docs site's own, and a card with Chinese text gets a font for it.
import { readFileSync } from "node:fs"
import { afterEach, describe, expect, it, vi } from "vitest"
import {
  appManifest,
  brandColors,
  cjkFonts,
  MARK_DISC,
  MARK_STROKES,
  ogCard,
  pageMeta,
  siteMetadata,
} from "@/registry/syncrobotic/lib/app-metadata"
import * as paths from "@/site/brand-paths"
import { color } from "@/site/theme-tokens"

const app = { name: "Annotator", description: "Label robot camera frames.", url: "https://annotator.example.com" }
const geist = readFileSync("node_modules/geist/dist/fonts/geist-sans/Geist-Regular.ttf")

afterEach(() => vi.restoreAllMocks())

// Google Fonts answers with CSS naming a TrueType file, then the file (Geist stands in). next/og's own wasm, fetched
// from a data: URL, goes through.
const realFetch = globalThis.fetch
const fakeGoogleFonts = () =>
  vi.spyOn(globalThis, "fetch").mockImplementation(async (url, init) => {
    const u = String(url)
    if (u.startsWith("data:")) return realFetch(url, init)
    return u.includes("css2")
      ? new Response("src: url(https://fonts.gstatic.com/x.ttf) format('truetype');")
      : new Response(geist)
  })

describe("siteMetadata", () => {
  it("keeps a product out of search unless it is public", () => {
    expect(siteMetadata(app).robots).toMatchObject({ index: false, follow: false, nocache: true })
    expect(siteMetadata({ ...app, public: true }).robots).toEqual({ index: true, follow: true })
  })
  it("titles pages after the product and fills Open Graph", () => {
    const m = siteMetadata({ ...app, locale: "zh_TW" })
    expect(m.title).toEqual({ default: "Annotator", template: "%s · Annotator" })
    expect(m.openGraph).toMatchObject({ siteName: "Annotator", locale: "zh_TW", url: "/" })
    expect(String(m.metadataBase)).toBe("https://annotator.example.com/")
  })
})

describe("pageMeta", () => {
  it("repeats the shared Open Graph fields that Next would drop", () => {
    const m = pageMeta({ ...app, locale: "zh_TW" }, { title: "Datasets", description: "All datasets.", path: "/data" })
    expect(m.openGraph).toMatchObject({ siteName: "Annotator", locale: "zh_TW", type: "website", url: "/data" })
    expect(m.alternates).toEqual({ canonical: "/data" })
    expect(m.openGraph).not.toHaveProperty("images")
  })
  it("sets the image on both cards only when given", () => {
    const m = pageMeta(app, { title: "T", description: "D", image: "/og/t" })
    expect(m.openGraph).toMatchObject({ images: [{ url: "/og/t", width: 1200, height: 630 }] })
    expect(m.twitter).toMatchObject({ images: [{ url: "/og/t" }] })
  })
})

it("appManifest points at the installed icons", () => {
  const m = appManifest(app, { shortName: "Ann" })
  expect(m).toMatchObject({ name: "Annotator", short_name: "Ann", theme_color: brandColors.background })
  expect(m.icons?.map((i) => i.src)).toEqual(["/icon.svg", "/apple-icon"])
})

it("matches the docs site: theme colours, the mark and the tab icon", () => {
  expect(brandColors).toEqual({
    background: color("background").dark,
    foreground: color("foreground").dark,
    mutedForeground: color("muted-foreground").dark,
    card: color("card").light,
  })
  expect({ MARK_DISC, MARK_STROKES }).toEqual({ MARK_DISC: paths.MARK_DISC, MARK_STROKES: paths.MARK_STROKES })
  const item = readFileSync("registry/syncrobotic/app-metadata/icon.svg", "utf8").replace(/^<!--.*-->\n/, "")
  expect(item).toBe(readFileSync("app/icon.svg", "utf8"))
})

describe("cjkFonts", () => {
  it("loads Noto Sans TC cut to the text, regular and bold", async () => {
    const fetch = fakeGoogleFonts()
    const fonts = await cjkFonts("標註")
    expect(fonts.map((f) => [f.name, f.weight])).toEqual([
      ["Noto Sans TC", 400],
      ["Noto Sans TC", 700],
    ])
    expect(String(fetch.mock.calls[0][0])).toContain(`text=${encodeURIComponent("標註")}`)
  })
  it("falls back to none, with a warning, when the font cannot load", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("offline"))
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    expect(await cjkFonts("標註")).toEqual([])
    expect(warn).toHaveBeenCalled()
  })
})

describe("ogCard", () => {
  it("renders a PNG, fetching nothing for Latin text", async () => {
    const fetch = vi.spyOn(globalThis, "fetch")
    const res = await ogCard({ name: "Annotator", title: "Datasets", line: "Label robot camera frames." })
    expect(res.headers.get("content-type")).toBe("image/png")
    expect((await res.arrayBuffer()).byteLength).toBeGreaterThan(1000)
    // next/og fetches its own wasm from a data: URL; nothing else goes out.
    expect(fetch.mock.calls.filter(([u]) => !String(u).startsWith("data:"))).toEqual([])
  })
  it("asks for a CJK font when the text needs one", async () => {
    const fetch = fakeGoogleFonts()
    await (await ogCard({ name: "Annotator", title: "資料集", line: "標註機器人相機畫面。" })).arrayBuffer()
    expect(fetch.mock.calls.some(([u]) => String(u).includes("Noto+Sans+TC"))).toBe(true)
  })
})
