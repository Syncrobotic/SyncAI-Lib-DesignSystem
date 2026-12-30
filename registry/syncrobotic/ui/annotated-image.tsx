// @syncrobotic/annotated-image v0.85.0 · update: npx shadcn add @syncrobotic/annotated-image --overwrite
"use client"

import * as React from "react"
import { Crosshair, ImageOff, ZoomIn, ZoomOut } from "lucide-react"
import { cn } from "@/lib/utils"
import { Bone } from "@/registry/syncrobotic/shell/skeleton"
import { Button } from "@/registry/syncrobotic/ui/button"
import { ButtonGroup } from "@/registry/syncrobotic/ui/button-group"
import { Toggle } from "@/registry/syncrobotic/ui/toggle"
import { clamp } from "@/registry/syncrobotic/lib/math"

/** Where an annotation came from: a model, a person, or the last version of the same labels. */
export type AnnotationKind = "predicted" | "truth" | "previous"

/** Coordinates are in the image's own pixels (0 0 is its top-left corner), whatever size it is shown at. */
export type AnnotationShape =
  | { type: "box"; x: number; y: number; width: number; height: number }
  | { type: "point"; x: number; y: number }
  | { type: "polygon"; points: [number, number][] }
  /** Exactly four corners in order, e.g. a licence plate seen at an angle. */
  | { type: "quad"; points: [[number, number], [number, number], [number, number], [number, number]] }
  /** A pose: `null` for a keypoint that is not visible; `skeleton` joins two keypoints by their index. */
  | { type: "keypoints"; points: ([number, number] | null)[]; skeleton?: [number, number][] }

export type Annotation = {
  id: string
  kind: AnnotationKind
  /** The class word, e.g. "person". It is what tells classes apart: never a colour. */
  label: string
  /** The model's confidence, 0–1; written after the label ("person 0.92"). */
  score?: number
  shape: AnnotationShape
  /** Read after the annotation's name on its button, e.g. where it is in a text beside the picture ("In the text: 8 zebras"). */
  description?: string
  /** A person changed it: drawn dashed, as a person's labels are, and read as edited. Editing sets it on what it changes. */
  edited?: boolean
}

/** What a press on the picture does while editing: select and change marks, or draw a box, a polygon, a quad or a point. */
export type AnnotationTool = "select" | "box" | "polygon" | "quad" | "point"

/**
 * What one edit did, passed with the new list to `onAnnotationsChange`: one call per finished drag, click or key, so the
 * app can keep each as an undo step. `index` is the point's place in the shape after an add, before a delete.
 */
export type AnnotationChange =
  | { type: "add" | "move" | "resize" | "delete"; id: string; source: "pointer" | "keyboard" }
  | { type: "vertex"; action: "add" | "move" | "delete"; index: number; id: string; source: "pointer" | "keyboard" }

/** A raster layer drawn between the picture and the marks: a depth map, a segmentation mask. */
export type AnnotationOverlay = {
  src: string
  /** 0–1; default 0.5, so the picture still shows through. */
  opacity?: number
  /** What the layer is, e.g. "Depth"; read out with the picture's summary. */
  label: string
}

export type AnnotatedImageLabels = {
  /** The legend's words, and the kind in each annotation's spoken name. */
  predicted: string
  truth: string
  previous: string
  /** Names the legend for screen readers. */
  legend: string
  /** "3 annotations". */
  count: (n: number) => string
  /**
   * One annotation as it is read out: "person, predicted, 0.92". `kind` is the legend word; `score` is already written;
   * `edited` is the `edited` word when a person changed it.
   */
  annotation: (a: { label: string; kind: string; score?: string; edited?: string }) => string
  /** A score as it is written, on the picture and read out. */
  score: (n: number) => string
  /** "Layers: depth", read after the annotations when there are overlays. */
  layers: (names: string[]) => string
  /** Read out while the skeleton shows. */
  loading: string
  /** Shown in place of the picture when it cannot load. */
  failed: string
  /** The zoom buttons' names (with `zoom`). `actualSize` names the 1:1 button, so it keeps "1:1", the button's text. */
  zoomIn: string
  zoomOut: string
  fit: string
  actualSize: string
  /** The zoom level read out once it settles, in percent of the picture's own pixels: "200 %". */
  zoomLevel: (percent: number) => string
  /** The keys, read after the picture's name once it can zoom. */
  zoomKeys: string
  /** Editing: the keys, read after each mark's name. */
  editKeys: string
  /** Read after the kind of a mark a person changed. */
  edited: string
  /** The class word of a drawn mark when `newAnnotation` gives none. */
  unlabelled: string
  /** Read out politely after each edit. `name` is the class word; positions and sizes are the picture's pixels. */
  added: (name: string) => string
  moved: (a: { name: string; x: number; y: number }) => string
  resized: (a: { name: string; width: number; height: number }) => string
  removed: (name: string) => string
  vertexAdded: (a: { name: string; points: number }) => string
  vertexMoved: (a: { name: string; x: number; y: number }) => string
  vertexRemoved: (a: { name: string; points: number }) => string
  /** A point held from the keyboard (`[` and `]`): "Point 2 of 5". */
  pointHeld: (a: { index: number; points: number }) => string
  /** While drawing, after each point: what comes next. */
  drawing: (a: { tool: "box" | "polygon" | "quad" | "point"; points: number }) => string
  /** A drawing left with Esc. */
  cancelled: string
}

const defaultLabels: AnnotatedImageLabels = {
  predicted: "Predicted",
  truth: "Ground truth",
  previous: "Previous version",
  legend: "Line styles",
  count: (n) => (n === 0 ? "No annotations" : n === 1 ? "1 annotation" : `${n} annotations`),
  annotation: ({ label, kind, score, edited }) => [label, kind.toLowerCase(), edited, score].filter(Boolean).join(", "),
  score: (n) => n.toFixed(2),
  layers: (names) => `Layers: ${names.join(", ")}`,
  loading: "Loading picture",
  failed: "The picture could not be loaded",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  fit: "Show the whole picture",
  actualSize: "Actual pixels, 1:1",
  zoomLevel: (percent) => `${percent} %`,
  zoomKeys: "Plus and minus zoom, Shift+1 shows the whole picture, Shift+0 its actual pixels, and the arrows move it.",
  editKeys:
    "Selected, the arrows move it and Shift with the arrows resizes a box; add Alt for 10 pixels. Delete removes it. On a polygon, [ and ] hold one point after another, the arrows then move it and Esc lets it go.",
  edited: "edited",
  unlabelled: "Unlabelled",
  added: (name) => `${name} added`,
  moved: ({ name, x, y }) => `${name} moved to ${x}, ${y}`,
  resized: ({ name, width, height }) => `${name} resized to ${width} by ${height}`,
  removed: (name) => `${name} removed`,
  vertexAdded: ({ name, points }) => `Point added to ${name}, ${points} points`,
  vertexMoved: ({ name, x, y }) => `Point of ${name} moved to ${x}, ${y}`,
  vertexRemoved: ({ name, points }) => `Point removed from ${name}, ${points} points`,
  pointHeld: ({ index, points }) => `Point ${index} of ${points}`,
  drawing: ({ tool, points }) =>
    tool === "box"
      ? "First corner placed. Click the opposite corner."
      : tool === "quad"
        ? `Point ${points} of 4`
        : tool === "point"
          ? "Click where the point goes."
          : `${points === 1 ? "1 point" : `${points} points`}. Enter or the first point closes it, Esc cancels.`,
  cancelled: "Drawing cancelled",
}

const kinds: AnnotationKind[] = ["predicted", "truth", "previous"]
// Line style first, colour second (design-language.md, "Annotations on images"). Widths are on-screen pixels: every stroke
// is non-scaling, so a 4000 px frame shown 400 px wide keeps 2 px lines.
const style = {
  predicted: { ink: "stroke-annotate-predicted", dash: undefined, cap: undefined },
  truth: { ink: "stroke-annotate-truth", dash: "6 4", cap: undefined },
  previous: { ink: "stroke-annotate-previous", dash: "0 5", cap: "round" },
} as const
const fade = { opacity: "var(--annotate-fade)" }
const ZOOM_STEP = 1.5
/** k is the scale over the fitted picture (1 fits it); x and y the picture's point at the frame's centre, 0–1. */
type ZoomView = { src?: string; k: number; x: number; y: number; glide: boolean; ceiling: number }
type Pointer = { x: number; y: number; sx: number; sy: number }
const pct = (v: number, of: number) => (v / of) * 100
/** A fraction as a CSS percentage, rounded so float noise does not reach the style. */
const percent = (f: number) => `${Math.round(f * 1e6) / 1e4}%`

type Box = { l: number; t: number; r: number; b: number }
/** The shape's bounds in image pixels: where its label and focus frame go, and its place in reading order. */
function bounds(shape: AnnotationShape): Box {
  if (shape.type === "box") return { l: shape.x, t: shape.y, r: shape.x + shape.width, b: shape.y + shape.height }
  if (shape.type === "point") return { l: shape.x, t: shape.y, r: shape.x, b: shape.y }
  const pts = (shape.points as ([number, number] | null)[]).filter((p): p is [number, number] => p !== null)
  if (pts.length === 0) return { l: 0, t: 0, r: 0, b: 0 }
  const xs = pts.map((p) => p[0])
  const ys = pts.map((p) => p[1])
  return { l: Math.min(...xs), t: Math.min(...ys), r: Math.max(...xs), b: Math.max(...ys) }
}

