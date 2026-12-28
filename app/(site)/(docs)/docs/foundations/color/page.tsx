import * as React from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { CircleAlert } from "lucide-react"
import { InlineStatus } from "@/registry/syncrobotic/shell/status-eyebrow"
import { Badge, ResultBadge } from "@/registry/syncrobotic/ui/badge"
import { Button } from "@/registry/syncrobotic/ui/button"
import { Code, DocHeader, DoDont, Pager, Section, Specimen, Swatch, TokenTable } from "@/site/doc"
import { metaFor, neighbours } from "@/site/foundations"
import { separation } from "@/site/palette-check"
import { Inline, textLink } from "@/site/prose"
import { limeAmber, toneToStatus } from "@/site/status-mapping"
import { color, contrast } from "@/site/theme-tokens"

export const metadata: Metadata = metaFor("color")

const fmt = (r: number | null) => (r ? `${r.toFixed(1)}:1` : "—")

const neutrals = ["background", "card", "secondary", "border", "muted-foreground", "foreground"]
const tones = [
  {
    t: "info",
    means: "A process someone is waiting on: progress, a running stage, a command being sent. Never a state.",
  },
  { t: "success", means: "Just done: a confirmation that comes and goes (a toast). A calm state stays grey." },
  { t: "warning", means: "Needs attention soon: low battery, a degraded sensor." },
  { t: "danger", means: "Needs someone now: stopped, failed." },
  { t: "neutral", means: "Offline, inactive: grey, with its shape and its word." },
]
const groups: { title: string; tokens: string[]; use: Record<string, string> }[] = [
  {
    title: "Surface and text",
    tokens: [
      "background",
      "card",
      "popover",
      "secondary",
      "muted",
      "accent",
      "track",
      "thumb",
      "border",
      "input",
      "foreground",
      "muted-foreground",
      "disabled",
    ],
    use: {
      background:
        "Page only. Never fill a control with it: a field on a card or sheet is filled muted with no edge (`on-surface:`), or it reads as a hole",
      card: "Cards, list groups, app-shell panels",
      popover:
        "Menus, dialogs. In dark one step above the card, so an overlay is told apart by its fill, not only a shadow",
      secondary: "Secondary buttons",
      muted:
        "The quiet fill: table headers, a segmented control's track, icon and code tiles, the fields on a card or sheet, disabled fields and filled buttons, and the current page in navigation (with weight). Words on it stay foreground or secondary text",
      accent:
        "Hover: menu items, ghost buttons, table rows, navigation; also a selected row's fill (with the ink bar). One step darker than muted, so hovering another page never looks like the current one",
      track:
        "The empty part of a slider, progress, meter or ring; skeleton bones, avatars without a picture, grips: 1.5:1 on the card and the page, so the shape reads",
      thumb:
        "The knob you drag: a slider's thumb, a switch's knob while it is off. White in every mode, with an edge, so it reads on the track and on the filled part",
      border: "Dividers, outlines",
      input:
        "The edge of anything you tick, and of a field on the page: checkboxes, radios, a switch that is off. 3:1, since the edge is all that shows the control. A field on a card is filled instead",
      foreground: "Body text",
      "muted-foreground": "Secondary text",
      disabled:
        "Disabled text on text-only and outlined controls (outline and danger buttons keep their outline): 3:1 on the page, a card and a muted track, lighter than secondary text",
    },
  },
  {
    title: "Emphasis (brand: a product may swap these, and chart-1 with its foreground)",
    tokens: ["primary", "primary-foreground", "ring"],
    use: {
      primary: "Primary action, selected. A fill or an edge, never text on a surface",
      "primary-foreground": "Text on primary",
      ring: "Focus ring: the foreground colour, so focus never looks like a status",
    },
  },
  {
    title: "Status (pairs)",
    tokens: tones.flatMap(({ t }) => (t === "warning" ? [t, `${t}-subtle`, "warning-mark"] : [t, `${t}-subtle`])),
    use: {
      ...Object.fromEntries(
        tones.flatMap(({ t, means }) => [
          [t, means],
          [`${t}-subtle`, `Tint behind ${t}`],
        ]),
      ),
      "warning-mark":
        "A warning drawn as a small fill, never text: a bar segment, a dot. Lighter than warning, so beside success it differs in lightness, not only hue. Small marks take success, warning-mark, danger and info, and track for none; each still has a name or tooltip",
    },
  },
  {
    title: "Emergency stop",
    tokens: ["stop", "stop-deep"],
    use: {
      stop: "Emergency stop only",
      "stop-deep":
        "A stop that holds: Slide to release behind a stopped robot, and a stop sent over Bluetooth with its tag",
    },
  },
  {
    title: "Map, media and overlays",
    tokens: ["map", "map-point", "float", "edge", "scrim", "letterbox"],
    use: {
      map: "Map surface",
      "map-point": "Point cloud",
      float: "Trays over the map",
      edge: "Tray outline",
      scrim: "Behind dialogs and sheets, and under words and controls over a picture",
      letterbox:
        "The bars around a picture that does not fill its frame (video, camera, image viewers): the dark page colour in both themes, black in high contrast",
    },
  },
  {
    title: "Ink on chart colours",
    tokens: [1, 2, 3, 4, 5].map((n) => `chart-${n}-foreground`),
    use: Object.fromEntries(
      [1, 2, 3, 4, 5].map((n) => [
        `chart-${n}-foreground`,
        `Words and numbers on --chart-${n} (a value inside a bar, a filled legend chip): ${fmt(contrast(`chart-${n}-foreground`, `chart-${n}`, "light"))} light, ${fmt(contrast(`chart-${n}-foreground`, `chart-${n}`, "dark"))} dark, 4.5:1 or more in high contrast too`,
      ]),
    ),
  },
]

