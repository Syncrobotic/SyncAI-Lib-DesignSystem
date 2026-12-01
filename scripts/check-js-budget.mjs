// A budget for the JavaScript each route loads first, gzipped, run after `npm run build` (npm run lint:js-budget).
// A page's first load is the scripts its prerendered HTML names (<script src>, not the noModule polyfills); every page of a
// dynamic route is measured and the route held to its largest. Budgets in scripts/js-budget.json, in KB.
//
//   npm run build && npm run lint:js-budget          fails when a route is over its budget, and lists the largest
//   npm run build && npm run lint:js-budget -- --write   sets every budget to today's size plus 5 %
//
// Budgets come from Turbopack, as CI builds (npm run build): next build --webpack splits chunks differently.
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { gzipSync } from "node:zlib"

const ROOT = ".next/server/app"
const BUDGETS = "scripts/js-budget.json"
const HEADROOM = 1.05

if (!existsSync(ROOT)) {
  console.error(`No ${ROOT}: run npm run build first.`)
  process.exit(1)
}
if (readdirSync(".next/static/chunks").some((f) => f.startsWith("webpack-"))) {
  console.error("This build is webpack's (next build --webpack); the budgets are Turbopack's: run npm run build.")
  process.exit(1)
}

/** @param {string} dir @returns {string[]} */
const walk = (dir) =>
  readdirSync(dir).flatMap((f) =>
    statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : f.endsWith(".html") ? [join(dir, f)] : [],
  )
/** @type {{ routes: Record<string, { srcRoute?: string }> }} */
const prerender = JSON.parse(readFileSync(".next/prerender-manifest.json", "utf8"))

/** @type {Map<string, number>} */
const gzipped = new Map()
/** @param {string} src */
const sizeOf = (src) => {
  if (!gzipped.has(src)) gzipped.set(src, gzipSync(readFileSync(join(".next", decodeURIComponent(src)))).length)
  return /** @type {number} */ (gzipped.get(src))
}

/** @type {Map<string, { kb: number, page: string, chunks: string[] }>} */
const routes = new Map()
for (const file of walk(ROOT)) {
  const html = readFileSync(file, "utf8")
  // A redirect (an old block address) renders no page of its own.
  if (html.startsWith('<!DOCTYPE html><html id="__next_error__">')) continue
  const page =
    file
      .slice(ROOT.length)
      .replace(/\.html$/, "")
      .replace(/^\/index$/, "/") || "/"
  const route = prerender.routes[page]?.srcRoute ?? page
  const chunks = [
    ...new Set(
      [...html.matchAll(/<script src="\/_next\/(static\/[^"]+\.js)"(?![^>]*noModule)[^>]*>/g)].map((m) => m[1]),
    ),
  ]
  const kb = chunks.reduce((sum, src) => sum + sizeOf(src), 0) / 1024
  if (!routes.has(route) || kb > /** @type {{ kb: number }} */ (routes.get(route)).kb)
    routes.set(route, { kb, page, chunks })
}

const measured = [...routes].map(([route, r]) => ({ route, ...r })).sort((a, b) => b.kb - a.kb)

if (process.argv.includes("--write")) {
  const budgets = Object.fromEntries(
    measured.map((r) => [r.route, Math.ceil(r.kb * HEADROOM)]).sort(([a], [b]) => String(a).localeCompare(String(b))),
  )
  writeFileSync(BUDGETS, JSON.stringify(budgets, null, 2) + "\n")
  console.log(`Wrote ${measured.length} budgets to ${BUDGETS} (today's size + ${Math.round((HEADROOM - 1) * 100)} %)`)
  process.exit(0)
}

/** @type {Record<string, number>} */
const budgets = JSON.parse(readFileSync(BUDGETS, "utf8"))
const row = (/** @type {{ route: string, kb: number, page: string }} */ r) =>
  `  ${r.kb.toFixed(1).padStart(6)} KB  ${r.route}${r.page !== r.route ? ` (${r.page})` : ""}${budgets[r.route] ? `  budget ${budgets[r.route]} KB` : ""}`
console.log(`First-load JS, gzipped, largest routes:\n${measured.slice(0, 12).map(row).join("\n")}`)

const unbudgeted = measured.filter((r) => budgets[r.route] === undefined)
const stale = Object.keys(budgets).filter((route) => !routes.has(route))
const over = measured.filter((r) => budgets[r.route] !== undefined && r.kb > budgets[r.route])
if (unbudgeted.length)
  console.error(
    `\nRoutes without a budget (npm run lint:js-budget -- --write after a build):\n${unbudgeted.map(row).join("\n")}`,
  )
if (stale.length) console.error(`\nBudgets for routes that no longer exist: ${stale.join(", ")}`)
if (over.length) {
  console.error(`\n${over.length} route(s) over budget:\n${over.map(row).join("\n")}`)
  const top = over[0]
  const biggest = top.chunks
    .map((src) => ({ src, kb: sizeOf(src) / 1024 }))
    .sort((a, b) => b.kb - a.kb)
    .slice(0, 5)
  console.error(
    `\nLargest chunks of ${top.page}:\n${biggest.map((c) => `  ${c.kb.toFixed(1).padStart(6)} KB  ${c.src}`).join("\n")}`,
  )
  console.error(
    "\nLoad what is not on the first screen with next/dynamic (and a loading), or move the client boundary down.",
  )
}
if (unbudgeted.length || stale.length || over.length) process.exit(1)
console.log(`\nJS budget check passed (${measured.length} routes)`)
