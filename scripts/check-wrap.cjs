// Rows of buttons on a phone, and stray text: finds a wrapping row of actions (buttons, links, badges) whose last line holds a single item
// under a fuller line, the "Source" left alone on a line of its own. A horizontal-overflow check cannot see it: nothing
// overflows, it only wraps badly. Fix by giving the phone its own layout (equal columns, a stack, or a shorter row).
// It also measures targets: the kit's at 44 × 44 to a finger (rule 57), the docs site's own at WCAG 2.5.8.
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
    // Every target a finger reaches is 44 × 44 on touch (rule 57), measured by tapping out from its centre, so an
    // invisible hit area counts. Not counted: words in a line of text, a dense strip beside its full-size arrows, a
    // Data Grid heading beside its column's resize handle, a field's input (tapping the field focuses it), and the
    // screen's edge.
    const small = await p.evaluate(async () => {
      const INLINE = "citation-marker,hover-card-trigger,grounded-text-span".split(",")
      const sel =
        "a[href],button,[role=button],[role=tab],[role=menuitem],[role=checkbox],[role=radio],[role=switch],[role=option],[role=slider],select,summary"
      const out = []
      for (const e of document.querySelectorAll(sel)) {
        if (
          e.closest("[inert],[aria-hidden=true],[data-slot=item-strip],[data-slot=data-grid] th") ||
          e.matches(":disabled,[aria-disabled=true]")
        )
          continue
        // The kit's parts only: a component page's examples and the block previews, not the docs site's own links.
        if (!location.pathname.startsWith("/preview/") && !e.closest(".specimen")) continue
        const slot = e.getAttribute("data-slot") || ""
        if (INLINE.includes(slot)) continue
        const cs = getComputedStyle(e)
        let r = e.getBoundingClientRect()
        if (cs.visibility === "hidden" || r.width < 1 || r.height < 1) continue
        if (
          e.tagName === "A" &&
          cs.display === "inline" &&
          [...(e.parentElement?.childNodes ?? [])].some(
            (c) => c.nodeType === 3 && (c.textContent ?? "").trim().length > 1,
          )
        )
          continue
        e.scrollIntoView({ block: "center", inline: "center", behavior: "instant" })
        // An example drawn on scroll may still be growing in (Banner's entrance), so its target is clipped until it settles.
        await Promise.race([
          Promise.all(
            document
              .getAnimations()
              .filter((a) => a.effect instanceof KeyframeEffect && a.effect.target?.contains(e))
              .map((a) => a.finished.catch(() => {})),
          ),
          new Promise((done) => setTimeout(done, 1000)),
        ])
        r = e.getBoundingClientRect()
        const cx = r.left + r.width / 2
        const cy = r.top + r.height / 2
        const at = (/** @type {number} */ x, /** @type {number} */ y) => document.elementFromPoint(x, y)
        const own = (/** @type {Element | null} */ t) =>
          !!t && (t === e || e.contains(t) || !!t.closest("label")?.contains(e))
        if (!own(at(cx, cy))) continue
        // Steps out until the finger would land on something else; the screen's edge does not count against it.
        const reach = (/** @type {number} */ dx, /** @type {number} */ dy) => {
          let d = 0
          for (; d < 22; d++) {
            const x = cx + dx * (d + 1)
            const y = cy + dy * (d + 1)
            if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) return 22
            if (!own(at(x, y))) break
          }
          return d
        }
        const w = reach(-1, 0) + reach(1, 0) + 1
        const h = reach(0, -1) + reach(0, 1) + 1
        if (w < 43 || h < 43)
          out.push(
            `${slot || e.tagName.toLowerCase()} "${(e.getAttribute("aria-label") || e.textContent || "").trim().slice(0, 30)}" ${w}×${h}`,
          )
      }
      return out
    })
    for (const s of small)
      found.push(`${u}  touch target ${s} (44 × 44 on touch: an invisible hit area, never a bigger look)`)
    // The docs site's own targets meet WCAG 2.5.8: 24 × 24, or spaced so a 24 px circle on each one's centre meets no
    // other target and no other small target's circle. A link inside a sentence is exempt, as the criterion says, and so
    // is the skip link, hidden until it has focus.
    const tight = u.startsWith("/preview/")
      ? []
      : await p.evaluate(() => {
          const sel =
            "a[href],button,[role=button],[role=tab],[role=checkbox],[role=radio],[role=switch],select,summary"
          const strip = (/** @type {string} */ s) => s.replace(/[\s\p{P}]/gu, "")
          const inSentence = (/** @type {Element} */ e) => {
            let b = /** @type {Element | null} */ (e.parentElement)
            while (b && getComputedStyle(b).display === "inline") b = b.parentElement
            if (!b || getComputedStyle(e).display !== "inline") return false
            const links = [...b.querySelectorAll("a")].map((a) => a.textContent ?? "").join("")
            return strip(b.textContent ?? "").length - strip(links).length > 1
          }
          const all = [...document.querySelectorAll(sel)]
            .filter((e) => !e.closest(".specimen,[inert],[aria-hidden=true],.sr-only") && !e.matches(":disabled"))
            .map((e) => ({ e, r: e.getBoundingClientRect() }))
            .filter(({ e, r }) => r.width > 1 && r.height > 1 && getComputedStyle(e).visibility !== "hidden")
          const small = all.filter(({ e, r }) => (r.width < 24 || r.height < 24) && !inSentence(e))
          const mid = (/** @type {DOMRect} */ r) => [r.left + r.width / 2, r.top + r.height / 2]
          const out = []
          for (const s of small) {
            const [x, y] = mid(s.r)
            const near = all.find(({ e, r }) => {
              if (e === s.e || e.contains(s.e) || s.e.contains(e)) return false
              const dx = Math.max(r.left - x, 0, x - r.right)
              const dy = Math.max(r.top - y, 0, y - r.bottom)
              if (Math.hypot(dx, dy) < 12) return true
              const [ox, oy] = mid(r)
              return small.some((o) => o.e === e) && Math.hypot(ox - x, oy - y) < 24
            })
            if (near)
              out.push(
                `"${(s.e.textContent ?? "").trim().slice(0, 30)}" ${Math.round(s.r.width)}×${Math.round(s.r.height)} beside "${(near.e.textContent ?? "").trim().slice(0, 30)}"`,
              )
          }
          return out
        })
    for (const s of tight) found.push(`${u}  site target ${s} (WCAG 2.5.8: 24 × 24, or 24 px apart centre to target)`)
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