/** The lines of a shape as one path: a box or polygon outline, or a skeleton's bones. Points have none. */
function lines(shape: AnnotationShape) {
  if (shape.type === "box") return `M${shape.x} ${shape.y}h${shape.width}v${shape.height}h${-shape.width}Z`
  if (shape.type === "polygon" || shape.type === "quad")
    return shape.points.length ? `M${shape.points.map((p) => p.join(" ")).join("L")}Z` : ""
  if (shape.type === "keypoints")
    return (shape.skeleton ?? [])
      .map(([a, b]) => [shape.points[a], shape.points[b]])
      .filter((s): s is [[number, number], [number, number]] => !!s[0] && !!s[1])
      .map(([a, b]) => `M${a.join(" ")}L${b.join(" ")}`)
      .join("")
  return ""
}
const dots = (shape: AnnotationShape): [number, number][] =>
  shape.type === "point"
    ? [[shape.x, shape.y]]
    : shape.type === "keypoints"
      ? shape.points.filter((p): p is [number, number] => p !== null)
      : []
const corners = (shape: AnnotationShape): [number, number][] =>
  shape.type === "box"
    ? [
        [shape.x, shape.y],
        [shape.x + shape.width, shape.y],
        [shape.x, shape.y + shape.height],
        [shape.x + shape.width, shape.y + shape.height],
      ]
    : shape.type === "polygon" || shape.type === "quad"
      ? shape.points
      : []

// A zero-length line with a round (or square) cap is a dot (or square) whose size is its stroke width, and a non-scaling
// stroke keeps that size on screen at any scale: so points and handles need no measuring.
const nub = (pts: [number, number][]) => pts.map(([x, y]) => `M${x} ${y}h0`).join("")
const ns = { vectorEffect: "non-scaling-stroke", fill: "none" } as const

// Editing. Every change is computed in the picture's pixels, clamped to the picture, to two decimals.
type Pt = [number, number]
type Edge = "n" | "e" | "s" | "w" | "nw" | "ne" | "se" | "sw"
type Grab = { op: "edge"; edge: Edge } | { op: "vertex" | "insert"; index: number }
type Grip = { key: string; at: Pt; grab: Grab; cursor: string }
const r2 = (v: number) => Math.round(v * 100) / 100
const canEdit = (a: Annotation) => a.kind !== "previous"
const boxFrom = (a: Pt, b: Pt): AnnotationShape => ({
  type: "box",
  x: r2(Math.min(a[0], b[0])),
  y: r2(Math.min(a[1], b[1])),
  width: r2(Math.abs(a[0] - b[0])),
  height: r2(Math.abs(a[1] - b[1])),
})

/** The shape moved by dx, dy, as far as the picture allows. */
function translate(shape: AnnotationShape, dx: number, dy: number, w: number, h: number): AnnotationShape {
  const b = bounds(shape)
  const x = clamp(dx, -b.l, w - b.r)
  const y = clamp(dy, -b.t, h - b.b)
  const m = (p: Pt): Pt => [r2(p[0] + x), r2(p[1] + y)]
  if (shape.type === "box" || shape.type === "point") return { ...shape, x: r2(shape.x + x), y: r2(shape.y + y) }
  if (shape.type === "polygon") return { ...shape, points: shape.points.map(m) }
  if (shape.type === "quad")
    return { ...shape, points: [m(shape.points[0]), m(shape.points[1]), m(shape.points[2]), m(shape.points[3])] }
  return { ...shape, points: shape.points.map((p) => p && m(p)) }
}

/** A box with the edges a handle holds moved to `p`; dragged past the opposite edge, it turns over. */
function resizeBox(shape: AnnotationShape, edge: Edge, p: Pt): AnnotationShape {
  let { l, t, r, b } = bounds(shape)
  if (edge.includes("w")) l = p[0]
  if (edge.includes("e")) r = p[0]
  if (edge.includes("n")) t = p[1]
  if (edge.includes("s")) b = p[1]
  return boxFrom([l, t], [r, b])
}

/** A polygon or quad with point `i` at `p`, or (insert) a new point `i` at `p`, or (remove) without point `i`. */
function withPoint(shape: AnnotationShape, i: number, p: Pt | null, insert = false): AnnotationShape {
  if (shape.type === "quad") {
    const points = [...shape.points] as typeof shape.points
    if (p) points[i] = p
    return { ...shape, points }
  }
  if (shape.type !== "polygon") return shape
  const points = [...shape.points]
  if (!p) points.splice(i, 1)
  else points.splice(i, insert ? 0 : 1, p)
  return { ...shape, points }
}

/** The handles of a mark being edited: a box's corners and edges; a polygon's points and, between them, points to add. */
function grips(shape: AnnotationShape): Grip[] {
  if (shape.type === "box") {
    const { l, t, r, b } = bounds(shape)
    const [cx, cy] = [(l + r) / 2, (t + b) / 2]
    const edge = (key: Edge, at: Pt, cursor: string): Grip => ({ key, at, grab: { op: "edge", edge: key }, cursor })
    // Edges first, so a corner wins where they overlap on a small box.
    return [
      edge("n", [cx, t], "cursor-ns-resize"),
      edge("s", [cx, b], "cursor-ns-resize"),
      edge("e", [r, cy], "cursor-ew-resize"),
      edge("w", [l, cy], "cursor-ew-resize"),
      edge("nw", [l, t], "cursor-nwse-resize"),
      edge("se", [r, b], "cursor-nwse-resize"),
      edge("ne", [r, t], "cursor-nesw-resize"),
      edge("sw", [l, b], "cursor-nesw-resize"),
    ]
  }
  if (shape.type !== "polygon" && shape.type !== "quad") return []
  const pts: Pt[] = shape.points
  const vertices = pts.map((at, index): Grip => ({
    key: `v${index}`,
    at,
    grab: { op: "vertex", index },
    cursor: "cursor-move",
  }))
  if (shape.type === "quad") return vertices
  const between = pts.map((p, i): Grip => {
    const q = pts[(i + 1) % pts.length] ?? p
    return {
      key: `i${i}`,
      at: [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2],
      grab: { op: "insert", index: i + 1 },
      cursor: "cursor-copy",
    }
  })
  return [...between, ...vertices]
}

/** A drawing in progress: the points placed so far and, with a mouse, where the next one would go. */
type Draft = { tool: Exclude<AnnotationTool, "select">; points: Pt[]; cursor?: Pt }
type Drag = {
  pointerId: number
  sx: number
  sy: number
  rect: DOMRect
  from: Pt
  moved: boolean
} & (
  | { op: "draw"; anchor: Pt }
  | { op: "move"; id: string; shape: AnnotationShape }
  | { op: "edge"; id: string; shape: AnnotationShape; edge: Edge }
  | { op: "vertex"; id: string; shape: AnnotationShape; index: number; inserted: boolean }
)
let drawn = 0
const newId = () => globalThis.crypto?.randomUUID?.() ?? `annotation-${Date.now().toString(36)}-${++drawn}`

/**
 * One annotation as drawn: each line twice (the halo, 2 px wider, under the ink), then its dots, then handles if selected.
 * Under a dashed line the halo is solid, so the picture never shows through the gaps and cuts the dashes up.
 * Highlighted is the selected ink at 3 px that keeps its kind's line style and has no handles; dimmed fades it. Being
 * edited, it has every handle (`grips`), the held point solid. Memoised: a drag redraws the edited mark only.
 */
