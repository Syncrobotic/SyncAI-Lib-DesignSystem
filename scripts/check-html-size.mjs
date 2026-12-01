// A size budget for the docs site's prerendered pages, run after `npm run build` (npm run lint:html-size).
// A page's HTML carries its React payload (self.__next_f), parsed and hydrated on the visitor's main thread, and the
// payload repeats the server-rendered tree, so a long list pays twice. Ways to stay under: code listings fetched on open
// (site/code-data.ts) and coloured by class, utilities written once as a class, sections drawn as they near the screen,
// long data lists as a client component given strings, a rarely opened catalog as static JSON fetched after load.
//
//   npm run build && npm run lint:html-size        fails when a page is over the limit, and lists the largest pages
import { readFileSync, readdirSync, statSync } from "node:fs"
import { join } from "node:path"

const ROOT = ".next/server/app"
/** The limit in KB. The median page is about 150 KB and the largest about 300 KB (the chart page). */
const LIMIT_KB = Number(process.env.HTML_LIMIT_KB ?? 400)

/**
 * Pages allowed over the limit, each with its reason (none today: adding one is a decision).
 * @type {Record<string, { kb: number, why: string }>}
 */
const ceilings = {}

/** @param {string} dir @param {string} ext @returns {string[]} */
const walkFiles = (dir, ext) =>
  readdirSync(dir).flatMap((f) =>
    statSync(join(dir, f)).isDirectory() ? walkFiles(join(dir, f), ext) : f.endsWith(ext) ? [join(dir, f)] : [],
  )
/** @param {string} dir */
const walk = (dir) => walkFiles(dir, ".html")

let pages
try {
  pages = walk(ROOT)
} catch {
  console.error(`No ${ROOT}: run npm run build first.`)
  process.exit(1)
}
const sizes = pages
  .map((p) => ({
    page:
      p
        .slice(ROOT.length)
        .replace(/\.html$/, "")
        .replace(/^\/index$/, "/") || "/",
    kb: statSync(p).size / 1024,
  }))
  .sort((a, b) => b.kb - a.kb)
const limit = (/** @type {string} */ page) => ceilings[page]?.kb ?? LIMIT_KB
const over = sizes.filter((s) => s.kb > limit(s.page))
const row = (/** @type {{ page: string, kb: number }} */ s) =>
  `  ${s.kb.toFixed(0).padStart(5)} KB  ${s.page}${ceilings[s.page] ? ` (ceiling ${limit(s.page)} KB)` : ""}`

