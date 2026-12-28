// Fails CI on the design rules CONTRIBUTING.md lists under lint:rules, numbered there: focus, batteries, text views of
// charts, graphs and maps, timers; in the kit also blue, shadows, ⋯ menus, scroll entrances, counts, white and black, the
// stop's red, the focus ring's colour, disabled opacity, vibration, green, a hand-written k, control heights by number and
// exit curves, a chart's series and a stack's gaps. A fill alone is not a focus (bg-accent: 1.2:1). Escapes: `focus-ring:`, `timer-ok:` within three lines
// above; `more-ok:`, `in-view-ok:`, `count-ok:`, `height-ok:` on the line above.
// Field-edge contrast is a number, so it is a unit test (tests/unit/rules.test.ts).
//   node scripts/check-rules.mjs [dirs…]   default: registry site app stories
import { globSync, readFileSync } from "node:fs"

const ROOTS = process.argv.slice(2).length ? process.argv.slice(2) : ["registry", "site", "app", "stories"]
/** @type {(dir: string) => string[]} */
const walk = (dir) => globSync(`${dir}/**/*.{tsx,ts}`)

let bad = 0
/**
 * @param {string} file
 * @param {number} line
 * @param {string} msg
 */
const fail = (file, line, msg) => {
  console.error(`${file}:${line}  ${msg}`)
  bad++
}

// A focus style that shows: an outline, ring, border, underline or shadow under a focus or highlight state, or a wrapper
// that draws one. A fill alone (focus:bg-accent, data-[highlighted]:bg-accent) does not count.
const STATE =
  /(?:^|:)(?:focus-visible|focus|focus-within|data-\[highlighted\]|data-highlighted|aria-selected|data-\[selected=true\])(?::|$)/
const WRAPPER = /(?:^|:)(?:has-focus-visible|has-\[[^\]]*focus-visible[^\]]*\])(?::|$)/
const DRAWS = /^-?(?:outline-(?!none$|hidden$|offset)|outline$|ring(?:-|$)|border(?:-|$)|underline|decoration-|shadow)/
// Splits a class at its last colon outside brackets: variants, then the utility.
/**
 * @param {string} token
 * @returns {[string, string]}
 */