const Mark = React.memo(function Mark({
  a,
  selected,
  highlighted = false,
  dimmed = false,
  edit = false,
  vertex,
}: {
  a: Annotation
  selected: boolean
  highlighted?: boolean
  dimmed?: boolean
  edit?: boolean
  vertex?: number
}) {
  const s = style[a.kind]
  const d = lines(a.shape)
  const pts = dots(a.shape)
  const lit = selected || highlighted
  const width = lit ? 3 : 2
  const ink = lit ? "stroke-annotate-selected" : s.ink
  // A person's change is dashed, as a person's labels are.
  const changed = a.edited && a.kind !== "previous"
  const dash = selected ? undefined : changed ? style.truth.dash : s.dash
  const cap = selected || changed ? undefined : s.cap
  const all = edit ? grips(a.shape) : []
  const squares = edit ? all.filter((g) => g.grab.op !== "insert").map((g) => g.at) : corners(a.shape)
  const centres = squares.filter((_, i) => !(edit && a.shape.type !== "box" && i === vertex))
  const adds = all.filter((g) => g.grab.op === "insert").map((g) => g.at)
  const point = a.shape.type === "point"
  // Dot sizes (diameters): a point is 10, a keypoint 8; the previous version smaller; selected and highlighted 12. Ground
  // truth is a ring: the ink, then the halo inside it.
  const size = lit ? (point ? 12 : 8) : a.kind === "previous" ? (point ? 6 : 5) : point ? 10 : 8
  const ring = !selected ? a.kind === "truth" : point
  const faded = !lit && (dimmed || a.kind === "previous")
  return (
    <g
      data-id={a.id}
      data-kind={a.kind}
      data-selected={selected || undefined}
      data-highlighted={(highlighted && !selected) || undefined}
      style={faded ? fade : undefined}
    >
      {d && (
        <>
          <path
            d={d}
            {...ns}
            className="stroke-annotate-halo"
            strokeWidth={width + 2}
            strokeDasharray={dash === style.truth.dash ? undefined : dash}
            strokeLinecap={cap}
          />
          <path d={d} {...ns} className={ink} strokeWidth={width} strokeDasharray={dash} strokeLinecap={cap} />
        </>
      )}
      {pts.length > 0 && (
        <>
          <path d={nub(pts)} {...ns} className="stroke-annotate-halo" strokeWidth={size + 3} strokeLinecap="round" />
          <path d={nub(pts)} {...ns} className={ink} strokeWidth={size} strokeLinecap="round" />
          {ring && (
            <path
              d={nub(pts)}
              {...ns}
              className="stroke-annotate-halo"
              strokeWidth={size - (lit ? 6 : 4)}
              strokeLinecap="round"
            />
          )}
        </>
      )}
      {selected && adds.length > 0 && (
        // Round and smaller: a point to add, not one that is there.
        <>
          <path d={nub(adds)} {...ns} className="stroke-annotate-halo" strokeWidth={10} strokeLinecap="round" />
          <path d={nub(adds)} {...ns} className="stroke-annotate-selected" strokeWidth={8} strokeLinecap="round" />
          <path d={nub(adds)} {...ns} className="stroke-annotate-halo" strokeWidth={4} strokeLinecap="round" />
        </>
      )}
      {selected && squares.length > 0 && (
        // Square handles: a halo, the selected ink, a halo centre (12, 10, 6 px), so they read on any photo.
        <>
          <path d={nub(squares)} {...ns} className="stroke-annotate-halo" strokeWidth={12} strokeLinecap="square" />
          <path d={nub(squares)} {...ns} className="stroke-annotate-selected" strokeWidth={10} strokeLinecap="square" />
          {centres.length > 0 && (
            <path d={nub(centres)} {...ns} className="stroke-annotate-halo" strokeWidth={6} strokeLinecap="square" />
          )}
        </>
      )}
    </g>
  )
})

/** A drawing in progress, in the selected ink, dashed as a person's mark is: the points so far and the line to the pointer. */
function DraftMark({ draft }: { draft: Draft }) {
  const [first] = draft.points
  const to = draft.cursor
  let d = ""
  if (draft.tool === "box") {
    const b = to && boxFrom(first!, to)
    d = b ? lines(b) : ""
  } else d = `M${[...draft.points, ...(to ? [to] : [])].map((p) => p.join(" ")).join("L")}`
  const closes = draft.tool === "polygon" && draft.points.length >= 3
  return (
    <g data-slot="annotated-image-draft">
      {d && (
        <>
          <path d={d} {...ns} className="stroke-annotate-halo" strokeWidth={4} />
          <path d={d} {...ns} className="stroke-annotate-selected" strokeWidth={2} strokeDasharray={style.truth.dash} />
        </>
      )}
      <path d={nub(draft.points)} {...ns} className="stroke-annotate-halo" strokeWidth={10} strokeLinecap="square" />
      <path d={nub(draft.points)} {...ns} className="stroke-annotate-selected" strokeWidth={8} strokeLinecap="square" />
      {/* The first point is larger once a click on it closes the polygon. */}
      {closes && (
        <path d={nub([first!])} {...ns} className="stroke-annotate-selected" strokeWidth={12} strokeLinecap="square" />
      )}
    </g>
  )
}

type AnnotatedImageProps = {
  /** The picture. Or pass `image` to draw your own (a canvas, a video frame). */
  src?: string
  /** The picture as an element, in place of `src`; it should fill its box (size-full). */
  image?: React.ReactNode
  /** The picture's natural size in pixels: the coordinate space of the annotations, and the box's aspect ratio. */
  width: number
  height: number
  /** What the picture is, e.g. "Camera 2, aisle 3, 14:08". The annotations are summarised after it for screen readers. */
  label: string
  annotations: Annotation[]
  /** The annotation drawn as selected: 3 px in the focus ink, with handles. */
  selectedId?: string | null
  /** Makes each annotation a button (one Tab stop, arrows move, Enter selects, Esc clears). Without it nothing is focusable. */
  onSelectedChange?: (id: string | null) => void
  /**
   * Annotations drawn highlighted (the selected ink at 3 px, in their own line style, without handles), e.g. the ones a
   * hovered word links to. While any is, the others fade to `--annotate-fade`.
   */
  highlighted?: readonly string[]
  /**
   * The annotation under the mouse, or else the one with keyboard focus; `null` when neither. Touch does not hover: a tap
   * selects. Needs `onSelectedChange` (the annotations are buttons only then).
   */
  onActiveChange?: (id: string | null) => void
  /** Which class words show on the picture. `selected` keeps a crowded picture readable; the words are still read out. */
  showLabels?: "all" | "selected" | "none"
  /** The line-style legend under the picture, for the kinds present. On by default; off when the page has its own. */
  legend?: boolean
  /** Raster layers drawn between the picture and the marks, in order. */
  overlays?: AnnotationOverlay[]
  /** Show the box at the picture's aspect ratio, breathing, until the picture and its annotations arrive. */
  loading?: boolean
  /**
   * Called once when the picture from `src` fails to load and the failed state shows, e.g. to count failures or offer a
   * retry. Not called for a picture passed as `image`, which handles its own errors.
   */
  onLoadError?: () => void
  /**
   * Zoom and pan in place, on the same picture, with the pointer over it and no click first: a mouse wheel and a pinch
   * (Ctrl / ⌘ + wheel, or Safari's gesture) zoom around the pointer, a trackpad's two-finger move pans a zoomed picture
   * (on a fitted one it scrolls the page), a drag pans, and buttons and keys zoom, fit and show 1:1. `max` is how far
   * past the fitted size it zooms (default 8); 1:1 is always reachable, and shows a picture smaller than the frame at its own pixels, centred. `wheel` pins what a plain wheel does: `"zoom"`,
   * `"pan"`, or `"auto"` (default), which tells a mouse from a trackpad. Off by default.
   */
  zoom?: boolean | { max?: number; wheel?: "zoom" | "pan" | "auto" }
  /**
   * Makes the marks editable: called once per finished drag, click or key with the whole new list and what changed. The
   * app keeps the list, and so its undo. Changed and drawn marks come back with `edited: true`. Selection is the
   * component's own unless `selectedId` is given. Previous-version marks select but do not change.
   */
  onAnnotationsChange?: (next: Annotation[], change: AnnotationChange) => void
  /** Editing without `selectedId`: the mark selected at first. */
  defaultSelectedId?: string | null
  /** What a press does while editing (default "select"): the app's toolbar sets it. A draw tool draws on every press. */
  tool?: AnnotationTool
  /** Called with "select" when Esc is pressed in a draw tool with nothing being drawn. */
  onToolChange?: (tool: AnnotationTool) => void
  /** What a drawn mark gets: its class word (default `labels.unlabelled`), kind (default ground truth) and a new id. */
  newAnnotation?: { label?: string; kind?: AnnotationKind; id?: () => string }
  labels?: Partial<AnnotatedImageLabels>
  className?: string
}

/**
 * Whether a plain wheel event is a trackpad's two-finger move (it pans) rather than a mouse notch (it zooms). A trackpad
 * scrolls sideways too, or in pixels that are not whole steps; a mouse notch is a line, or a large whole number of pixels
 * straight up or down. Once a trackpad is seen, the rest of that gesture (events less than 200 ms apart) stays one.
 */
function isTrackpad(e: WheelEvent, mode: "zoom" | "pan" | "auto", until: { current: number }) {
  if (mode !== "auto") return mode === "pan"
  const now = e.timeStamp
  const notch = e.deltaMode !== 0 || (e.deltaX === 0 && Number.isInteger(e.deltaY) && Math.abs(e.deltaY) >= 50)
  if (now < until.current || !notch) {
    until.current = now + 200
    return true
  }
  return false
}

/**
 * Boxes, points, polygons, quads and poses over a picture in its pixel space (predicted solid, ground truth dashed,
 * previous dotted), with class words, a legend, selection, editing and load states. Marks share the picture's pixel
 * space, so they line up at any size; the class is a word, never a colour. With `onSelectedChange` each annotation is a
 * button; with `onAnnotationsChange` each can be changed, and the `tool` draws new ones.
 */
