// Exports the theme as W3C Design Tokens (DTCG) for Figma, Tokens Studio, Style Dictionary and native apps; the CSS
// theme stays the source. Served at /tokens/…: core.tokens.json (the same in every mode), color.{light,dark}.tokens.json
// (same names, so tools treat them as modes), and color.{light,dark}-hc.tokens.json under data-contrast="more".
//
//   node scripts/tokens.mjs          CI: fails if public/tokens/*.json are out of date
//   node scripts/tokens.mjs --write  regenerate them
import { mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { unbrand } from "./brand.mjs"

const WRITE = process.argv.includes("--write")
const OUT = "public/tokens"
const css = readFileSync("registry/syncrobotic/styles/syncrobotic-theme.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "")

/**
 * @param {string} selector
 * @returns {Record<string, string>}
 */
function block(selector) {
  const start = css.indexOf(`${selector} {`)
  if (start < 0) throw new Error(`No ${selector} block in the theme`)
  let depth = 0
  let end = start
  for (let i = css.indexOf("{", start); i < css.length; i++) {
    if (css[i] === "{") depth++
    else if (css[i] === "}" && --depth === 0) {
      end = i
      break
    }
  }
  return Object.fromEntries(
    [...css.slice(start, end).matchAll(/--([\w-]+):\s*([^;]+);/g)].map((m) => [m[1], unbrand(m[2].trim())]),
  )
}

const light = block(":root")
const dark = block(".dark")
const lightHc = block('[data-contrast="more"]')
const darkHc = block('[data-contrast="more"] .dark')
const theme = block("@theme")

// ---------- value conversion ----------
/** @param {number} n */
const hex2 = (n) => Math.round(n).toString(16).padStart(2, "0")
/** @param {string} v */
function color(v) {
  if (/^#[0-9a-f]{6}$/i.test(v)) return v.toLowerCase()
  const m = v.match(/^rgb\((\d+)\s+(\d+)\s+(\d+)\s*\/\s*([\d.]+)\)$/)
  if (m) return `#${hex2(+m[1])}${hex2(+m[2])}${hex2(+m[3])}${hex2(+m[4] * 255)}`
  throw new Error(`Unsupported colour ${v}`)
}
/** @param {string} v @returns {string} */
function px(v) {
  // calc(var(--a) ± 0.5rem …) resolves against :root, so every dimension ships as a plain px value
  const m = v.match(/^calc\((.+)\)$/)
  if (m) {
    const terms = m[1].replace(/var\(--([\w-]+)\)/g, (_, k) => px(light[k])).split(/\s+([+-])\s+/)
    let sum = parseFloat(terms[0])
    for (let i = 1; i < terms.length; i += 2) sum += (terms[i] === "-" ? -1 : 1) * parseFloat(px(terms[i + 1]))
    return `${sum}px`
  }
  return v.endsWith("rem") ? `${parseFloat(v) * 16}px` : v
}
/** @param {string} v */
function shadow(v) {
  const m = v.match(/^(-?[\d.]+)(?:px)?\s+(-?[\d.]+)px\s+([\d.]+)px\s+(rgb\([^)]+\))$/)
  if (!m) throw new Error(`Unsupported shadow ${v}`)
  return { color: color(m[4]), offsetX: `${m[1]}px`, offsetY: `${m[2]}px`, blur: `${m[3]}px`, spread: "0px" }
}

// ---------- colour sets ----------
const colorNames = Object.keys(light).filter((k) => /^#|^rgb|^var\(--/.test(light[k]) && !k.startsWith("shadow"))
/** @param {Record<string, string>} values */
function colorSet(values) {
  /** @type {Record<string, { $type: string; $value: string }>} */
  const color_ = {}
  for (const k of colorNames) {
    const v = values[k]
    const ref = v.match(/^var\(--([\w-]+)\)$/)
    color_[k] = { $type: "color", $value: ref ? `{color.${ref[1]}}` : color(v) }
  }
  return {
    color: color_,
    shadow: {
      float: { $type: "shadow", $value: shadow(values["shadow-float"]) },
      overlay: { $type: "shadow", $value: shadow(values["shadow-overlay"]) },
    },
  }
}

// ---------- core ----------
/**
 * @param {Record<string, string>} src
 * @param {string} prefix
 */
const pick = (src, prefix) => Object.entries(src).filter(([k]) => k.startsWith(prefix))
const core = {
  radius: Object.fromEntries(
    pick(theme, "radius-").map(([k, v]) => [k.slice(7), { $type: "dimension", $value: px(v) }]),
  ),
  spacing: {
    ...Object.fromEntries([1, 2, 3, 4, 6, 8].map((n) => [n, { $type: "dimension", $value: `${n * 4}px` }])),
    section: { $type: "dimension", $value: px(light["space-section"]) },
    "section-sm": { $type: "dimension", $value: px(light["space-section-sm"]) },
  },
  height: Object.fromEntries(pick(light, "h-").map(([k, v]) => [k.slice(2), { $type: "dimension", $value: px(v) }])),
  tray: {
    padding: { $type: "dimension", $value: px(light["tray-pad"]) },
    gap: { $type: "dimension", $value: px(light["tray-gap"]) },
  },
  font: {
    family: {
      sans: { $type: "fontFamily", $value: theme["font-sans"].split(",").map((s) => s.trim().replace(/^"|"$/g, "")) },
    },
    weight: Object.fromEntries(
      pick(theme, "font-weight-").map(([k, v]) => [k.slice(12), { $type: "fontWeight", $value: Number(v) }]),
    ),
    size: Object.fromEntries(
      pick(theme, "text-")
        .filter(([k]) => !k.includes("--"))
        .map(([k, v]) => [k.slice(5), { $type: "dimension", $value: px(v) }]),
    ),
    lineHeight: Object.fromEntries(
      pick(theme, "text-")
        .filter(([k]) => k.endsWith("--line-height"))
        .map(([k, v]) => [k.slice(5, -13), { $type: "dimension", $value: px(v) }]),
    ),
  },
  motion: {
    duration: Object.fromEntries(
      pick(light, "motion-").map(([k, v]) => [k.slice(7), { $type: "duration", $value: v }]),
    ),
    easing: {
      standard: {
        $type: "cubicBezier",
        $value: /** @type {RegExpMatchArray} */ (theme["ease-standard"].match(/[\d.]+/g)).map(Number),
      },
      exit: {
        $type: "cubicBezier",
        $value: /** @type {RegExpMatchArray} */ (theme["ease-exit"].match(/[\d.]+/g)).map(Number),
      },
    },
  },
}

const files = {
  "core.tokens.json": core,
  "color.light.tokens.json": colorSet(light),
  "color.dark.tokens.json": colorSet({ ...light, ...dark }),
  "color.light-hc.tokens.json": colorSet({ ...light, ...lightHc }),
  "color.dark-hc.tokens.json": colorSet({ ...light, ...dark, ...darkHc }),
}

let stale = 0
mkdirSync(OUT, { recursive: true })
for (const [name, data] of Object.entries(files)) {
  const text =
    JSON.stringify(
      { $description: "SYNCROBOTIC design tokens. Generated from syncrobotic-theme.css; do not edit.", ...data },
      null,
      2,
    ) + "\n"
  const path = `${OUT}/${name}`
  let current = ""
  try {
    current = readFileSync(path, "utf8")
  } catch {}
  if (current === text) continue
  if (WRITE) writeFileSync(path, text)
  else {
    console.error(`${path} is out of date with the theme. Run npm run tokens`)
    stale++
  }
}
if (stale) process.exit(1)
console.log(WRITE ? `Tokens written to ${OUT}` : "Tokens up to date")
