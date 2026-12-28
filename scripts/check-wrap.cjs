// Rows of buttons on a phone, and stray text: finds a wrapping row of actions (buttons, links, badges) whose last line holds a single item
// under a fuller line, the "Source" left alone on a line of its own. A horizontal-overflow check cannot see it: nothing
// overflows, it only wraps badly. Fix by giving the phone its own layout (equal columns, a stack, or a shorter row).
// Needs the site running:
//   npm run build && npm start   then   npm run check:wrap   (SITE=http://localhost:3000, width 375 by default)
const { chromium } = require("playwright")
const fs = require("fs")
const SITE = process.env.SITE || "http://localhost:3000"
const WIDTH = Number(process.env.WIDTH || 375)
const exe = process.env.PW_CHROMIUM_PATH
/** @type {import("./types.js").Registry} */
const reg = JSON.parse(fs.readFileSync("registry.json", "utf8"))
const foundations = fs
  .readdirSync("app/(site)/(docs)/docs/foundations", { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
const docs = fs
  .readdirSync("app/(site)/(docs)/docs", { withFileTypes: true })
  .filter((d) => d.isDirectory() && !d.name.startsWith("[") && d.name !== "components" && d.name !== "foundations")
  .map((d) => d.name)

const pages = [
  "/",
  "/blocks",
  "/icons",
  "/docs",
  "/docs/components",
  ...foundations.map((s) => "/docs/foundations/" + s),
  ...docs.map((s) => "/docs/" + s),
  ...reg.items.filter((i) => i.type !== "registry:block").map((i) => "/docs/components/" + i.name),
  ...reg.items.filter((i) => i.type === "registry:block" && !i.name.endsWith("-demo")).map((i) => "/preview/" + i.name),
]

;(async () => {
  // A component page's other tabs (Properties, Accessibility) exist only for some components: take them from the sitemap.
  const map = await fetch(SITE + "/sitemap.xml")
    .then((r) => r.text())
    .catch(() => "")
  for (const m of map.matchAll(/<loc>[^<]*?(\/docs\/components\/[\w-]+\/(?:properties|accessibility))<\/loc>/g))
    pages.push(m[1])
  const b = await chromium.launch(exe ? { executablePath: exe } : {})
  const p = await b.newPage({ viewport: { width: WIDTH, height: 800 }, isMobile: true, hasTouch: true })
  const found = []
  let n = 0
  for (const u of pages) {
    const r = await p.goto(SITE + u, { waitUntil: "load" }).catch(() => null)
    if (!r || r.status() !== 200) continue
    n++
    const hits = await p.evaluate(() => {
      /** @type {string[]} */
      const out = []
      for (const el of document.querySelectorAll("*")) {
        const cs = getComputedStyle(el)
        if (!(cs.display.includes("flex") && cs.flexWrap === "wrap" && cs.flexDirection.startsWith("row"))) continue
        // data-wrap="free": a list of tags that wraps like words (Built from …), not a row of actions.
        if (el.closest("[role=dialog],.specimen,svg,[data-wrap=free]")) continue
        const kids = [...el.children].filter((c) => {
          const s = c.getBoundingClientRect()
          return s.width > 0 && s.height > 0 && getComputedStyle(c).position !== "absolute"
        })
        if (kids.length < 3) continue
        if (!kids.every((k) => k.matches("a,button,[role=button],[data-slot=badge]") || k.querySelector("a,button")))
          continue
        /** @type {Record<number, Element[]>} */
        const lines = {}
        for (const k of kids) (lines[Math.round(k.getBoundingClientRect().top / 4)] ??= []).push(k)
        const ls = Object.values(lines)
        // With more than one line, the last two exist.
        const last = /** @type {Element[]} */ (ls.at(-1))
        const before = /** @type {Element[]} */ (ls.at(-2))
        if (ls.length > 1 && last.length === 1 && before.length >= 2) {
          const alone = /** @type {Element} */ (last[0])
          out.push(
            `alone on its line: "${(alone.textContent || "").trim().slice(0, 40)}" (${String(el.className).slice(0, 60)})`,
          )
        }
      }
      // Text that should never reach the screen: a code comment rendered as text, or a value that did not resolve.
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
      let t
      while ((t = w.nextNode())) {
        // A text node in the body always has a parent element and a value.
        if (/** @type {Element} */ (t.parentElement).closest("pre,code,script,style,[data-code]")) continue
        const v = /** @type {string} */ (t.nodeValue).trim()
        // NaN counts only in a value (a few words, "NaN mm", "x: NaN"); prose about NaN, as the ROS and point-cloud docs have, is fine.
        const value = v.split(/\s+/).length <= 4
        if (/^\/\/ |\bfocus-ring:|\[object Object\]/.test(v) || (value && /\bNaN\b/.test(v)))
          out.push(`text that should not show: "${v.slice(0, 50)}"`)
      }
      return out
    })
    for (const h of hits) found.push(`${u}  ${h}`)
    // An action rail's top bar stays one row on a phone: what does not fit folds into its ⋯ menu.
    if (u === "/preview/action-rail-shell") {
      const bar = await p.evaluate(() => {
        const h = document.querySelector("header")
        if (!h) return "no top bar found"
        const tops = [...h.querySelectorAll("button, a")]
          .map((e) => e.getBoundingClientRect())
          .filter((r) => r.width > 0)
          .map((r) => Math.round(r.top + r.height / 2))
        const height = h.getBoundingClientRect().height
        const row = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--h-row")) * 16 || 56
        return height > row + 1 || tops.some((t) => Math.abs(t - tops[0]) > 2)
          ? `top bar wraps: ${Math.round(height)} px tall, controls on ${new Set(tops).size} lines`
          : ""
      })
      if (bar) found.push(`${u}  ${bar} (an action rail's top bar is one row; fold the rest into ⋯)`)
    }
  }
  // Text wraps the same in Geist's fallback faces (app/globals.css): with the font files held back past the first paint,
  // the swap moves next to nothing on the pages a phone opens first, at this width and a 412 px phone. Under 0.025: one
  // line that wraps on the edge in one renderer and not in another (0.016 on CI) passes; an unfitted face (0.033 to 0.2) fails.
  // The faces stand on Arial, Liberation Sans or Roboto; a machine with none of them falls to an unfitted face, which says
  // nothing about the site. Say that instead of a shift (CI installs fonts-liberation).
  const probe = await b.newPage()
  const fitted = await probe.evaluate(() => {
    const c = document.createElement("canvas").getContext("2d")
    const w = (/** @type {string} */ f) => (c ? ((c.font = `40px ${f}`), c.measureText("Wrap the same").width) : 0)
    return ["Arial", "Liberation Sans", "Roboto"].some((f) => w(`"${f}", monospace`) !== w("monospace"))
  })
  await probe.close()
  if (!fitted)
    found.push(
      "no Arial, Liberation Sans or Roboto on this machine: install one (apt-get install fonts-liberation) to check the font swap",
    )
  for (const width of fitted ? [WIDTH, 412] : []) {
    const slow = await b.newPage({ viewport: { width, height: 800 }, isMobile: true, hasTouch: true })
    await slow.route(/\.woff2$/, (r) => setTimeout(() => r.continue().catch(() => {}), 1500))
    await slow.addInitScript(() => {
      const w = /** @type {Window & { __cls?: number }} */ (window)
      w.__cls = 0
      // LayoutShift entries are not in lib.dom, hence `any` below.
      const ww = /** @type {Window & { __shifts?: string[] }} */ (window)
      ww.__shifts = []
      new PerformanceObserver((l) =>
        l.getEntries().forEach((/** @type {any} */ e) => {
          if (e.hadRecentInput) return
          w.__cls = (w.__cls ?? 0) + e.value
          // What moved, for the report: the element's tag, its first classes and the start of its text.
          for (const src of e.sources ?? []) {
            const n = src.node
            if (n instanceof Element)
              ww.__shifts?.push(
                `${e.value.toFixed(3)} ${n.tagName.toLowerCase()}.${[...n.classList].slice(0, 3).join(".")} "${(n.textContent ?? "").trim().slice(0, 40)}"`,
              )
          }
        }),
      ).observe({ type: "layout-shift", buffered: true })
    })
    for (const u of ["/", "/docs", "/docs/components/button", "/blocks"]) {
      await slow.goto(SITE + u, { waitUntil: "load" })
      const { cls, shifts } = await slow.evaluate(async () => {
        await document.fonts.ready
        await new Promise((r) => setTimeout(r, 300))
        const w = /** @type {Window & { __cls?: number, __shifts?: string[] }} */ (window)
        return { cls: w.__cls ?? 0, shifts: w.__shifts ?? [] }
      })
      if (cls >= 0.025) {
        // Which face drew the text before the swap, and what moved: enough to fit the face without guessing.
        await slow.goto(SITE + u, { waitUntil: "domcontentloaded" })
        await slow.waitForTimeout(500)
        const cdp = await slow.context().newCDPSession(slow)
        await cdp.send("DOM.enable")
        await cdp.send("CSS.enable")
        const { root } = await cdp.send("DOM.getDocument", { depth: -1 })
        const { nodeId } = await cdp.send("DOM.querySelector", { nodeId: root.nodeId, selector: "main p" })
        const faces = nodeId
          ? (await cdp.send("CSS.getPlatformFontsForNode", { nodeId })).fonts.map((f) => f.familyName).join(", ")
          : "?"
        found.push(
          `${u}  layout shift ${cls.toFixed(3)} at ${width} px when Geist swaps in (drawn first in: ${faces}; moved: ${shifts.slice(0, 4).join(" | ")}): a fallback face in app/globals.css is off`,
        )
      }
    }
    await slow.close()
  }
  await b.close()
  if (found.length) {
    console.error(found.join("\n"))
    console.error(`\n${found.length} problem(s) on ${n} pages at ${WIDTH} px`)
    process.exit(1)
  }
  console.log(`Wrap check passed: ${n} pages at ${WIDTH} px`)
})()