export function AnnotatedImage({
  src,
  image,
  width,
  height,
  label,
  annotations: given,
  selectedId: selectedIdProp,
  onSelectedChange,
  highlighted = [],
  onActiveChange,
  showLabels = "all",
  legend = true,
  overlays = [],
  loading,
  onLoadError,
  zoom,
  onAnnotationsChange,
  defaultSelectedId = null,
  tool = "select",
  onToolChange,
  newAnnotation,
  labels: labelsProp,
  className,
}: AnnotatedImageProps) {
  const labels = { ...defaultLabels, ...labelsProp }
  const [failedSrc, setFailedSrc] = React.useState<string | null>(null)
  const failed = !!src && failedSrc === src
  // Once per failed picture: the error event and the server-rendered check below can both see the same failure.
  const fail = (from: string) => {
    if (failedSrc === from) return
    setFailedSrc(from)
    onLoadError?.()
  }
  const [active, setActive] = React.useState<string | null>(null)
  const [focused, setFocused] = React.useState<string | null>(null)
  const [hovered, setHovered] = React.useState<string | null>(null)
  const describedBy = React.useId()
  const nodes = React.useRef(new Map<string, SVGGElement>())
  const editing = !!onAnnotationsChange
  const selectable = !!onSelectedChange || editing
  const [ownSelected, setOwnSelected] = React.useState<string | null>(defaultSelectedId)
  const selectedId = selectedIdProp !== undefined ? selectedIdProp : editing ? ownSelected : null
  const choose = (id: string | null) => {
    if (editing && selectedIdProp === undefined) setOwnSelected(id)
    onSelectedChange?.(id)
  }

  // Editing. A drag shows its mark moving (`live`) and calls onAnnotationsChange once, when it ends.
  const [live, setLive] = React.useState<{ id: string; shape: AnnotationShape } | null>(null)
  const [draft, setDraft] = React.useState<Draft | null>(null)
  const [draftTool, setDraftTool] = React.useState(tool)
  if (draftTool !== tool) {
    setDraftTool(tool)
    setDraft(null)
  }
  const drafting = editing && draft?.tool === tool ? draft : null
  const [vertex, setVertex] = React.useState<{ id: string; index: number } | null>(null)
  const [told, setTold] = React.useState("")
  const [spaceDown, setSpaceDown] = React.useState(false)
  const drawing = editing && tool !== "select" && !spaceDown
  const annotations = live ? given.map((a) => (a.id === live.id ? { ...a, shape: live.shape } : a)) : given
  const rootRef = React.useRef<HTMLDivElement>(null)
  const svgRef = React.useRef<SVGSVGElement>(null)
  const drag = React.useRef<Drag | null>(null)
  // The click that ends a press the editor took (a select, a drag, a point) must not also select or clear.
  const swallow = React.useRef(false)
  const pressed = React.useRef<Event | null>(null)
  const over = React.useRef(false)
  // Focus given to a mark by a press: no keyboard frame, and the picture does not move to it.
  const quiet = React.useRef(false)
  // Pointer moves are drawn once a frame: only the edited mark redraws, and nothing is measured on the way.
  const raf = React.useRef(0)
  const next = React.useRef<(() => void) | null>(null)
  const onFrame = (fn: () => void) => {
    next.current = fn
    if (raf.current) return
    raf.current = requestAnimationFrame(() => {
      raf.current = 0
      next.current?.()
    })
  }
  const stopFrames = () => {
    cancelAnimationFrame(raf.current)
    raf.current = 0
    next.current = null
  }
  React.useEffect(() => () => cancelAnimationFrame(raf.current), [])

  const nameOf = (id: string) => given.find((a) => a.id === id)?.label ?? ""
  const commit = (list: Annotation[], change: AnnotationChange, words: string) => {
    onAnnotationsChange?.(list, change)
    setTold(words)
  }
  const reshape = (id: string, shape: AnnotationShape) =>
    given.map((a) => (a.id === id ? { ...a, shape, edited: true } : a))
  const add = (shape: AnnotationShape, source: AnnotationChange["source"]) => {
    const a: Annotation = {
      id: newAnnotation?.id?.() ?? newId(),
      kind: newAnnotation?.kind ?? "truth",
      label: newAnnotation?.label ?? labels.unlabelled,
      shape,
      edited: true,
    }
    setDraft(null)
    commit([...given, a], { type: "add", id: a.id, source }, labels.added(a.label))
    choose(a.id)
  }
  const placed = (d: Draft) => {
    setDraft(d)
    setTold(labels.drawing({ tool: d.tool, points: d.points.length }))
  }
  const cancelDraft = () => {
    setDraft(null)
    setTold(labels.cancelled)
  }
  /** Enter closes a polygon, Backspace takes back the last point, Esc cancels, or leaves a draw tool. True when used. */
  const draftKey = (key: string) => {
    if (drafting) {
      if (key === "Escape") cancelDraft()
      else if (key === "Enter" && drafting.tool === "polygon" && drafting.points.length >= 3)
        add({ type: "polygon", points: drafting.points }, "keyboard")
      else if (key === "Backspace" && drafting.points.length > 1 && drafting.tool !== "box")
        placed({ ...drafting, points: drafting.points.slice(0, -1) })
      else if (key === "Backspace") cancelDraft()
      else return false
      return true
    }
    if (key !== "Escape" || !editing || tool === "select" || !onToolChange) return false
    onToolChange("select")
    return true
  }

  const pointAt = (e: { clientX: number; clientY: number }, r: DOMRect): Pt => [
    r2(clamp(((e.clientX - r.left) / r.width) * width, 0, width)),
    r2(clamp(((e.clientY - r.top) / r.height) * height, 0, height)),
  ]
  /**
   * A press the editor takes: in a draw tool every press; in the select tool one on a mark (`id`) or its handle (`grab`),
   * which selects it and drags it. Any other press is left to the pan and the click.
   */
  const press = (e: React.PointerEvent, id?: string, grab?: Grab) => {
    if (!editing || spaceDown || drag.current || pressed.current === e.nativeEvent) return
    if (e.pointerType === "mouse" && e.button !== 0) return
    const svg = svgRef.current
    const rect = svg?.getBoundingClientRect()
    const a = id ? given.find((x) => x.id === id) : undefined
    if (!svg || !rect?.width || !rect.height || (!drawing && !a)) return
    pressed.current = e.nativeEvent
    swallow.current = true
    // No focus moves and no text is selected: focus goes to the mark itself, below.
    e.preventDefault()
    try {
      svg.setPointerCapture(e.pointerId)
    } catch {}
    const from = pointAt(e, rect)
    const base = { pointerId: e.pointerId, sx: e.clientX, sy: e.clientY, rect, from, moved: false }
    if (drawing) {
      drag.current = { ...base, op: "draw", anchor: drafting?.tool === "box" ? drafting.points[0]! : from }
      return
    }
    if (!a) return
    setActive(a.id)
    if (a.id !== selectedId) choose(a.id)
    quiet.current = true
    nodes.current.get(a.id)?.focus({ preventScroll: true })
    quiet.current = false
    if (!canEdit(a)) return
    if (!grab || grab.op === "edge") {
      setVertex(null)
      drag.current = grab
        ? { ...base, op: "edge", id: a.id, shape: a.shape, edge: grab.edge }
        : { ...base, op: "move", id: a.id, shape: a.shape }
      return
    }
    const inserted = grab.op === "insert"
    const shape = inserted ? withPoint(a.shape, grab.index, from, true) : a.shape
    if (inserted) setLive({ id: a.id, shape })
    setVertex({ id: a.id, index: grab.index })
    drag.current = { ...base, op: "vertex", id: a.id, shape, index: grab.index, inserted }
  }
  const shapeAt = (d: Drag, p: Pt) =>
    d.op === "move"
      ? translate(d.shape, p[0] - d.from[0], p[1] - d.from[1], width, height)
      : d.op === "edge"
        ? resizeBox(d.shape, d.edge, p)
        : d.op === "vertex"
          ? withPoint(d.shape, d.index, p)
          : null
  const onEditMove = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d) {
      // A mouse over the picture shows where the next point would go.
      if (!drafting || e.pointerType !== "mouse") return
      const at = { clientX: e.clientX, clientY: e.clientY }
      onFrame(() => {
        const r = svgRef.current?.getBoundingClientRect()
        if (r?.width && r.height) setDraft((x) => x && { ...x, cursor: pointAt(at, r) })
      })
      return
    }
    if (e.pointerId !== d.pointerId) return
    if (!d.moved && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) <= 4) return
    d.moved = true
    const p = pointAt(e, d.rect)
    if (d.op === "draw") {
      if (tool === "box") onFrame(() => setDraft({ tool: "box", points: [d.anchor], cursor: p }))
      return
    }
    const shape = shapeAt(d, p)
    if (shape) onFrame(() => setLive({ id: d.id, shape }))
  }
  const onEditUp = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d || e.pointerId !== d.pointerId) return
    drag.current = null
    stopFrames()
    setLive(null)
    const p = d.moved ? pointAt(e, d.rect) : d.from
    if (d.op === "draw") return drawTo(d.anchor, p, d.moved, d.rect, e.pointerType === "touch")
    const shape = shapeAt(d, p)
    if (!shape || (!d.moved && !(d.op === "vertex" && d.inserted))) return
    const name = nameOf(d.id)
    const list = reshape(d.id, shape)
    const source = "pointer"
    const b = bounds(shape)
    if (d.op === "vertex") {
      const points = "points" in shape ? shape.points.length : 0
      if (d.inserted)
        commit(
          list,
          { type: "vertex", action: "add", index: d.index, id: d.id, source },
          labels.vertexAdded({ name, points }),
        )
      else
        commit(
          list,
          { type: "vertex", action: "move", index: d.index, id: d.id, source },
          labels.vertexMoved({ name, x: Math.round(p[0]), y: Math.round(p[1]) }),
        )
    } else if (d.op === "move")
      commit(list, { type: "move", id: d.id, source }, labels.moved({ name, x: Math.round(b.l), y: Math.round(b.t) }))
    else
      commit(
        list,
        { type: "resize", id: d.id, source },
        labels.resized({ name, width: Math.round(b.r - b.l), height: Math.round(b.b - b.t) }),
      )
  }
  /** A press in a draw tool ended at `p`: a box from a drag or a second click; a polygon's or a quad's next point; a point. */
  const drawTo = (anchor: Pt, p: Pt, moved: boolean, rect: DOMRect, touch: boolean) => {
    if (tool === "box") {
      if (!moved && drafting?.tool !== "box") return placed({ tool: "box", points: [p] })
      const b = boxFrom(anchor, p)
      if (b.type === "box" && b.width >= 1 && b.height >= 1) add(b, "pointer")
      else if (moved) setDraft(null)
      return
    }
    // A drag in the polygon, quad and point tools places nothing: a point is a click.
    if (moved || tool === "select") return
    if (tool === "point") return add({ type: "point", x: p[0], y: p[1] }, "pointer")
    const pts = drafting?.points ?? []
    const [first] = pts
    const reach = touch ? 22 : 12
    if (tool === "polygon" && first && pts.length >= 3) {
      const near = Math.hypot(((first[0] - p[0]) * rect.width) / width, ((first[1] - p[1]) * rect.height) / height)
      if (near <= reach) return add({ type: "polygon", points: pts }, "pointer")
    }
    const points = [...pts, p]
    if (tool === "quad" && points.length === 4)
      return add({ type: "quad", points: [points[0]!, points[1]!, points[2]!, points[3]!] }, "pointer")
    placed({ tool, points })
  }
  const cancelEdit = () => {
    const d = drag.current
    drag.current = null
    stopFrames()
    setLive(null)
    if (d?.op === "draw" && d.moved) setDraft(null)
  }

  // Space held over the picture pans with a drag in any tool, as in drawing apps; not while a field or button has focus.
  React.useEffect(() => {
    if (!editing) return
    const typing = (t: EventTarget | null) =>
      t instanceof HTMLElement && t !== document.body && (t.tagName === "BUTTON" || !rootRef.current?.contains(t))
    const down = (e: KeyboardEvent) => {
      if (e.key !== " " || !over.current || typing(e.target)) return
      e.preventDefault()
      if (!e.repeat) setSpaceDown(true)
    }
    const up = (e: KeyboardEvent) => e.key === " " && setSpaceDown(false)
    const blur = () => setSpaceDown(false)
    window.addEventListener("keydown", down)
    window.addEventListener("keyup", up)
    window.addEventListener("blur", blur)
    return () => {
      window.removeEventListener("keydown", down)
      window.removeEventListener("keyup", up)
      window.removeEventListener("blur", blur)
    }
  }, [editing])

  // While drawing, Enter, Esc and Backspace reach the drawing wherever focus is: a click on the picture focuses nothing.
  React.useEffect(() => {
    if (!drafting) return
    const onKey = (e: KeyboardEvent) => {
      const t = e.target
      if (
        e.defaultPrevented ||
        (t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)))
      )
        return
      if (draftKey(e.key)) e.preventDefault()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  })
  const ratio = { aspectRatio: `${width} / ${height}` }

  // Zoom. A new `src` starts fitted. Handlers read the view from a ref, kept in step after each commit.
  const zoomable = !!zoom
  const zoomMax = Math.max(1, (typeof zoom === "object" && zoom.max) || 8)
  const wheelMode = (typeof zoom === "object" && zoom.wheel) || "auto"
  const fitted: ZoomView = { src, k: 1, x: 0.5, y: 0.5, glide: false, ceiling: zoomMax }
  const [viewState, setViewState] = React.useState(fitted)
  const view = viewState.src === src ? viewState : fitted
  const viewRef = React.useRef(view)
  React.useLayoutEffect(() => {
    viewRef.current = view
  })
  const frameRef = React.useRef<HTMLDivElement>(null)
  const [said, setSaid] = React.useState("")
  const sayTimer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  React.useEffect(() => () => clearTimeout(sayTimer.current), [])
  const frameWidth = () => frameRef.current?.getBoundingClientRect().width ?? 0
  // The ceiling: the larger of `max` and 1:1.
  const ceilingNow = () => {
    const w = frameWidth()
    return Math.max(zoomMax, w ? width / w : 1)
  }
  const setView = (next: Pick<ZoomView, "k" | "x" | "y">, glide: boolean) => {
    const w = frameWidth()
    // Fitted is the floor, except 1:1 of a picture smaller than the frame: it shows at its own pixels, centred.
    const k = clamp(next.k, Math.min(1, w ? width / w : 1), ceilingNow())
    const half = 0.5 / k
    const v = {
      src,
      k,
      x: k <= 1 ? 0.5 : clamp(next.x, half, 1 - half),
      y: k <= 1 ? 0.5 : clamp(next.y, half, 1 - half),
      glide,
      ceiling: ceilingNow(),
    }
    const before = viewRef.current
    viewRef.current = v
    setViewState(v)
    // Read out once the zoom settles, so a wheel or a pinch says one level, not every step on the way.
    if (!w || v.k === before.k) return
    clearTimeout(sayTimer.current)
    sayTimer.current = setTimeout(() => setSaid(labels.zoomLevel(Math.round((v.k * w * 100) / width))), 500)
  }
  /** Moves the picture's point under `from` to `to` (fractions of the frame), at `factor` times the scale. */
  const moveView = (factor: number, from: [number, number], to: [number, number], glide: boolean) => {
    const v = viewRef.current
    if (![factor, ...from, ...to].every(Number.isFinite)) return
    // Never below fitted, nor below a smaller 1:1 already shown: zooming in from there grows from where it is.
    const k = clamp(v.k * factor, Math.min(1, v.k), ceilingNow())
    setView(
      { k, x: v.x + (from[0] - 0.5) / v.k - (to[0] - 0.5) / k, y: v.y + (from[1] - 0.5) / v.k - (to[1] - 0.5) / k },
      glide,
    )
  }
  const zoomBy = (factor: number) => moveView(factor, [0.5, 0.5], [0.5, 0.5], true)
  const panBy = (dx: number, dy: number) => moveView(1, [0.5, 0.5], [0.5 - dx, 0.5 - dy], true)
  const showFit = () => setView({ k: 1, x: 0.5, y: 0.5 }, true)
  const showActual = () => {
    const w = frameWidth()
    if (w) setView({ ...viewRef.current, k: width / w }, true)
  }
  /** An annotation reached by the keyboard while zoomed in: the picture moves to show it, keeping the zoom. */
  const reveal = (box: Box) => {
    const v = viewRef.current
    if (!zoomable || v.k <= 1) return
    const x = (box.l + box.r) / 2 / width
    const y = (box.t + box.b) / 2 / height
    if (Math.abs(x - v.x) > 0.5 / v.k || Math.abs(y - v.y) > 0.5 / v.k) setView({ k: v.k, x, y }, true)
  }

  // Over the picture, no focus needed: Ctrl / ⌘ + wheel (a pinch in Chrome and Firefox) and Safari's gesture events zoom
  // around the fingers; a plain wheel zooms (a mouse) or pans (a trackpad's two-finger move, 1:1 in pixels). Zooming out
  // or panning a fitted picture is the page's scroll.
  const trackpadUntil = React.useRef(0)
  const gesture = React.useRef<number | null>(null)
  React.useEffect(() => {
    const el = frameRef.current
    if (!el) return
    const at = (e: { clientX: number; clientY: number }): [number, number] => {
      const r = el.getBoundingClientRect()
      return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]
    }
    const onWheel = (e: WheelEvent) => {
      const pinch = e.ctrlKey || e.metaKey
      if (pinch && gesture.current !== null) return e.preventDefault() // Safari's gesture events have it
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? el.getBoundingClientRect().height : 1
      if (!pinch && isTrackpad(e, wheelMode, trackpadUntil)) {
        if (viewRef.current.k <= 1) return
        e.preventDefault()
        const r = el.getBoundingClientRect()
        moveView(1, [0.5, 0.5], [0.5 - (e.deltaX * unit) / r.width, 0.5 - (e.deltaY * unit) / r.height], false)
        return
      }
      if (!pinch && e.deltaY > 0 && viewRef.current.k <= 1) return
      e.preventDefault()
      const p = at(e)
      moveView(Math.exp(-e.deltaY * unit * 0.002), p, p, false)
    }
    // Safari (no Ctrl + wheel for a pinch): `scale` is the whole gesture's, so each step applies what changed since the last.
    type GestureEvent = UIEvent & { scale: number; clientX: number; clientY: number }
    const onGestureStart = (e: Event) => {
      e.preventDefault()
      gesture.current = (e as GestureEvent).scale || 1
    }
    const onGestureChange = (e: Event) => {
      const g = e as GestureEvent
      e.preventDefault()
      if (gesture.current === null || !g.scale) return
      const p = at(g)
      moveView(g.scale / gesture.current, p, p, false)
      gesture.current = g.scale
    }
    const onGestureEnd = (e: Event) => {
      e.preventDefault()
      gesture.current = null
    }
    el.addEventListener("wheel", onWheel, { passive: false })
    el.addEventListener("gesturestart", onGestureStart)
    el.addEventListener("gesturechange", onGestureChange)
    el.addEventListener("gestureend", onGestureEnd)
    return () => {
      el.removeEventListener("wheel", onWheel)
      el.removeEventListener("gesturestart", onGestureStart)
      el.removeEventListener("gesturechange", onGestureChange)
      el.removeEventListener("gestureend", onGestureEnd)
    }
  })

  // One pointer pans a zoomed picture; two pinch and pan. A press that does not move stays a click (an annotation selects),
  // so the frame captures the pointer only once it has moved, and swallows the click that ends a drag.
  const pointers = React.useRef(new Map<number, Pointer>())
  const dragged = React.useRef(false)
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse" && e.button !== 0) return
    dragged.current = false
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY })
  }
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const prev = pointers.current.get(e.pointerId)
    const el = e.currentTarget
    if (!prev) return
    const other = [...pointers.current.entries()].find(([id]) => id !== e.pointerId)?.[1]
    // An edit drag owns its pointer; a second finger ends it and pinches instead.
    if (drag.current) {
      if (!other) return
      cancelEdit()
    }
    // Fitted, one pointer does nothing: a finger scrolls the page.
    if (!other && viewRef.current.k <= 1) return
    if (!dragged.current && !other && Math.hypot(e.clientX - prev.sx, e.clientY - prev.sy) <= 4) return
    dragged.current = true
    try {
      if (!el.hasPointerCapture(e.pointerId)) el.setPointerCapture(e.pointerId)
    } catch {}
    const r = el.getBoundingClientRect()
    const f = (x: number, y: number): [number, number] => [(x - r.left) / r.width, (y - r.top) / r.height]
    const p = { ...prev, x: e.clientX, y: e.clientY }
    if (other) {
      const before = Math.hypot(prev.x - other.x, prev.y - other.y)
      const after = Math.hypot(p.x - other.x, p.y - other.y)
      const from = f((prev.x + other.x) / 2, (prev.y + other.y) / 2)
      moveView(before > 0 ? after / before : 1, from, f((p.x + other.x) / 2, (p.y + other.y) / 2), false)
    } else moveView(1, f(prev.x, prev.y), f(p.x, p.y), false)
    pointers.current.set(e.pointerId, p)
  }
  const onPointerEnd = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId)
  }

  const onZoomKey = (e: React.KeyboardEvent) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return
    // Arrows pan only from the frame itself, zoomed in: on an annotation they move between annotations.
    const pan = e.target === e.currentTarget && viewRef.current.k > 1
    // Bare digits stay the page's: review screens answer with them, and a focused picture must not take one (it saved a
    // wrong answer). Fit and 1:1 are Shift+1 and Shift+0, as in design tools; read from the key's place, since Shift turns
    // the digit into another character.
    const digit = e.shiftKey && (e.code === "Digit0" || e.code === "Digit1") ? e.code : null
    if (digit === "Digit1") showFit()
    else if (digit === "Digit0") showActual()
    else if (e.key === "+" || e.key === "=") zoomBy(ZOOM_STEP)
    else if (e.key === "-" || e.key === "_") zoomBy(1 / ZOOM_STEP)
    else if (pan && e.key === "ArrowLeft") panBy(-0.2, 0)
    else if (pan && e.key === "ArrowRight") panBy(0.2, 0)
    else if (pan && e.key === "ArrowUp") panBy(0, -0.2)
    else if (pan && e.key === "ArrowDown") panBy(0, 0.2)
    else return
    e.preventDefault()
  }

  // Reading order, top to bottom then left to right: the order the arrows move in and a screen reader reads.
  const ordered = annotations
    .map((a) => ({ a, box: bounds(a.shape) }))
    .sort((p, q) => p.box.t - q.box.t || p.box.l - q.box.l)
  const ids = ordered.map((o) => o.a.id)
  const selected = selectedId !== null && ids.includes(selectedId) ? selectedId : null
  const tabStop = (active && ids.includes(active) ? active : null) ?? selected ?? ids[0]
  const kindWord = (k: AnnotationKind) => labels[k]
  const spoken = (a: Annotation) =>
    labels.annotation({
      label: a.label,
      kind: kindWord(a.kind),
      score: a.score === undefined ? undefined : labels.score(a.score),
      ...(a.edited ? { edited: labels.edited } : {}),
    })
  const summary = [
    `${labels.count(annotations.length)}${annotations.length ? `: ${ordered.map((o) => spoken(o.a)).join("; ")}` : ""}`,
    overlays.length ? labels.layers(overlays.map((o) => o.label)) : "",
  ]
    .filter(Boolean)
    .join(". ")

  if (loading) {
    return (
      <div data-slot="annotated-image" aria-busy="true" className={cn("flex w-full flex-col gap-3", className)}>
        <p role="status" className="sr-only">
          {labels.loading}
        </p>
        <div style={ratio} className="w-full">
          <Bone className="size-full rounded-xs" />
        </div>
      </div>
    )
  }

  if (failed) {
    return (
      <div data-slot="annotated-image" className={cn("flex w-full flex-col gap-3", className)}>
        <div
          style={ratio}
          className="flex w-full flex-col items-center justify-center gap-2 rounded-xs bg-muted p-4 text-center text-sm text-muted-foreground"
        >
          <ImageOff aria-hidden="true" className="size-6" />
          <p>
            <span className="sr-only">{label}: </span>
            {labels.failed}
          </p>
        </div>
      </div>
    )
  }

  const move = (from: string, to: number) => {
    const id = ids[Math.max(0, Math.min(ids.length - 1, to))]
    if (!id || id === from) return
    setActive(id)
    nodes.current.get(id)?.focus()
  }
  /** Keys on the selected mark while editing: arrows move it, Shift resizes a box, Alt is 10 pixels, Delete removes. */
  const editKey = (e: React.KeyboardEvent, a: Annotation) => {
    const arrow = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as const)[
      e.key as "ArrowLeft"
    ]
    const name = a.label
    const held = vertex?.id === a.id && "points" in a.shape ? vertex.index : null
    const source = "keyboard"
    if (arrow && !e.ctrlKey && !e.metaKey) {
      const step = e.altKey ? 10 : 1
      const [dx, dy] = [arrow[0] * step, arrow[1] * step]
      const s = a.shape
      if (e.shiftKey) {
        if (s.type !== "box") return true
        const box = {
          ...s,
          width: r2(clamp(s.width + dx, 1, width - s.x)),
          height: r2(clamp(s.height + dy, 1, height - s.y)),
        }
        commit(
          reshape(a.id, box),
          { type: "resize", id: a.id, source },
          labels.resized({ name, width: Math.round(box.width), height: Math.round(box.height) }),
        )
      } else if (held !== null && (s.type === "polygon" || s.type === "quad") && s.points[held]) {
        const [x, y] = s.points[held]!
        const p: Pt = [r2(clamp(x + dx, 0, width)), r2(clamp(y + dy, 0, height))]
        commit(
          reshape(a.id, withPoint(s, held, p)),
          { type: "vertex", action: "move", index: held, id: a.id, source },
          labels.vertexMoved({ name, x: Math.round(p[0]), y: Math.round(p[1]) }),
        )
      } else {
        const moved = translate(s, dx, dy, width, height)
        const b = bounds(moved)
        commit(
          reshape(a.id, moved),
          { type: "move", id: a.id, source },
          labels.moved({ name, x: Math.round(b.l), y: Math.round(b.t) }),
        )
      }
      return true
    }
    // [ and ] step through the points, backwards and forwards, wrapping round: the keyboard's way to one point.
    if ((e.key === "[" || e.key === "]") && (a.shape.type === "polygon" || a.shape.type === "quad")) {
      const n = a.shape.points.length
      if (!n) return true
      const index = e.key === "]" ? (held === null ? 0 : (held + 1) % n) : held === null ? n - 1 : (held - 1 + n) % n
      setVertex({ id: a.id, index })
      setTold(labels.pointHeld({ index: index + 1, points: n }))
      return true
    }
    if (e.key === "Delete" || e.key === "Backspace") {
      if (held !== null) {
        // A polygon keeps three points and a quad its four: the point stays.
        if (a.shape.type !== "polygon" || a.shape.points.length <= 3) return true
        const points = a.shape.points.length - 1
        setVertex(null)
        commit(
          reshape(a.id, withPoint(a.shape, held, null)),
          { type: "vertex", action: "delete", index: held, id: a.id, source },
          labels.vertexRemoved({ name, points }),
        )
        return true
      }
      const i = ids.indexOf(a.id)
      const after = ids[i + 1] ?? ids[i - 1]
      setVertex(null)
      choose(null)
      if (after) nodes.current.get(after)?.focus()
      else if (zoomable) frameRef.current?.focus()
      commit(
        given.filter((x) => x.id !== a.id),
        { type: "delete", id: a.id, source },
        labels.removed(name),
      )
      return true
    }
    if (e.key === "Escape" && held !== null) {
      setVertex(null)
      return true
    }
    return false
  }
  const onKey = (e: React.KeyboardEvent, id: string) => {
    // While drawing, Enter, Esc and Backspace are the drawing's.
    if (drafting && (e.key === "Enter" || e.key === "Escape" || e.key === "Backspace")) return
    const a = editing && id === selected ? given.find((x) => x.id === id) : undefined
    if (a && canEdit(a) && editKey(e, a)) {
      e.preventDefault()
      e.stopPropagation()
      return
    }
    const i = ids.indexOf(id)
    if (e.key === "ArrowRight" || e.key === "ArrowDown") move(id, i + 1)
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") move(id, i - 1)
    else if (e.key === "Home") move(id, 0)
    else if (e.key === "End") move(id, ids.length - 1)
    else if (e.key === "Enter" || e.key === " ") choose(id)
    else if (e.key === "Escape" && selected !== null) {
      setVertex(null)
      choose(null)
    } else return
    e.preventDefault()
    // Esc that cleared a selection stops here, so it does not also close a dialog the picture sits in.
    if (e.key === "Escape") e.stopPropagation()
  }
  const keyboardFocus = (el: Element) => {
    try {
      return el.matches(":focus-visible")
    } catch {
      return true
    }
  }

  // Hover first, then keyboard focus: what the pointer is on is what the reader is looking at.
  const report = (hover: string | null, focus: string | null) => {
    const before = hovered ?? focused
    const after = hover ?? focus
    if (after !== before) onActiveChange?.(after)
  }

  // Paint order: the previous version at the bottom, then ground truth, then predictions; highlighted above the rest and
  // the selected one on top.
  const lit = new Set(highlighted.filter((id) => ids.includes(id)))
  const dimming = lit.size > 0
  const painted = kinds.flatMap((k) => ordered.filter((o) => o.a.kind === k && o.a.id !== selected && !lit.has(o.a.id)))
  const raised = kinds.flatMap((k) => ordered.filter((o) => o.a.kind === k && o.a.id !== selected && lit.has(o.a.id)))
  const selectedMark = ordered.find((o) => o.a.id === selected)
  const tagged = ordered.filter(
    (o) => showLabels === "all" || (showLabels === "selected" && (o.a.id === selected || lit.has(o.a.id))),
  )
  const focusedBox = focused ? ordered.find((o) => o.a.id === focused)?.box : undefined
  const present = kinds.filter((k) => annotations.some((a) => a.kind === k))

  // The same elements in both: the zoom wraps them in a stage sized and placed in percentages of the frame, so the marks
  // and words lay out as they do fitted and every stroke keeps its on-screen width.
  const content = (
    <>
      {image ??
        (src && (
          <img
            src={src}
            alt=""
            // A page of many annotated pictures fetches only those near the screen.
            loading="lazy"
            decoding="async"
            draggable={false}
            onError={() => fail(src)}
            // A picture that failed before React attached onError (server-rendered) is caught here.
            ref={(img) => {
              if (img?.complete && img.naturalWidth === 0 && img.currentSrc) fail(src)
            }}
            className="absolute inset-0 size-full"
          />
        ))}
      {overlays.map((o) => (
        <img
          key={o.src}
          src={o.src}
          alt=""
          loading="lazy"
          draggable={false}
          style={{ opacity: o.opacity ?? 0.5 }}
          className="pointer-events-none absolute inset-0 size-full"
        />
      ))}

      <svg
        aria-hidden="true"
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 size-full overflow-visible"
      >
        {painted.map((o) => (
          <Mark key={o.a.id} a={o.a} selected={false} dimmed={dimming} />
        ))}
        {raised.map((o) => (
          <Mark key={o.a.id} a={o.a} selected={false} highlighted />
        ))}
        {selectedMark &&
          (editing ? (
            <Mark
              a={selectedMark.a}
              selected
              edit={tool === "select" && canEdit(selectedMark.a) && !drafting}
              vertex={vertex?.id === selected ? vertex.index : undefined}
            />
          ) : (
            <Mark a={selectedMark.a} selected />
          ))}
        {drafting && <DraftMark draft={drafting} />}
      </svg>

      {focusedBox && (
        // The keyboard position: a frame around the shape in the focus ink between two halo lines, so it reads on any
        // photo and never looks like the selected mark (3 px with handles). Under the class words, so it never hides one.
        <span
          aria-hidden="true"
          style={{
            left: `calc(${pct(focusedBox.l, width)}% - 0.75rem)`,
            top: `calc(${pct(focusedBox.t, height)}% - 0.75rem)`,
            width: `calc(${pct(focusedBox.r - focusedBox.l, width)}% + 1.5rem)`,
            height: `calc(${pct(focusedBox.b - focusedBox.t, height)}% + 1.5rem)`,
          }}
          className="pointer-events-none absolute rounded-2xs border-2 border-ring ring-2 inset-ring-2 ring-annotate-halo inset-ring-annotate-halo"
        />
      )}

      {/* Class words in HTML, placed in percentages, so they stay 12 px at any size. Each kind has its own place, so a
            prediction and its ground truth on the same object never stack their words: predicted above the top-left
            corner, ground truth below the bottom-left, the previous version inside the top-left. */}
      {tagged.length > 0 && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          {tagged.map(({ a, box }) => {
            const l = pct(box.l, width)
            const right = l > 70
            const point = a.shape.type === "point"
            const top =
              point || a.kind === "predicted"
                ? `max(0px, calc(${pct(box.t, height)}% - ${point ? "1.75rem" : "1.25rem"}))`
                : a.kind === "truth"
                  ? `min(${pct(box.b, height)}%, calc(100% - 1.25rem))`
                  : `min(${pct(box.t, height)}%, calc(100% - 1.25rem))`
            return (
              <span
                key={a.id}
                style={{
                  top,
                  ...(right ? { right: `${100 - pct(box.r, width)}%` } : { left: `${l}%` }),
                  maxWidth: `${right ? pct(box.r, width) : 100 - l}%`,
                }}
                className="absolute block h-5 truncate rounded-2xs bg-annotate-halo px-1 text-xs leading-5 font-medium text-foreground tabular-nums"
              >
                {a.label}
                {a.score !== undefined && ` ${labels.score(a.score)}`}
              </span>
            )
          })}
        </div>
      )}

      {selectable && (
        <svg
          role="none"
          viewBox={`0 0 ${width} ${height}`}
          preserveAspectRatio="none"
          ref={svgRef}
          className={cn("absolute inset-0 size-full", drawing && "cursor-crosshair touch-none")}
          // A click on the picture itself, away from every shape, clears the selection.
          onClick={(e) => {
            if (e.target !== e.currentTarget || selected === null) return
            setVertex(null)
            choose(null)
          }}
          {...(editing && {
            onPointerDownCapture: () => {
              swallow.current = false
            },
            onPointerDown: (e: React.PointerEvent) => press(e),
            onPointerMove: onEditMove,
            onPointerUp: onEditUp,
            onPointerCancel: cancelEdit,
            // A click from the keyboard or a screen reader (detail 0) had no press to swallow.
            onClickCapture: (e: React.MouseEvent) => {
              if (!swallow.current || e.detail === 0) return
              swallow.current = false
              e.stopPropagation()
            },
          })}
        >
          {/* Editing, the selected shape's inside drags it too. Under every mark, so a smaller mark inside stays a target. */}
          {editing && !drawing && selectedMark && canEdit(selectedMark.a) && lines(selectedMark.a.shape) && (
            <path
              d={lines(selectedMark.a.shape)}
              fill="transparent"
              pointerEvents="fill"
              className="cursor-move touch-none"
              onPointerDown={(e) => press(e, selectedMark.a.id)}
            />
          )}
          {ordered.map(({ a, box }, i) => {
            const d = lines(a.shape)
            const pts = dots(a.shape)
            const about = [a.description && `${describedBy}-${i}`, editing && canEdit(a) && `${describedBy}-edit`]
              .filter(Boolean)
              .join(" ")
            return (
              <g
                key={a.id}
                ref={(el) => {
                  if (el) nodes.current.set(a.id, el)
                  else nodes.current.delete(a.id)
                }}
                role="button"
                tabIndex={a.id === tabStop ? 0 : -1}
                aria-label={spoken(a)}
                aria-describedby={about || undefined}
                aria-pressed={a.id === selected}
                onClick={() => {
                  setActive(a.id)
                  choose(a.id)
                }}
                onPointerDown={editing ? (e) => press(e, a.id) : undefined}
                onKeyDown={(e) => onKey(e, a.id)}
                onFocus={(e) => {
                  setActive(a.id)
                  if (quiet.current || !keyboardFocus(e.currentTarget)) return
                  reveal(box)
                  setFocused(a.id)
                  report(hovered, a.id)
                }}
                onBlur={() => {
                  setFocused(null)
                  report(hovered, null)
                }}
                onPointerEnter={(e) => {
                  if (e.pointerType === "touch") return
                  setHovered(a.id)
                  report(a.id, focused)
                }}
                onPointerLeave={(e) => {
                  if (e.pointerType === "touch") return
                  setHovered(null)
                  report(null, focused)
                }}
                // focus-ring: drawn as an HTML frame around the shape (focusedBox above), in the focus ink between two halo
                // lines; the browser's own outline would be a thin line that disappears on a dark photo.
                className={
                  !editing
                    ? "cursor-pointer outline-none"
                    : cn(
                        "touch-none outline-none",
                        spaceDown
                          ? "cursor-grab"
                          : drawing
                            ? "cursor-crosshair"
                            : a.id === selected && canEdit(a)
                              ? "cursor-move"
                              : "cursor-pointer",
                      )
                }
              >
                {/* The hit area: the shape's line plus a margin (16 px wide, 24 on touch); a point is 36 px, 44 on touch. */}
                {d && (
                  <path
                    d={d}
                    {...ns}
                    stroke="transparent"
                    pointerEvents="stroke"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    className="[stroke-width:--spacing(4)] any-pointer-coarse:[stroke-width:--spacing(6)]"
                  />
                )}
                {pts.length > 0 && (
                  <path
                    d={nub(pts)}
                    {...ns}
                    stroke="transparent"
                    pointerEvents="stroke"
                    strokeLinecap="round"
                    className={cn(
                      a.shape.type === "point"
                        ? "[stroke-width:var(--h-sm)] any-pointer-coarse:[stroke-width:var(--h-md)]"
                        : "[stroke-width:--spacing(4)] any-pointer-coarse:[stroke-width:--spacing(6)]",
                    )}
                  />
                )}
              </g>
            )
          })}
        </svg>
      )}
      {editing && !drawing && !drafting && selectedMark && canEdit(selectedMark.a) && (
        // The handles' hit areas, in CSS pixels so they keep their size at any zoom: 24 px, 44 on touch. Not Tab stops: the
        // keys resize. Drawn in the marks' layer (Mark), under these.
        <div aria-hidden="true" data-slot="annotated-image-handles" className="pointer-events-none absolute inset-0">
          {grips(selectedMark.a.shape).map((g) => (
            <div
              key={g.key}
              data-handle={g.key}
              style={{ left: percent(g.at[0] / width), top: percent(g.at[1] / height) }}
              onPointerDown={(e) => press(e, selectedMark.a.id, g.grab)}
              className={cn(
                "pointer-events-auto absolute size-6 -translate-x-1/2 -translate-y-1/2 touch-none any-pointer-coarse:size-(--h-md)",
                g.cursor,
              )}
            />
          ))}
        </div>
      )}
      {editing && (
        <span hidden id={`${describedBy}-edit`}>
          {labels.editKeys}
        </span>
      )}
      {selectable && annotations.some((a) => a.description) && (
        <div hidden>
          {ordered.map(
            ({ a }, i) =>
              a.description && (
                <span key={a.id} id={`${describedBy}-${i}`}>
                  {a.description}
                </span>
              ),
          )}
        </div>
      )}
    </>
  )
  const name = selectable ? label : `${label}. ${summary}`

  return (
    <div
      ref={rootRef}
      data-slot="annotated-image"
      className={cn("flex w-full flex-col gap-3", className)}
      {...(editing && {
        onKeyDown: (e: React.KeyboardEvent) => {
          if (!draftKey(e.key)) return
          e.preventDefault()
          e.stopPropagation()
        },
        onPointerEnter: () => {
          over.current = true
        },
        onPointerLeave: () => {
          over.current = false
        },
      })}
    >
      {!zoomable ? (
        <div
          role={selectable ? "group" : "img"}
          aria-label={name}
          style={ratio}
          className="relative w-full overflow-hidden rounded-xs bg-muted"
        >
          {content}
        </div>
      ) : (
        <div style={ratio} className="relative w-full">
          <div
            ref={frameRef}
            data-slot="annotated-image-frame"
            role={selectable ? "group" : "img"}
            aria-label={name}
            aria-describedby={`${describedBy}-keys`}
            tabIndex={0}
            onKeyDown={onZoomKey}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerEnd}
            onPointerCancel={onPointerEnd}
            onClickCapture={(e) => {
              if (!dragged.current) return
              dragged.current = false
              e.stopPropagation()
            }}
            // Clipped, not hidden: focus on an annotation must not scroll the frame under the stage.
            // focus-ring: the span after the frame, drawn over the picture, where its own outline would sit under the stage.
            className={cn(
              "peer absolute inset-0 overflow-clip rounded-xs bg-muted outline-none select-none",
              view.k > 1 ? "cursor-grab touch-none active:cursor-grabbing" : "touch-pan-y",
            )}
          >
            <div
              data-slot="annotated-image-stage"
              style={{
                width: percent(view.k),
                height: percent(view.k),
                left: percent(0.5 - view.x * view.k),
                top: percent(0.5 - view.y * view.k),
              }}
              // Buttons and keys glide; the wheel, a drag and a pinch follow the hand.
              className={cn(
                "absolute",
                view.glide &&
                  "transition-[width,height,left,top] duration-(--motion-base) ease-(--ease-standard) motion-reduce:transition-none",
              )}
            >
              {content}
            </div>
          </div>
          {/* The focus ink between two halo lines, as on a focused annotation, so it reads on any photo. */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden rounded-xs border-2 border-ring ring-2 inset-ring-2 ring-annotate-halo inset-ring-annotate-halo peer-focus-visible:block"
          />
          <p id={`${describedBy}-keys`} className="sr-only">
            {labels.zoomKeys}
          </p>
          <p data-slot="annotated-image-zoom-level" aria-live="polite" className="sr-only">
            {said}
          </p>
        </div>
      )}
      {editing && (
        <p data-slot="annotated-image-announce" aria-live="polite" className="sr-only">
          {told}
        </p>
      )}
      {!zoomable ? (
        legend && present.length > 0 && <AnnotationLegend kinds={present} labels={labels} />
      ) : (
        // Under the picture, never over it, where the buttons would hide marks and their words: the legend left, the zoom
        // right, and on a phone the zoom wraps under the legend as one group.
        <div data-slot="annotated-image-toolbar" className="flex flex-wrap items-center gap-x-4 gap-y-2">
          {legend && present.length > 0 && <AnnotationLegend kinds={present} labels={labels} />}
          <ButtonGroup className="ml-auto">
            <Button
              variant="outline"
              size="icon-sm"
              aria-label={labels.zoomIn}
              title={labels.zoomIn}
              disabled={view.k >= view.ceiling}
              onClick={() => zoomBy(ZOOM_STEP)}
            >
              <ZoomIn aria-hidden="true" />
            </Button>
            <Button
              variant="outline"
              size="icon-sm"
              aria-label={labels.zoomOut}
              title={labels.zoomOut}
              disabled={view.k <= 1}
              onClick={() => zoomBy(1 / ZOOM_STEP)}
            >
              <ZoomOut aria-hidden="true" />
            </Button>
            <Button variant="outline" size="icon-sm" aria-label={labels.fit} title={labels.fit} onClick={showFit}>
              <Crosshair aria-hidden="true" />
            </Button>
            <Button
              variant="outline"
              size="icon-sm"
              aria-label={labels.actualSize}
              title={labels.actualSize}
              onClick={showActual}
              className="text-xs tabular-nums"
            >
              1:1
            </Button>
          </ButtonGroup>
        </div>
      )}
    </div>
  )
}