const utility = (t: string) =>
  t.endsWith("foreground")
    ? `text-${t}`
    : t === "disabled"
      ? "text-disabled"
      : t === "border" || t === "input"
        ? `border-${t}`
        : t === "ring" || t === "edge"
          ? `ring-${t}`
          : `bg-${t}`

export default function ColorPage() {
  return (
    <article>
      <DocHeader
        title="Colour"
        lead="Colours are named for what they mean, not what they look like. Components never use a raw value; they use a semantic token, and the token resolves per mode."
      />

      <Section id="model" title="How colour is defined" lead="Three layers. Only the last one appears in product code.">
        <Specimen>
          <div className="grid gap-4 text-sm sm:grid-cols-3">
            {[
              { k: "1 · Value", v: color("info").dark, d: "A literal colour. Lives only in the theme file." },
              { k: "2 · Semantic token", v: "--info", d: "A meaning, resolved per mode in :root and .dark." },
              { k: "3 · Utility", v: "text-info", d: "What components write. Tailwind maps it to the token." },
            ].map((s) => (
              <div key={s.k} className="flex flex-col gap-2 rounded-sm bg-card p-4 ring-1 ring-border">
                <span className="text-xs text-muted-foreground">{s.k}</span>
                <span className="font-mono text-base">{s.v}</span>
                <span className="text-muted-foreground">{s.d}</span>
              </div>
            ))}
          </div>
        </Specimen>
      </Section>

      <Section
        id="neutrals"
        title="Neutrals carry the interface"
        lead="Most of every screen is these six. Primary is neutral too: white in dark mode, black in light mode, unless a product sets its brand."
      >
        {/* A mosaic: swatches 4 px in and 4 px apart, each rounded, so none has a square corner (Radius). */}
        <div className="grid grid-cols-2 gap-1 rounded-md border border-border bg-card p-1 sm:grid-cols-6">
          {neutrals.map((t) => (
            <div key={t} className="flex flex-col">
              <div
                className="h-24 rounded-2xs ring-1 ring-border ring-inset dark:hidden"
                style={{ background: color(t).light }}
              />
              <div
                className="hidden h-24 rounded-2xs ring-1 ring-border ring-inset dark:block"
                style={{ background: color(t).dark }}
              />
              <div className="flex flex-1 flex-col gap-0.5 p-3">
                <span className="font-mono text-xs">
                  {/* Breaks after a hyphen if it must: --muted-|foreground, never --muted-foregrou|nd. */}
                  --
                  {t.split("-").map((w, i) => (
                    <React.Fragment key={i}>
                      {i > 0 && (
                        <>
                          -<wbr />
                        </>
                      )}
                      {w}
                    </React.Fragment>
                  ))}
                </span>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section
        id="abnormal"
        title="Colour is for what is abnormal"
        lead="A fleet that is fine should look calm. Every state, busy or idle, is shape and neutral text; only warning, danger and the stop carry colour, so the one robot that needs you is the one you see."
      >
        <DoDont
          good={{
            visual: (
              <ul className="flex w-56 flex-col gap-2 text-sm">
                <li className="flex justify-between">
                  7F3A <InlineStatus status="active">Patrolling</InlineStatus>
                </li>
                <li className="flex justify-between">
                  2B10 <InlineStatus status="normal">Docked</InlineStatus>
                </li>
                <li className="flex justify-between">
                  9C44 <InlineStatus status="warning">Needs attention</InlineStatus>
                </li>
                <li className="flex justify-between">
                  8F15 <InlineStatus status="normal">Docked</InlineStatus>
                </li>
              </ul>
            ),
            text: "Neutral for normal; colour only on the robot that needs attention.",
          }}
          bad={{
            visual: (
              <ul className="flex w-56 flex-col gap-2 text-sm">
                <li className="flex justify-between">
                  7F3A <span className="text-info">● Patrolling</span>
                </li>
                <li className="flex justify-between">
                  2B10 <span className="text-success">○ Docked</span>
                </li>
                <li className="flex justify-between">
                  9C44 <span className="text-warning">▲ Needs attention</span>
                </li>
                <li className="flex justify-between">
                  8F15 <span className="text-success">○ Docked</span>
                </li>
              </ul>
            ),
            text: "Every row coloured: the problem has to compete with three robots that are fine.",
          }}
        />
      </Section>

      <Section
        id="healthy-is-grey"
        title="Decision: healthy is grey"
        lead="A calm state (online, active, approved) is its shape and word in grey; colour is only for warning, danger and the stop, and green only confirms what just happened. This holds in every product, whatever its brand."
      >
        <p className="max-w-3xl text-base">
          <Inline
            text={`Evidence: a six-tone scheme with lime for healthy and amber for degraded (the LocalMind Portal's \`status-tone.ts\`) puts the two at ΔE ${limeAmber.dot.normal.toFixed(1)} to normal eyes but ΔE ${limeAmber.dot.cvd.toFixed(1)} to red-green colour-blind eyes as dots, and ${limeAmber.text.cvd.toFixed(1)} as text: about one man in twelve cannot tell a healthy device from a degraded one. The Portal measured the same ΔE 1.5 and draws healthy as grey in its check-in plot. The kit's warning and danger stay ΔE ${separation(color("warning").light, color("danger").light).cvd.toFixed(1)} apart under the same test.`}
          />
        </p>
        <TokenTable
          head={["Was", "Used for", "In the kit"]}
          rows={toneToStatus.map((r) => [r.tone, r.usedFor, r.kit].map((c) => <Inline key={c} text={c} />))}
        />
        <p className="text-sm text-muted-foreground">
          Decided for 0.57 with the Portal team: the Portal keeps its purple through the{" "}
          <Link href="/docs/tokens#brand" className={textLink}>
            brand layer
          </Link>
          , and its statuses follow this table. The{" "}
          <Link href="/docs/migrating-from-local-components#status-dot" className={textLink}>
            migration guide
          </Link>{" "}
          maps its StatusDot.
        </p>
      </Section>

      <Section
        id="status"
        title="Status colours come in pairs"
        lead="Each tone has a foreground and a subtle tint. Use them together; never put tone text on another tone's tint."
      >
        <div className="grid gap-3 sm:grid-cols-5">
          {tones.map(({ t, means }) => (
            <div key={t} className="flex flex-col overflow-hidden rounded-md border border-border">
              <div className="flex h-24 items-center justify-center" style={{ background: `var(--${t}-subtle)` }}>
                <span className="text-lg font-bold" style={{ color: `var(--${t})` }}>
                  {t}
                </span>
              </div>
              <div className="flex flex-1 flex-col gap-1 bg-card p-3 text-xs">
                <span className="font-mono">--{t}</span>
                <span className="text-muted-foreground">{means}</span>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section id="rules" title="Rules">
        <DoDont
          good={{
            visual: (
              <div className="flex gap-3">
                <Button variant="secondary">Cancel</Button>
                <Button tone="danger">Delete route</Button>
              </div>
            ),
            text: "Destructive actions use the danger outline and text.",
          }}
          bad={{
            visual: (
              <div className="flex gap-3">
                <Button variant="secondary">Cancel</Button>
                <button
                  type="button"
                  className="h-(--h-md) press rounded-sm bg-stop px-4 text-sm font-medium text-white"
                >
                  Delete route
                </button>
              </div>
            ),
            text: "Use solid red outside the emergency stop. Operators learn that solid red means stop the robot.",
          }}
        />
        <DoDont
          good={{
            visual: (
              <div className="flex flex-wrap gap-x-4 gap-y-2">
                <InlineStatus status="warning">Low battery</InlineStatus>
                <InlineStatus status="danger">Motor fault</InlineStatus>
                <Badge variant="outline">Production</Badge>
              </div>
            ),
            text: "Write a state as its shape and word (InlineStatus), in the tone of what it means: low battery needs attention (warning), a fault needs someone now (danger). A fixed attribute is a neutral badge.",
          }}
          bad={{
            visual: (
              <div className="flex gap-2">
                <Badge className="bg-info-subtle text-info">Docked</Badge>
                <Badge className="bg-danger-subtle text-danger">Low battery</Badge>
              </div>
            ),
            text: "Box a state in a tinted badge, or pick its tone by looks. Blue is for a process someone waits on, not for a robot that is docked; low battery is attention (warning), not failure (danger).",
          }}
        />
      </Section>

      <Section
        id="results"
        title="Test and audit results"
        lead="A run of tests, an evaluation or an audit gives each check one of three results. A pass is what is expected, so it is calm; only a failure carries colour. Each result has its own icon and edge, so the three never rely on colour alone."
      >
        <DoDont
          good={{
            visual: (
              <ul className="flex w-64 flex-col gap-2 text-sm">
                <li className="flex items-center justify-between gap-2">
                  Caption accuracy
                  <ResultBadge result="passed" />
                </li>
                <li className="flex items-center justify-between gap-2">
                  Counting objects
                  <ResultBadge result="failed" />
                </li>
                <li className="flex items-center justify-between gap-2">
                  Night images
                  <ResultBadge result="insufficient" />
                </li>
                <li className="flex items-center justify-between gap-2">
                  Safety refusals
                  <ResultBadge result="passed" />
                </li>
              </ul>
            ),
            text: "Pass is grey with a check. Fail is a danger outline with danger text. Not enough samples is a grey outline with a dashed circle: no verdict yet, never a pass. ResultBadge draws all three.",
          }}
          bad={{
            visual: (
              <ul className="flex w-64 flex-col gap-2 text-sm">
                <li className="flex items-center justify-between gap-2">
                  Caption accuracy{" "}
                  <span className="inline-flex h-(--h-tag) items-center gap-1 rounded-xs bg-success-subtle px-2 text-xs font-medium text-success">
                    Passed
                  </span>
                </li>
                <li className="flex items-center justify-between gap-2">
                  Counting objects
                  <Badge variant="outline" className="text-danger ring-danger">
                    <CircleAlert aria-hidden="true" /> Failed
                  </Badge>
                </li>
                <li className="flex items-center justify-between gap-2">
                  Night images{" "}
                  <span className="inline-flex h-(--h-tag) items-center gap-1 rounded-xs bg-success-subtle px-2 text-xs font-medium text-success">
                    Passed
                  </span>
                </li>
                <li className="flex items-center justify-between gap-2">
                  Safety refusals{" "}
                  <span className="inline-flex h-(--h-tag) items-center gap-1 rounded-xs bg-success-subtle px-2 text-xs font-medium text-success">
                    Passed
                  </span>
                </li>
              </ul>
            ),
            text: "Green pass badges. The one failure competes with three green badges, and night images passed on three samples: too few to judge is shown as a pass.",
          }}
        />
      </Section>

      <Section
        id="tokens"
        title="All colour tokens"
        lead="Values come straight from the theme file. Contrast is measured against the surface the token sits on."
      >
        <div className="flex flex-col gap-8">
          {groups.map((g) => (
            <div key={g.title} className="flex flex-col gap-3">
              <h3 className="font-medium">{g.title}</h3>
              <TokenTable
                head={["Token", "Utility", "Light", "Dark", "Use"]}
                rows={g.tokens.map((t) => {
                  const v = color(t)
                  return [
                    <Code key="t">--{t}</Code>,
                    <Code key="u">{utility(t)}</Code>,
                    <span key="l" className="flex items-center gap-2">
                      <Swatch value={v.light} />
                      <Code>{v.light}</Code>
                    </span>,
                    <span key="d" className="flex items-center gap-2">
                      <Swatch value={v.dark} />
                      <Code>{v.dark}</Code>
                    </span>,
                    <span key="use" className="text-muted-foreground">
                      {g.use[t]}
                    </span>,
                  ]
                })}
              />
            </div>
          ))}
        </div>
        <p className="text-sm text-muted-foreground">
          Text on <Code>--background</Code>: foreground {fmt(contrast("foreground", "background", "dark"))} dark,{" "}
          {fmt(contrast("foreground", "background", "light"))} light. Every pair, in light, dark and high contrast, is
          on the{" "}
          <Link
            href="/docs/foundations/accessibility#contrast"
            className="underline decoration-muted-foreground underline-offset-4 hover:decoration-foreground"
          >
            Accessibility page
          </Link>
          .
        </p>
      </Section>

      <Pager {...neighbours("color")} />
    </article>
  )
}