const split = (token) => {
  let depth = 0
  for (let i = token.length - 1; i >= 0; i--) {
    const c = token[i]
    if (c === "]") depth++
    else if (c === "[") depth--
    else if (c === ":" && depth === 0) return [token.slice(0, i), token.slice(i + 1)]
  }
  return ["", token]
}
/** @param {string} text */
export const showsFocus = (text) =>
  text
    .split(/[\s"'`,{}]+/)
    .filter(Boolean)
    .some((token) => {
      const [variants, utility] = split(token)
      if (!variants) return false
      if (WRAPPER.test(variants)) return true
      return STATE.test(variants) && DRAWS.test(utility.replace(/^!/, ""))
    })
const OUTLINE_VARIANT = /focus-visible:outline-(?:\d|offset|ring|\[)/
// Blue (info) is a process someone waits on (a progress bar, a running stage, a route being driven, a status glyph
// that is waiting) or a message's info tone (Alert, Banner). A new file that is one of these joins the list.
const BLUE = /(?<![\w-])(?:text|bg|ring|border|fill|stroke|outline|decoration|divide|from|via|to|accent|caret)-info\b/
const BLUE_OK = [
  "ui/alert.tsx",
  "ui/banner.tsx",
  "ui/progress.tsx",
  "ui/route-progress.tsx",
  "shell/status-glyph.tsx",
  "blocks/mission-schedule.tsx",
  "ui/geo-map.tsx",
  "ui/robot-map.tsx",
]

// The emergency stop: the one place solid red, and white on it, are drawn.
const STOP_OK = ["shell/stop-button.tsx", "shell/slide-to-release.tsx"]
// Green: a confirmation that comes and goes (a toast), and Document Editor's highlighter, a colour the writer picks.
const GREEN_OK = ["ui/toast.tsx", "blocks/document-editor.tsx"]

for (const file of ROOTS.flatMap(walk)) {
  const src = readFileSync(file, "utf8")
  const lines = src.split("\n")

  lines.forEach((line, i) => {
    const n = i + 1
    // 1 and 2: focus
    for (const m of line.matchAll(/(["'`])((?:(?!\1).)*\boutline-none\b(?:(?!\1).)*)\1/g)) {
      const cls = m[2]
      if (
        /\bfocus-visible:outline-none\b/.test(cls) &&
        !/\boutline-none\b(?<!focus-visible:outline-none)/.test(cls.replace(/focus-visible:outline-none/g, ""))
      )
        continue
      if (OUTLINE_VARIANT.test(cls) && !/focus-visible:outline-solid/.test(cls)) {
        fail(
          file,
          n,
          "`outline-none` cancels `focus-visible:outline-*` in Tailwind 4, so no ring draws. Drop `outline-none`.",
        )
        continue
      }
      // A class list split over several strings in cn(…): look at its neighbours too.
      // Only lines that are themselves class strings (each starts with a quote), not a neighbouring element.
      /**
       * @param {number} from
       * @param {number} step
       */
      const strings = (from, step) => {
        /** @type {string[]} */
        const out = []
        for (let j = from; j >= 0 && j < lines.length && Math.abs(j - i) <= 3; j += step) {
          if (!/^\s*["'`]/.test(lines[j])) break
          out.push(lines[j])
        }
        return out
      }
      const near = [line, ...strings(i - 1, -1), ...strings(i + 1, 1)].join("\n")
      // From three lines above the element's opening tag, which may start lines before its className.
      let tag = i
      while (tag > 0 && i - tag < 12 && !/<[A-Za-z]/.test(lines[tag] ?? "")) tag--
      const above = lines.slice(Math.max(0, tag - 3), i + 1).join("\n")
      if (!showsFocus(near) && !/focus-ring:/.test(above))
        fail(
          file,
          n,
          "`outline-none` with no visible focus in its place. Add one, or a `// focus-ring:` comment saying where focus shows.",
        )
    }

    // 7: timers kept
    if (file.includes("registry/syncrobotic/") && /(?<![\w.])(?:window\.)?setTimeout\(/.test(line)) {
      const kept =
        /(?:=|return|\()\s*(?:window\.)?setTimeout\(/.test(line) &&
        !/(?:=>|\(\))\s*(?:window\.)?setTimeout\(/.test(line)
      if (!kept && !/new Promise/.test(line) && !/timer-ok:/.test(lines.slice(Math.max(0, i - 3), i + 1).join("\n")))
        fail(
          file,
          n,
          "a timer whose handle is thrown away cannot be cleared on unmount: store it (`ref.current = setTimeout(…)`) and clear it in the effect's cleanup",
        )
    }

    // 3: battery thresholds
    const batteryLine = /battery/i.test(line)
    if (batteryLine) {
      for (const m of line.matchAll(/\bbattery\w*\s*(?:<|<=)\s*(\d+)/gi))
        if (m[1] !== "15") fail(file, n, `battery warns below 15 %, not ${m[1]}`)
      if (/<Meter\b/.test(line) || /label:\s*["'][^"']*battery/i.test(line)) {
        const low = line.match(/\blow[=:]\s*\{?\s*(\d+)/)
        if (low && low[1] !== "15") fail(file, n, `a battery Meter takes low 15, not ${low[1]}`)
        if (/\bcritical[=:]/.test(line)) fail(file, n, "a battery never turns danger: no `critical` on a battery Meter")
      }
    }
  })

  if (file.startsWith("registry/syncrobotic/") && !/-demo\.tsx$/.test(file)) {
    lines.forEach((line, i) => {
      // 8: blue is a process someone waits on, or a message's info tone, nowhere else.
      if (!BLUE_OK.some((f) => file.endsWith(f)) && BLUE.test(line))
        fail(
          file,
          i + 1,
          "blue (info) is for a process someone waits on or a message's info tone (design language, Colour); add the file to BLUE_OK only if it is one",
        )
      // 9: a shadow is a float's or an overlay's, never a surface's.
      for (const m of line.matchAll(/(?<![\w-])shadow-([\w-]+|\[[^\]]*\])/g))
        if (!["float", "overlay", "none"].includes(m[1]))
          fail(
            file,
            i + 1,
            `\`shadow-${m[1]}\`: only shadow-float and shadow-overlay exist (design language, Elevation)`,
          )
      const above = (/** @type {string} */ tag) => new RegExp(`${tag}: \\S`).test(lines[i - 1] ?? "")
      // 11: entering on scroll is for marketing pages; a product screen is there when it loads.
      if (
        !/\/marketing-[^/]*$/.test(file) &&
        /new IntersectionObserver\b|\b(?:animation|view)-timeline\b|\bwhileInView\b|\buseInView\b/.test(line) &&
        !above("in-view-ok")
      )
        fail(
          file,
          i + 1,
          "only marketing pages act on scrolling into view (design language, Motion); an `in-view-ok:` comment above says why this is not an entrance",
        )
      // 12: a count shown is the server's total; a page's length undercounts.
      if (/\b(?:count|total)=\{[^}]*\.length\}/.test(line) && !above("count-ok"))
        fail(
          file,
          i + 1,
          "a count is the server's `total`, not a list's length (design language, Permissions and data states); a `count-ok:` comment above says why this list is all of it",
        )
      const stop = STOP_OK.some((f) => file.endsWith(f))
      // 13: white and black are not tokens: --thumb, --letterbox, --float and the rest say what they are for.
      if (!stop && /(?<![\w-])(?:bg|text|border|ring|fill|stroke|outline|from|via|to)-(?:white|black)\b/.test(line))
        fail(
          file,
          i + 1,
          "no white or black: use the token for the job (--thumb, --letterbox, --float; design language, Colour)",
        )
      // 14: solid red is the emergency stop only.
      if ((!stop && /(?<![\w-])bg-stop(?:-deep)?\b/.test(line)) || /(?<![\w-])bg-destructive\b/.test(line))
        fail(
          file,
          i + 1,
          'solid red is the emergency stop only; a destructive action is tone="danger" (design language, Colour)',
        )
      // 15: the focus ring is --ring, so focus never looks like a status.
      for (const m of line.matchAll(/\bfocus(?:-visible)?:(?:ring|outline)-([a-z][\w-]*)/g))
        if (!/^(?:ring|offset-\d+|none|solid|dashed|inset|hidden)$/.test(m[1]))
          fail(file, i + 1, `\`${m[0]}\`: the focus ring is \`ring\` (design language, Colour)`)
      // 16: disabled words stay readable: a muted fill or text-disabled, never opacity.
      for (const m of line.matchAll(
        /\b(?:disabled|aria-disabled|data-disabled|group-disabled|peer-disabled)[\w\-[\]=/]*:opacity-(\d+)/g,
      ))
        if (m[1] !== "100")
          fail(
            file,
            i + 1,
            "never opacity on a disabled control: bg-muted text-muted-foreground or text-disabled (design language, Colour)",
          )
      // 17: one vibration pattern per safety moment, through feedback().
      if (!file.endsWith("lib/feedback.ts") && /\bnavigator\.vibrate\b/.test(line))
        fail(file, i + 1, "vibrate through feedback(name), never navigator.vibrate (design language, Touch and sound)")
      // 18: green is a confirmation that comes and goes, never a state.
      if (
        !GREEN_OK.some((f) => file.endsWith(f)) &&
        /(?<![\w-])(?:bg|text|ring|border|fill|stroke|outline|from|via|to)-success\b/.test(line)
      )
        fail(file, i + 1, "green only in a toast: a state is grey or the status it is (design language, Colour)")
      // 19: numbers go through formatCount and formatNumber, which abbreviate by locale.
      if (/\$\{[^}]*\}[kK]\b|\+\s*["'`][kK]["'`]/.test(line))
        fail(file, i + 1, "no hand-written k: formatCount(n, { compact: true }) (design language, Type)")
      // 20: a control's height is a token (--h-sm, --h-md, --h-lg), never a number.
      if (/(?<![\w-])(?:min-|max-)?h-(?:9|10|11)(?![\w./-])/.test(line) && !above("height-ok"))
        fail(
          file,
          i + 1,
          "a control's height is a token, h-(--h-sm|md|lg); a `height-ok:` comment above says why not (design language, Spacing)",
        )
      // 21: leaving takes the exit curve.
      if (/(?:closed|leave|exit)[\w\-[\]=]*:ease-\(--ease-standard\)/.test(line))
        fail(file, i + 1, "an exit takes ease-(--ease-exit), not the standard curve (design language, Motion)")
    })
    // 10: a ⋯ menu is DropdownMenuMoreTrigger, not an Ellipsis icon in a hand-made trigger.
    if (!file.endsWith("ui/dropdown-menu.tsx"))
      for (const m of src.matchAll(/<DropdownMenuTrigger\b[\s\S]*?<\/DropdownMenuTrigger>/g))
        // A `more-ok: <why>` comment on the line above the trigger marks a deliberate exception.
        if (
          /\bEllipsis(?:Vertical)?\b|\bMore(?:Horizontal|Vertical)\b/.test(m[0]) &&
          !/more-ok: \S[^\n]*\n[ \t]*$/.test(src.slice(0, m.index))
        )
          fail(
            file,
            src.slice(0, m.index).split("\n").length,
            "a ⋯ menu is DropdownMenuMoreTrigger (design language, one part per repeated look)",
          )
  }

  // 4: chart blocks
  if (
    file.includes("registry/syncrobotic/blocks/") &&
    /<ChartContainer\b/.test(src) &&
    !/<ChartTable\b|<Table\b/.test(src)
  )
    fail(file, 1, "a chart block needs a table view: a Chart / Table switch with ChartTable (see bar-chart-missions)")

  // 5: graph blocks
  if (file.includes("registry/syncrobotic/blocks/") && /<Graph\b/.test(src) && !/<GraphList\b/.test(src))
    fail(file, 1, "a graph block needs a text view: a Graph / List switch with GraphList (see the graph stories)")

  // 6: map blocks. `<RobotMap\b` would also match RobotMapList, so the tag must end there.
  if (file.includes("registry/syncrobotic/blocks/") && /<RobotMap[\s/>]/.test(src) && !/<RobotMapList\b/.test(src))
    fail(
      file,
      1,
      "a map block needs a text view: RobotMapList beside the map, or in a Robots sheet (see map-workspace)",
    )
  if (file.includes("registry/syncrobotic/blocks/") && /<GeoMap[\s/>]/.test(src) && !/<GeoMapList\b/.test(src))
    fail(
      file,
      1,
      "a map block needs a text view: GeoMapList beside the map, or in a Robots sheet (see the geo-map stories)",
    )

  // 22: a chart is graphite and one accent, three series and Other at most; the baseline (5) is not a series.
  for (const m of src.matchAll(/\}\s*satisfies ChartConfig\b/g)) {
    let depth = 0
    let start = m.index
    for (; start >= 0; start--) {
      if (src[start] === "}") depth++
      else if (src[start] === "{" && --depth === 0) break
    }
    const colours = [...src.slice(start + 1, m.index).matchAll(/:\s*\{[^{}]*\bcolor:\s*(\d)/g)].map((c) => c[1])
    const line = src.slice(0, start).split("\n").length
    if (colours.filter((c) => c !== "5").length > 4)
      fail(file, line, "a chart shows three series and Other at most: fold the rest into Other (--chart-4) or split it")
    if (colours.filter((c) => c === "1").length > 1)
      fail(file, line, "a chart has one accent (--chart-1): the other series are graphite (2, 3) and Other (4)")
  }

  // 23: a stack's parts are set apart by a 2 px gap in the card colour, so neighbours never merge. Grouped bars get theirs
  // from ChartContainer (barGap). A stacked series is a <Bar> or <Area> with stackId, or an object of its props.
  const STACK_GAP =
    "a stacked series is set apart by a 2 px gap: stroke var(--card), strokeWidth 2 (see bar-chart-stacked)"
  for (const m of src.matchAll(/<(?:Bar|Area)\b[^>]*\bstackId=[^>]*>/g))
    if (!/\bstroke="var\(--card\)"/.test(m[0]) || !/\bstrokeWidth=\{2\}/.test(m[0]))
      fail(file, src.slice(0, m.index).split("\n").length, STACK_GAP)
  for (const m of src.matchAll(/\bstackId:/g)) {
    // The object around it, braces balanced: a template's ${…} inside does not end it.
    let open = m.index
    for (let depth = 0; open >= 0; open--)
      if (src[open] === "}") depth++
      else if (src[open] === "{" && depth-- === 0) break
    let end = open
    for (let depth = 0; end < src.length; end++)
      if (src[end] === "{") depth++
      else if (src[end] === "}" && --depth === 0) break
    const props = src.slice(open, end + 1)
    if (!/\bstroke: "var\(--card\)"/.test(props) || !/\bstrokeWidth: 2\b/.test(props))
      fail(file, src.slice(0, m.index).split("\n").length, STACK_GAP)
  }
}

if (bad) {
  console.error(`\n${bad} rule problem(s)`)
  process.exit(1)
}
console.log("Rules check passed")