/**
 * The legend for annotations: a sample of each line with its word, so the kinds read without colour. AnnotatedImage shows
 * it under the picture; use it on its own beside several pictures or in a toolbar. List only the kinds on screen. With
 * `onHiddenKindsChange` each entry is a toggle that shows or hides its kind.
 */
export function AnnotationLegend({
  kinds: shown = kinds,
  labels: labelsProp,
  hiddenKinds = [],
  onHiddenKindsChange,
  className,
}: {
  /** The kinds to list, in this order (default: predicted, ground truth, previous version). */
  kinds?: AnnotationKind[]
  labels?: Partial<Pick<AnnotatedImageLabels, "predicted" | "truth" | "previous" | "legend">>
  /** With `onHiddenKindsChange`: the kinds turned off. They stay listed, so they can be turned back on. */
  hiddenKinds?: AnnotationKind[]
  /** Makes each entry a toggle. Leave out of the annotations you pass to AnnotatedImage the kinds it hides. */
  onHiddenKindsChange?: (kinds: AnnotationKind[]) => void
  className?: string
}) {
  const labels = { ...defaultLabels, ...labelsProp }
  return (
    <ul
      data-slot="annotation-legend"
      aria-label={labels.legend}
      className={cn("flex flex-wrap gap-x-4 gap-y-2 text-sm", onHiddenKindsChange && "gap-x-2", className)}
    >
      {shown
        .filter((k) => kinds.includes(k))
        .map((k) => {
          const s = style[k]
          const off = hiddenKinds.includes(k)
          const line = { x1: 3, y1: 8, x2: 29, y2: 8, strokeDasharray: s.dash, strokeLinecap: s.cap }
          const entry = (
            <>
              {/* The line on a halo-coloured plate, as it is drawn on the picture; faded while its kind is hidden. */}
              <svg
                viewBox="0 0 32 16"
                aria-hidden="true"
                className={cn(
                  "h-4 w-8 shrink-0 rounded-2xs bg-annotate-halo ring-1 ring-border",
                  onHiddenKindsChange && off && "opacity-40",
                )}
              >
                <g style={k === "previous" ? fade : undefined}>
                  <line {...line} className={s.ink} strokeWidth={2} />
                </g>
              </svg>
              <span>{labels[k]}</span>
            </>
          )
          return (
            <li key={k} className="flex items-center gap-2">
              {onHiddenKindsChange ? (
                <Toggle
                  pressed={!off}
                  onPressedChange={(on) =>
                    onHiddenKindsChange(on ? hiddenKinds.filter((h) => h !== k) : [...hiddenKinds, k])
                  }
                  className="font-normal"
                >
                  {entry}
                </Toggle>
              ) : (
                entry
              )}
            </li>
          )
        })}
    </ul>
  )
}
