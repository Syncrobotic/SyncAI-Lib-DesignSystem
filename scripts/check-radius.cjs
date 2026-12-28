// Concentric corners: on every docs page and block preview, finds a rounded surface sitting close to the corner of a
// rounded surface around it (padding at most half the outer radius) whose radius is more than outer - padding + 2.
// That is the radius rule (outer = inner + padding) broken where it shows. Then square corners: a surface or a picture with
// all four square, or a control whose hover fill is square, except table and grid rows, a side on the window's edge and a
// part a rounded parent clips at its corner (Radius, #square). Needs the site running:
//   npm run build && npm start   then   npm run check:radius   (SITE=http://localhost:3000 by default)
const { chromium } = require("playwright")
const fs = require("fs")
const SITE = process.env.SITE || "http://localhost:3000"
const exe = process.env.PW_CHROMIUM_PATH
/** @type {import("./types.js").Registry} */
const reg = JSON.parse(fs.readFileSync("registry.json", "utf8"))

const pages = [
  "/",
  "/blocks",
  "/docs",
  ...[
    "principles",
    "color",
    "typography",
    "spacing",
    "elevation",
    "motion",
    "iconography",
    "accessibility",
    "alarms",
  ].map((s) => "/docs/foundations/" + s),
  ...reg.items
    .filter((i) => ["registry:ui", "registry:component"].includes(i.type) && !i.name.includes("theme"))
    .map((i) => "/docs/components/" + i.name),
  ...reg.items.filter((i) => i.type === "registry:block" && !i.name.endsWith("-demo")).map((i) => "/preview/" + i.name),
]
;(async () => {
  const b = await chromium.launch(exe ? { executablePath: exe } : {})
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } })
  await ctx.addInitScript(() => {
    try {
      localStorage.setItem("theme", "dark")
    } catch {}
  })
  const p = await ctx.newPage()
  const cdp = await ctx.newCDPSession(p)
  const found = new Map()
  /** @type {Map<string, string[]>} */
  const square = new Map()
  let n = 0
  /** @type {string[]} */
  const stuck = []
  for (const u of pages) {
    const r = await p.goto(SITE + u, { waitUntil: "load" }).catch(() => null)
    if (!r || r.status() !== 200) continue
    n++
    // Examples draw only once scrolled near: each one waiting carries data-when-near="pending" (WhenNear, BlockFrame).
    // Bring the first still waiting into view until none is; a page with none is not scrolled. One that never draws
    // fails the check, so nothing goes unmeasured quietly.
    const draw = () =>
      p.evaluate(async () => {
        const wait = (/** @type {number} */ ms) => new Promise((r) => setTimeout(r, ms))
        const until = Date.now() + 20000
        let next
        let moved = false
        while ((next = document.querySelector("[data-when-near=pending]")) && Date.now() < until) {
          next.scrollIntoView({ block: "center" })
          moved = true
          await wait(50)
        }
        if (!moved) return 0
        scrollTo(0, 0)
        // The site header fades its scrolled fill out; measure once it has, not halfway.
        await wait(50)
        const running = document.getAnimations().filter((a) => a.effect?.getComputedTiming().iterations !== Infinity)
        await Promise.race([Promise.allSettled(running.map((a) => a.finished)), wait(1000)])
        return document.querySelectorAll("[data-when-near=pending]").length
      })
    let waiting = await draw()
    // An example that missed its moment (4 of 243 pages in one run on a dev server) draws after a reload.
    if (waiting) {
      await p.reload({ waitUntil: "load" })
      waiting = await draw()
    }
    if (waiting) stuck.push(`${u} (${waiting})`)
    await p.waitForTimeout(400)
    const hits = await p.evaluate(() => {
      const cs = (/** @type {Element} */ e) => getComputedStyle(e)
      const surf = (/** @type {Element} */ e) => {
        const s = cs(e)
        if (s.display === "none" || s.visibility === "hidden" || +s.opacity === 0) return false
        const bg = s.backgroundColor
        const hasBg = bg && bg !== "transparent" && !/,\s*0\)$/.test(bg)
        const hasB = parseFloat(s.borderTopWidth) > 0 && s.borderTopStyle !== "none"
        return hasBg || hasB || s.boxShadow !== "none"
      }
      const rad = (/** @type {Element} */ e) => parseFloat(cs(e).borderTopLeftRadius) || 0
      const sig = (/** @type {Element} */ e) =>
        (e.getAttribute("data-slot") ? "[" + e.getAttribute("data-slot") + "] " : "") +
        e.tagName.toLowerCase() +
        "." +
        (typeof e.className === "string" ? e.className : "")
          .split(/\s+/)
          .filter((c) => /rounded|ring|border|bg-|shadow|p-|px-|py-/.test(c))
          .slice(0, 6)
          .join(".")
      const out = []
      for (const e of document.querySelectorAll("body *")) {
        const ri = rad(e)
        if (!ri || !surf(e)) continue
        const ir = e.getBoundingClientRect()
        if (ir.width < 24 || ir.height < 24) continue
        if (ri >= Math.min(ir.width, ir.height) / 2 - 1) continue // pill: its own rule
        let a = e.parentElement
        while (a && !(rad(a) > 0 && surf(a))) a = a.parentElement
        if (!a) continue
        const ro = rad(a)
        const or = a.getBoundingClientRect()
        if (ro >= Math.min(or.width, or.height) / 2 - 1) continue
        const corners = [
          [ir.left - or.left, ir.top - or.top],
          [or.right - ir.right, ir.top - or.top],
          [ir.left - or.left, or.bottom - ir.bottom],
          [or.right - ir.right, or.bottom - ir.bottom],
        ]
        let worst = null
        for (const [dx, dy] of corners) {
          if (dx < -0.5 || dy < -0.5) continue
          const gap = Math.min(dx, dy)
          if (!(gap <= ro / 2 + 0.5)) continue
          if (gap < 1 && /hidden|clip/.test(cs(a).overflow)) continue
          const want = Math.max(0, ro - gap)
          if (ri > want + 2) worst = { gap: Math.round(gap), ri, ro, want: Math.round(want) }
        }
        if (worst) out.push({ inner: sig(e), outer: sig(a), ...worst })
      }
      return out
    })
    for (const h of hits) {
      const k = h.inner + " IN " + h.outer
      if (!found.has(k)) found.set(k, { ...h, pages: [] })
      const f = found.get(k)
      if (f.pages.length < 3 && !f.pages.includes(u)) f.pages.push(u)
    }

    const still = await p.evaluate(() => {
      const vw = innerWidth
      const sig = (/** @type {Element} */ e) =>
        (e.getAttribute("data-slot") || e.tagName.toLowerCase()) +
        " ." +
        String(e.getAttribute("class") || "")
          .split(/\s+/)
          .slice(0, 8)
          .join(".")
      const clear = (/** @type {string} */ c) => /^(transparent|rgba\(0, 0, 0, 0\))$/.test(c)
      // ring-0 still computes as a shadow, of zero size.
      const shadow = (/** @type {CSSStyleDeclaration} */ s) =>
        (s.boxShadow.match(/-?[\d.]+px/g) || []).some((v) => parseFloat(v) !== 0)
      // The colour behind: a fill that matches it draws no corner.
      // A fill of the colour behind it, at any alpha (a fade in progress), draws nothing.
      const hue = (/** @type {string} */ c) => c.replace(/^rgba?\(([^,]+),([^,]+),([^,)]+).*$/, "$1,$2,$3")
      const behind = (/** @type {Element} */ e) => {
        for (let a = e.parentElement; a; a = a.parentElement) {
          const c = getComputedStyle(a).backgroundColor
          if (!clear(c)) return c
        }
        return ""
      }
      // A docs example stage stands in for the window. A part inside a rounded box (a list card flush with the stage) is
      // on that box's edge, not the window's.
      const edge = (/** @type {Element} */ e, /** @type {DOMRect} */ r) => {
        const host = e.parentElement?.closest("[data-slot=example-stage]")
        for (let a = e.parentElement; a && a !== host && a !== document.body; a = a.parentElement)
          if (parseFloat(getComputedStyle(a).borderTopLeftRadius) > 0) return false
        const stage = host?.getBoundingClientRect()
        return [{ left: 0, right: vw }, ...(stage ? [stage] : [])].some(
          (q) => Math.abs(r.left - q.left) <= 1 || Math.abs(r.right - q.right) <= 1,
        )
      }
      // A rounded parent that clips and shares one of its corners draws that corner (a card's full-bleed cover). A part
      // that spans the whole width is a band of that surface, set apart by a hairline (Elevation); never on hover.
      const clipped = (/** @type {Element} */ e, /** @type {DOMRect} */ r, band = false) => {
        for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) {
          const s = getComputedStyle(a)
          if (s.overflow === "visible" || !(parseFloat(s.borderTopLeftRadius) > 0)) continue
          const q = a.getBoundingClientRect()
          const l = Math.abs(q.left - r.left) < 2
          const rt = Math.abs(q.right - r.right) < 2
          if (band && l && rt) return true
          if ((l || rt) && (Math.abs(q.top - r.top) < 2 || Math.abs(q.bottom - r.bottom) < 2)) return true
        }
        return false
      }
      // Every corner meets a sibling of the same fill: the middle of a band (a range of days), so no corner shows.
      const joined = (/** @type {Element} */ e, /** @type {DOMRect} */ r, /** @type {string} */ fill) => {
        const near = (/** @type {number} */ a, /** @type {number} */ b) => Math.abs(a - b) < 1.5
        const sib = [...(e.parentElement?.children || [])]
          .filter((x) => x !== e && getComputedStyle(x).backgroundColor === fill)
          .map((x) => x.getBoundingClientRect())
        return [r.left, r.right].every((x) =>
          [r.top, r.bottom].every((y) =>
            sib.some(
              (q) =>
                (near(x === r.left ? q.right : q.left, x) && q.top <= y + 1 && q.bottom >= y - 1) ||
                (near(y === r.top ? q.bottom : q.top, y) && q.left <= x + 1 && q.right >= x - 1),
            ),
          ),
        )
      }
      const out = []
      for (const e of document.body.querySelectorAll("*")) {
        // Table and grid rows, and a sidebar that is not inset, meet an edge by design. A calendar is a table and a grid
        // too, but its days are not rows: a range's fill rounds where each week breaks it.
        const exempt =
          "svg, table, [role=grid], [role=treegrid], [role=table], [data-slot=sidebar][data-variant=sidebar]"
        if (e.closest(exempt) && !e.closest("[data-slot=calendar]")) continue
        if (["SPAN", "CODE", "PRE"].includes(e.tagName) && !e.hasAttribute("data-slot")) continue
        const r = e.getBoundingClientRect()
        if (r.width < 12 || r.height < 12 || edge(e, r)) continue
        const s = getComputedStyle(e)
        if (s.display === "none" || s.visibility === "hidden" || +s.opacity === 0) continue
        // One rounded corner is enough: the square side is then one on purpose (flush with an edge).
        if (
          ["top-left", "top-right", "bottom-right", "bottom-left"].some(
            (c) => parseFloat(s.getPropertyValue(`border-${c}-radius`)) > 0,
          )
        )
          continue
        const edges = ["top", "right", "bottom", "left"].filter(
          (k) =>
            parseFloat(s.getPropertyValue(`border-${k}-width`)) > 0 &&
            s.getPropertyValue(`border-${k}-style`) !== "none",
        ).length
        const outlined = edges >= 3 || shadow(s)
        // A gradient may only draw lines (a baseline grid); a picture fills the box.
        const picture = /url\(/.test(s.backgroundImage) || /^(IMG|VIDEO)$/.test(e.tagName)
        const fill = !clear(s.backgroundColor)
        if (picture || outlined || (fill && hue(s.backgroundColor) !== hue(behind(e)))) {
          if (!clipped(e, r, true) && !(fill && !outlined && joined(e, r, s.backgroundColor))) out.push(sig(e))
        } else if (
          !fill &&
          e.matches(
            "button, a[href], summary, label, [role=option], [role=menuitem], [role=tab], [role=treeitem], [tabindex='0']",
          ) &&
          !clipped(e, r)
        )
          e.setAttribute("data-square-hover", "")
      }
      return out
    })
    // Hover: force it on every square control at once, then see which ones fill.
    await cdp.send("DOM.enable")
    await cdp.send("CSS.enable")
    const { root } = await cdp.send("DOM.getDocument", { depth: -1 })
    const { nodeIds } = await cdp.send("DOM.querySelectorAll", { nodeId: root.nodeId, selector: "[data-square-hover]" })
    for (const nodeId of nodeIds) await cdp.send("CSS.forcePseudoState", { nodeId, forcedPseudoClasses: ["hover"] })
    if (nodeIds.length) await p.waitForTimeout(250)
    const hovered = await p.evaluate(() =>
      [...document.querySelectorAll("[data-square-hover]")]
        .filter((e) => !/^(transparent|rgba\(0, 0, 0, 0\))$/.test(getComputedStyle(e).backgroundColor))
        .map(
          (e) =>
            "hover: " +
            (e.getAttribute("data-slot") || e.tagName.toLowerCase()) +
            " ." +
            String(e.getAttribute("class") || "")
              .split(/\s+/)
              .slice(0, 8)
              .join("."),
        ),
    )
    for (const k of [...still, ...hovered]) {
      const at = square.get(k) || []
      if (at.length < 3 && !at.includes(u)) at.push(u)
      square.set(k, at)
    }
  }
  console.log("pages checked", n, "distinct issues", found.size, "square corners", square.size)
  for (const [k, at] of square)
    console.log(
      `square corners (round them, or see /docs/foundations/radius#edge and #rows)\n   ${k}\n   e.g. ${at.join(" ")}`,
    )
  for (const v of found.values())
    console.log(
      `inner r${v.ri} in outer r${v.ro}, gap ${v.gap} → inner should be ≤ ${v.want}\n   ${v.inner}\n   in ${v.outer}\n   e.g. ${v.pages.join(" ")}`,
    )
  await b.close()
  if (stuck.length) console.log(`examples that never drew, so went unmeasured: ${stuck.join(" ")}`)
  process.exit(found.size || square.size || stuck.length ? 1 : 0)
})()