console.log(`Largest prerendered pages (limit ${LIMIT_KB} KB):\n${sizes.slice(0, 12).map(row).join("\n")}`)
const stale = Object.keys(ceilings).filter((p) => !sizes.some((s) => s.page === p))
if (stale.length) {
  console.error(`\nCeilings for pages that no longer exist: ${stale.join(", ")}`)
  process.exit(1)
}
if (over.length) {
  console.error(`\n${over.length} page(s) over budget:\n${over.map(row).join("\n")}`)
  console.error(
    "\nMove what is hidden until opened (a tab, a sheet) out of the page, as site/lazy-code.tsx does for code.",
  )
  process.exit(1)
}
// The sidebar sends a page its own sections only (app/(site)/(docs)/@sidebar): every component's examples in every page
// was about 1,150 example links each, a fifth of /icons. A page's own are under 60, twice over (HTML and payload).
const EXAMPLE_LINKS = 200
const crowded = pages
  .map((p) => ({
    page: p.slice(ROOT.length).replace(/\.html$/, ""),
    n: (readFileSync(p, "utf8").match(/#example-/g) ?? []).length,
  }))
  .filter((p) => p.n > EXAMPLE_LINKS)
if (crowded.length) {
  console.error(
    `\nPages carrying other pages' example links (over ${EXAMPLE_LINKS}; send them with their own page):\n${crowded.map((p) => `  ${p.n}  ${p.page}`).join("\n")}`,
  )
  process.exit(1)
}
// One h1 per block preview: the page adds its sr-only title only for a block without its own (ownHeading in site/blocks.tsx).
const headings = pages
  .filter((p) => p.startsWith(join(ROOT, "preview")))
  .map((p) => ({
    page: p.slice(ROOT.length).replace(/\.html$/, ""),
    h1: (readFileSync(p, "utf8").match(/<h1[\s>]/g) ?? []).length,
  }))
  .filter((p) => p.h1 !== 1)
if (headings.length) {
  console.error(
    `\nPreviews without exactly one h1 (update ownHeading in site/blocks.tsx):\n${headings.map((p) => `  ${p.h1} h1  ${p.page}`).join("\n")}`,
  )
  process.exit(1)
}
// One font preloaded, Geist Sans: Geist Mono draws only code listings, below every first screen (app/layout.tsx).
const css = walkFiles(".next/static", ".css")
  .map((f) => readFileSync(f, "utf8"))
  .join("\n")
const sans = css
  .match(/@font-face\{font-family:"?GeistSans"?;src:url\(([^)]+)\)/)?.[1]
  ?.split("/")
  .pop()
if (!sans) {
  console.error("\nNo @font-face for GeistSans in .next/static: update this check with app/layout.tsx")
  process.exit(1)
}
const preloads = pages
  .map((p) => ({ page: p.slice(ROOT.length).replace(/\.html$/, ""), html: readFileSync(p, "utf8") }))
  // A redirect (an old block address) and Next.js's own pages (/_not-found) render none of the site.
  .filter((p) => !p.page.startsWith("/_") && !p.html.startsWith('<!DOCTYPE html><html id="__next_error__">'))
  .map((p) => ({
    page: p.page,
    fonts: [...p.html.matchAll(/<link rel="preload" href="([^"]+)" as="font"/g)].map((m) => m[1].split("/").pop()),
  }))
  .filter((p) => p.fonts.length !== 1 || p.fonts[0] !== sans)
if (preloads.length) {
  console.error(
    `\nPages preloading other fonts than Geist Sans (${sans}):\n${preloads
      .slice(0, 10)
      .map((p) => `  ${p.page}  ${p.fonts.join(" ") || "none"}`)
      .join("\n")}`,
  )
  process.exit(1)
}
// The home page's code stays on the home page: a client module the home page shares with a layout can bring the whole
// home chunk to every page (site/page-transition-core.tsx). "Stopped by you" is the hero demo's (site/hero-demo.tsx).
const HOME_ONLY = "Stopped by you"
/** @type {Map<string, boolean>} */
const hasHome = new Map()
/** @param {string} html */
const loadsHome = (html) =>
  [...html.matchAll(/src="\/_next\/(static\/[^"]+\.js)"/g)].some(({ 1: src }) => {
    if (!hasHome.has(src))
      hasHome.set(src, readFileSync(join(".next", decodeURIComponent(src)), "utf8").includes(HOME_ONLY))
    return hasHome.get(src)
  })
if (!loadsHome(readFileSync(join(ROOT, "index.html"), "utf8"))) {
  console.error(`\nThe home page's scripts lack "${HOME_ONLY}": update HOME_ONLY in this check with site/hero-demo.tsx`)
  process.exit(1)
}
// Not asked of the block previews and Next.js's own pages under webpack (next build --webpack): there next/link, which
// only the home page among their segments imports, keeps the home page's chunks. Turbopack, the default, maps every page.
const webpack = readdirSync(".next/static/chunks").some((f) => f.startsWith("webpack-"))
const homeCode = pages
  .filter((p) => !p.endsWith(`${ROOT}/index.html`) && !(webpack && /^\/(preview\/|_)/.test(p.slice(ROOT.length))))
  .filter((p) => loadsHome(readFileSync(p, "utf8")))
  .map((p) => p.slice(ROOT.length))
if (homeCode.length) {
  console.error(
    `\nPages loading the home page's code (${homeCode.length}):\n${homeCode.map((p) => `  ${p}`).join("\n")}`,
  )
  process.exit(1)
}
console.log(`\nHTML size check passed (${sizes.length} pages, the largest ${sizes[0].kb.toFixed(0)} KB)`)
