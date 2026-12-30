// Concentric corners: on every docs page and block preview, finds a rounded surface sitting close to the corner of a
// rounded surface around it (padding at most half the outer radius) whose radius is more than outer - padding + 2.
// That is the radius rule (outer = inner + padding) broken where it shows. Then square corners: a surface or a picture with
// all four square, or a control whose hover fill is square, except table and grid rows, a side on the window's edge and a
// part a rounded parent clips at its corner (Radius). Run under reduced motion, it also finds anything still moving.
// Needs the site running:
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
  // Reduced motion throughout: the measures read settled geometry either way, and it lets the check see that nothing moves.
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" })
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
  /** @type {Map<string, string[]>} */
  const rows = new Map()
  /** @type {Map<string, string[]>} */
  const nested = new Map()
  const small = new Map()
  const inset = new Map()
  const pinned = new Map()
  const joined = new Map()
  /** @type {Map<string, string[]>} */
  const moving = new Map()
  /** @type {string[]} */
  const shellOff = []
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
          // Instant: the site scrolls smoothly, and each smooth step would spend this budget on the scroll itself.
          next.scrollIntoView({ block: "center", behavior: "instant" })
          moved = true
          await wait(50)
        }
        if (!moved) return 0
        scrollTo({ top: 0, behavior: "instant" })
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
    // Reduced motion: state changes, nothing travels or loops. Once drawn, nothing is still animating (a loop, or a
    // duration that skipped the motion tokens, which the theme shortens to nothing).
    const running = await p.evaluate(() =>
      document
        .getAnimations()
        .filter((a) => {
          const t = a.effect?.getComputedTiming()
          return a.playState === "running" && t && (t.iterations === Infinity || Number(t.duration) > 30)
        })
        .map((a) => {
          const e = /** @type {KeyframeEffect} */ (a.effect).target
          const name = "animationName" in a ? a.animationName : "transitionProperty" in a ? a.transitionProperty : ""
          return `${String(name)} on ${e?.closest("[data-slot]")?.getAttribute("data-slot") || e?.tagName.toLowerCase()}`
        }),
    )
    if (running.length) moving.set(u, [...new Set(running)])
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
    const look = await p.evaluate(() => {
      const sig = (/** @type {Element} */ e) =>
        (e.getAttribute("data-slot") || e.tagName.toLowerCase()) +
        " ." +
        String(e.getAttribute("class") || "")
          .split(/\s+/)
          .slice(0, 6)
          .join(".")
      const seen = (/** @type {Element} */ e) => {
        const r = e.getBoundingClientRect()
        const s = getComputedStyle(e)
        return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && +s.opacity !== 0
      }
      const FIELD =
        "input:not([type=checkbox],[type=radio],[type=range],[type=hidden],[type=file],[type=color]), textarea, [role=combobox], [data-slot=select-trigger]"
      const CONTROL = `button, a[data-slot=button], select, ${FIELD}`
      /** @type {string[]} */
      const toolbar = []
      // A toolbar is one height: a row with a field in it, every control beside the field as tall as the field's box.
      // A single-line field: a text box that grows is not a toolbar's.
      for (const f of document.querySelectorAll(FIELD.replace(", textarea", ""))) {
        if (!seen(f) || f.closest("[data-radix-popper-content-wrapper], [role=dialog], [role=grid], table")) continue
        const fr = f.getBoundingClientRect()
        // The field's box: an input group, or the outermost wrapper as tall as the field with no other control in it.
        let box = f.closest("[data-slot=input-group], [data-slot=autocomplete]") || f
        for (
          let a = box.parentElement;
          a &&
          Math.abs(a.getBoundingClientRect().height - fr.height) <= 1 &&
          ![...a.querySelectorAll(CONTROL)].some((c) => !box.contains(c) && seen(c));
          a = a.parentElement
        )
          box = a
        const row = box.parentElement
        if (!row) continue
        const rs = getComputedStyle(row)
        if (!/flex/.test(rs.display) || rs.flexDirection !== "row") continue
        const h = box.getBoundingClientRect().height
        const mid = fr.top + fr.height / 2
        for (const c of row.children) {
          if (c === box || !seen(c)) continue
          // Not a native select kept for forms, hidden behind its trigger.
          const shown = (/** @type {Element} */ x) =>
            seen(x) && !x.closest("[aria-hidden=true]") && x.getBoundingClientRect().height >= 12
          const own = c.matches(CONTROL) ? [c].filter(shown) : [...c.querySelectorAll(CONTROL)].filter(shown)
          const ctrl = own.length === 1 ? own[0] : null
          if (!ctrl) continue
          const cr = ctrl.getBoundingClientRect()
          if (Math.abs(cr.top + cr.height / 2 - mid) > h / 2) continue // wrapped to another line
          if (Math.abs(cr.height - h) > 1)
            toolbar.push(
              `${sig(ctrl)} is ${Math.round(cr.height)} px beside a ${Math.round(h)} px field in ${sig(row)}`,
            )
        }
      }
      /** @type {string[]} */
      const edges = []
      // One edge per surface: an outlined part (a surface, or a field) never sits inside an outlined surface.
      const outlined = (/** @type {Element} */ e) => {
        const s = getComputedStyle(e)
        const sides = ["top", "right", "bottom", "left"].filter(
          (k) =>
            parseFloat(s.getPropertyValue(`border-${k}-width`)) > 0 &&
            s.getPropertyValue(`border-${k}-style`) !== "none" &&
            !/^(transparent|rgba\(0, 0, 0, 0\))$/.test(s.getPropertyValue(`border-${k}-color`)),
        ).length
        const ring = /rgba?\((?!0, 0, 0, 0\))[^)]*\)\s+0px\s+0px\s+0px\s+[1-9]/.test(s.boxShadow)
        return sides >= 3 || ring
      }
      // The page, and a viewport (a map, a 3D view), whose chrome floats on it as on a page.
      const PAGE =
        "[data-slot=example-stage], main, [data-slot=sidebar-inset], body, [data-slot=robot-map], [data-slot=geo-map], [data-slot=point-cloud-view], [data-slot=robot-model-frame], .bg-map"
      // A kit part (the docs site's own frames have no data-slot), not a control, a picture or a round knob. An attached
      // file is a chip, like a thumbnail: it keeps its outline inside the composer that holds it.
      const surface = (/** @type {Element} */ e) => {
        const r = e.getBoundingClientRect()
        return (
          r.width >= 96 &&
          r.height >= 40 &&
          !e.matches(
            CONTROL +
              ", a, label, img, video, canvas, svg, [data-slot=thumbnail], [data-slot=avatar], [data-slot=attachment]",
          ) &&
          !/9999px|50%/.test(getComputedStyle(e).borderTopLeftRadius) &&
          outlined(e)
        )
      }
      for (const e of document.body.querySelectorAll("*")) {
        if (
          !seen(e) ||
          e.matches(PAGE) ||
          e.closest("[data-radix-popper-content-wrapper], [role=dialog], [role=alertdialog]")
        )
          continue
        const isField = e.matches(FIELD) || /^(input-group|autocomplete)$/.test(e.getAttribute("data-slot") ?? "")
        if (!(isField ? outlined(e) : surface(e))) continue
        for (let a = e.parentElement; a && !a.matches(PAGE); a = a.parentElement)
          if (surface(a)) {
            if (a.hasAttribute("data-slot")) edges.push(`${sig(e)} inside ${sig(a)}`)
            break
          }
      }
      // A control 24 px or smaller keeps a square shape: --radius-2xs (4 px), unless it is round by nature.
      /** @type {string[]} */
      const tiny = []
      for (const e of document.querySelectorAll(
        `${CONTROL}, [role=checkbox], [role=radio], [role=switch], [role=slider], kbd, [data-slot=kbd]`,
      )) {
        if (!seen(e) || e.closest("svg")) continue
        const r = e.getBoundingClientRect()
        const rad = parseFloat(getComputedStyle(e).borderTopLeftRadius) || 0
        if (r.height > 24.5 || rad === 0 || rad >= Math.min(r.width, r.height) / 2 - 0.5) continue
        if (Math.abs(rad - 4) > 0.5) tiny.push(`${sig(e)} is ${Math.round(r.height)} px tall with r${rad}`)
      }
      // rounded-[inherit] is for a child that fills its parent: set in, it needs outer - inset.
      /** @type {string[]} */
      const inherit = []
      for (const e of document.querySelectorAll('[class*="rounded-[inherit]"]')) {
        const a = e.parentElement
        // Its own class, not a variant's (Avatar's outline is an ::after that inherits).
        if (
          !a ||
          !e.classList.contains("rounded-[inherit]") ||
          !seen(e) ||
          !(parseFloat(getComputedStyle(e).borderTopLeftRadius) > 0)
        )
          continue
        const r = e.getBoundingClientRect()
        const o = a.getBoundingClientRect()
        const d = Math.max(
          r.left - o.left - a.clientLeft,
          r.top - o.top - a.clientTop,
          o.right - r.right - a.clientLeft,
          o.bottom - r.bottom - a.clientTop,
        )
        if (d > 1) inherit.push(`${sig(e)} is ${Math.round(d)} px in from ${sig(a)}`)
      }
      // Controls that belong together sit in one track, 4 px apart: two drawn buttons butted edge to edge are a joined
      // strip. A button laid over a field (a clear button) is positioned, not butted.
      /** @type {string[]} */
      const joined = []
      const BUTTON = "button, a[data-slot=button]"
      const drawn = (/** @type {Element} */ x) => {
        const s = getComputedStyle(x)
        return parseFloat(s.borderTopWidth) > 0 || s.backgroundColor !== "rgba(0, 0, 0, 0)" || s.boxShadow !== "none"
      }
      for (const e of document.querySelectorAll(BUTTON)) {
        const n = e.nextElementSibling
        if (!n || !n.matches(BUTTON) || !seen(e) || !seen(n)) continue
        if ([e, n].some((x) => getComputedStyle(x).position === "absolute")) continue
        const a = e.getBoundingClientRect()
        const c = n.getBoundingClientRect()
        const row = Math.abs(a.top - c.top) < 1 && Math.abs(a.height - c.height) < 1 && c.left - a.right < 0.5
        const column = Math.abs(a.left - c.left) < 1 && Math.abs(a.width - c.width) < 1 && c.top - a.bottom < 0.5
        if ((row || column) && (drawn(e) || drawn(n))) joined.push(`${sig(e)} + ${sig(n)}`)
      }
      return { toolbar, edges, tiny, inherit, joined }
    })
    // App shell: panels 8 px apart and from the edge, 16 px inside; folded, every link a 44 px square 12 px in.
    if (u === "/preview/app-shell") {
      const shell = async () =>
        p.evaluate(() => {
          const inset = document.querySelector("[data-slot=sidebar-inset]")
          const links = [...document.querySelectorAll("[data-slot=sidebar] [data-slot=sidebar-menu-button]")]
          if (!inset || !links.length) return { inset: null, links: [] }
          const r = inset.getBoundingClientRect()
          const pad = getComputedStyle(inset.firstElementChild || inset)
          return {
            inset: [
              innerWidth - r.right,
              innerHeight - r.bottom,
              parseFloat(pad.paddingLeft),
              parseFloat(pad.paddingRight),
              r.left,
            ],
            links: links.map((e) => {
              const b = e.getBoundingClientRect()
              return [Math.round(b.left), Math.round(b.width), Math.round(b.height)]
            }),
          }
        })
      const open = await shell()
      const off = (/** @type {number} */ a, /** @type {number} */ b) => Math.abs(a - b) > 1
      if (!open.inset) shellOff.push("app shell: no inset panel or sidebar links found")
      else {
        const [right, bottom, pl, pr] = open.inset
        if (off(right, 8) || off(bottom, 8))
          shellOff.push(`app shell: the panel is ${right} / ${bottom} px from the edge, not 8`)
        if (off(pl, 16) || off(pr, 16)) shellOff.push(`app shell: ${pl} / ${pr} px inside the panel, not 16`)
      }
      await p
        .context()
        .addCookies(["sidebar_state", "console_sidebar"].map((name) => ({ name, value: "false", url: SITE })))
      await p.reload({ waitUntil: "load" })
      await p.waitForTimeout(800)
      const folded = await shell()
      await p.context().clearCookies()
      for (const [left, w, h] of folded.links)
        if (off(w, 44) || off(h, 44) || off(left, 20)) {
          shellOff.push(`app shell rail: a link is ${w}×${h} at ${left} px, not a 44 px square 12 px in from the panel`)
          break
        }
      if (folded.inset && off(folded.inset[4], 84))
        shellOff.push(`app shell rail: the page starts at ${folded.inset[4]} px, not 8 + 68 + 8`)
    }
    // One row pins under the top bar: scrolled halfway, count the full-width rows stuck to the page's scroll.
    const stuckRows = u.startsWith("/preview/")
      ? await p.evaluate(async () => {
          const room = document.documentElement.scrollHeight - innerHeight
          if (room < 200) return []
          scrollTo({ top: room / 2, behavior: "instant" })
          await new Promise((r) => setTimeout(r, 300))
          /** @type {Element[]} */
          const rows = []
          for (const e of document.body.querySelectorAll("*")) {
            const s = getComputedStyle(e)
            if (s.position !== "sticky" && s.position !== "fixed") continue
            const r = e.getBoundingClientRect()
            if (r.width < innerWidth * 0.4 || r.height === 0 || r.top > innerHeight / 3 || s.visibility === "hidden")
              continue
            if (s.position === "sticky" && Math.abs(r.top - (parseFloat(s.top) || 0)) > 1.5) continue
            let inner = false
            for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) {
              const o = getComputedStyle(a).overflowY
              if (/auto|scroll|overlay/.test(o) && a.scrollHeight > a.clientHeight + 1) inner = true
            }
            if (inner || rows.some((x) => x.contains(e) || e.contains(x))) continue
            rows.push(e)
          }
          scrollTo({ top: 0, behavior: "instant" })
          return rows.map(
            (e) =>
              (e.getAttribute("data-slot") || e.tagName.toLowerCase()) +
              " ." +
              String(e.getAttribute("class") || "")
                .split(/\s+/)
                .slice(0, 5)
                .join("."),
          )
        })
      : []
    // The bar itself is one of them; more than two is a second pinned row.
    const pins = stuckRows.length > 2 ? [stuckRows.join(" + ")] : []
    for (const [map, list] of /** @type {const} */ ([
      [rows, look.toolbar],
      [nested, look.edges],
      [small, look.tiny],
      [inset, look.inherit],
      [pinned, pins],
      [joined, look.joined],
    ]))
      for (const k of list) {
        const at = map.get(k) || []
        if (at.length < 3 && !at.includes(u)) at.push(u)
        map.set(k, at)
      }
  }
  console.log("pages checked", n, "distinct issues", found.size, "square corners", square.size)
  for (const [k, at] of square)
    console.log(`square corners (round them, or see /docs/foundations/radius#square)\n   ${k}\n   e.g. ${at.join(" ")}`)
  for (const v of found.values())
    console.log(
      `inner r${v.ri} in outer r${v.ro}, gap ${v.gap} → inner should be ≤ ${v.want}\n   ${v.inner}\n   in ${v.outer}\n   e.g. ${v.pages.join(" ")}`,
    )
  await b.close()
  for (const [k, at] of rows)
    console.log(`toolbar of two heights (every control --h-md beside a field)\n   ${k}\n   e.g. ${at.join(" ")}`)
  for (const [k, at] of nested)
    console.log(
      `edge inside an edge (fill the field, or set the part apart by a hairline)\n   ${k}\n   e.g. ${at.join(" ")}`,
    )
  for (const [k, at] of small)
    console.log(`small control not r4 (24 px or smaller is rounded-2xs)\n   ${k}\n   e.g. ${at.join(" ")}`)
  for (const [k, at] of inset)
    console.log(`inherited radius on an inset child (it needs outer - inset)\n   ${k}\n   e.g. ${at.join(" ")}`)
  for (const [k, at] of pinned)
    console.log(`more than one row pinned under the top bar\n   ${k}\n   e.g. ${at.join(" ")}`)
  for (const [k, at] of joined)
    console.log(
      `buttons butted together (put them in one track, 4 px apart: ButtonGroup)\n   ${k}\n   e.g. ${at.join(" ")}`,
    )
  for (const [u, l] of moving)
    console.log(`moves under reduced motion (opacity only, loops stop: Motion)\n   ${u}\n   ${l.join(", ")}`)
  for (const m of shellOff) console.log(m)
  console.log(
    "toolbars",
    rows.size,
    "nested edges",
    nested.size,
    "small",
    small.size,
    "inset",
    inset.size,
    "pinned",
    pinned.size,
    "joined",
    joined.size,
    "moving",
    moving.size,
  )
  if (stuck.length) console.log(`examples that never drew, so went unmeasured: ${stuck.join(" ")}`)
  process.exit(
    found.size ||
      square.size ||
      rows.size ||
      nested.size ||
      small.size ||
      inset.size ||
      pinned.size ||
      joined.size ||
      moving.size ||
      shellOff.length ||
      stuck.length
      ? 1
      : 0,
  )
})()
