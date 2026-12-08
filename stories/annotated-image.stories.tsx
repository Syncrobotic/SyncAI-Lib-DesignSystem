import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Undo2 } from "lucide-react"
import {
  AnnotatedImage,
  type Annotation,
  type AnnotationChange,
  type AnnotationKind,
  type AnnotationTool,
  AnnotationLegend,
} from "@/registry/syncrobotic/ui/annotated-image"
import { Button } from "@/registry/syncrobotic/ui/button"
import { DescriptionList } from "@/registry/syncrobotic/ui/description-list"
import { AnimatedHeight } from "@/registry/syncrobotic/ui/reveal"
import { ToggleGroup, ToggleGroupItem } from "@/registry/syncrobotic/ui/toggle-group"
import { brokenPhoto, warehouseFrame } from "./placeholder-photos"

const meta: Meta = { title: "Display/Annotated image" }
export default meta
type S = StoryObj

const W = 640
const H = 480
const svg = (body: string) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">${body}</svg>`)}`
const frame = warehouseFrame
// A depth map of the same frame, near is light: what a stereo camera adds beside the picture.
const depth = svg(
  `<defs><linearGradient id="d" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="black"/><stop offset="1" stop-color="white"/></linearGradient></defs>` +
    `<rect width="640" height="480" fill="url(#d)"/><rect x="120" y="168" width="72" height="236" fill="silver"/><rect x="326" y="220" width="236" height="190" fill="gainsboro"/>`,
)

const box = (x: number, y: number, width: number, height: number) => ({ type: "box" as const, x, y, width, height })

/** An evaluation: the model found the person and the forklift, missed the pallet, and saw a person in the shelving. */
const evaluation: Annotation[] = [
  { id: "t-person", kind: "truth", label: "person", shape: box(118, 166, 74, 238) },
  { id: "p-person", kind: "predicted", label: "person", score: 0.92, shape: box(114, 160, 82, 246) },
  { id: "t-forklift", kind: "truth", label: "forklift", shape: box(328, 218, 236, 196) },
  { id: "p-forklift", kind: "predicted", label: "forklift", score: 0.88, shape: box(336, 226, 222, 182) },
  { id: "t-pallet", kind: "truth", label: "pallet", shape: box(226, 358, 82, 62) },
  { id: "p-shelf", kind: "predicted", label: "person", score: 0.41, shape: box(540, 96, 76, 150) },
]

/** Predicted against ground truth on one picture: solid lines are the model, dashed the labels a person drew. */
export const AnnotatedImageEvaluation: S = {
  render: () => (
    <AnnotatedImage src={frame} width={W} height={H} label="Camera 2, aisle 3, 14:08" annotations={evaluation} />
  ),
}

/** The legend as toggles: the person's own boxes first, and either layer hidden to compare the other with them. */
function LayerToggles() {
  const [hidden, setHidden] = React.useState<AnnotationKind[]>([])
  return (
    <div className="flex flex-col gap-2">
      <AnnotatedImage
        src={frame}
        width={W}
        height={H}
        label="Camera 2, aisle 3, 14:08"
        legend={false}
        annotations={evaluation.filter((a) => !hidden.includes(a.kind))}
      />
      <AnnotationLegend kinds={["truth", "predicted"]} hiddenKinds={hidden} onHiddenKindsChange={setHidden} />
    </div>
  )
}
export const AnnotatedImageLayerToggles: S = { render: () => <LayerToggles /> }

/** The same frame against the previous version of the model: last version dotted and faded under this one. */
export const AnnotatedImagePreviousVersion: S = {
  render: () => (
    <AnnotatedImage
      src={frame}
      width={W}
      height={H}
      label="Camera 2, aisle 3, 14:08, model v3 against v2"
      annotations={[
        { id: "v2-person", kind: "previous", label: "person", score: 0.71, shape: box(104, 176, 98, 220) },
        { id: "v3-person", kind: "predicted", label: "person", score: 0.92, shape: box(114, 160, 82, 246) },
        { id: "v2-forklift", kind: "previous", label: "forklift", score: 0.64, shape: box(352, 238, 190, 166) },
        { id: "v3-forklift", kind: "predicted", label: "forklift", score: 0.88, shape: box(336, 226, 222, 182) },
        { id: "v2-pallet", kind: "previous", label: "pallet", score: 0.55, shape: box(222, 352, 90, 70) },
      ]}
    />
  ),
}

const joints: ([number, number] | null)[] = [
  [155, 190], // 0 head
  [155, 212], // 1 neck
  [134, 218], // 2 left shoulder
  [176, 218], // 3 right shoulder
  [127, 262], // 4 left elbow
  [183, 262], // 5 right elbow
  [127, 304], // 6 left wrist
  [183, 304], // 7 right wrist
  [143, 332], // 8 left hip
  [167, 332], // 9 right hip
  [143, 368], // 10 left knee
  [167, 368], // 11 right knee
  [143, 400], // 12 left ankle
  null, // 13 right ankle: behind the pallet's shadow, not visible
]
const bones: [number, number][] = [
  [0, 1],
  [1, 2],
  [1, 3],
  [2, 4],
  [4, 6],
  [3, 5],
  [5, 7],
  [2, 8],
  [3, 9],
  [8, 9],
  [8, 10],
  [10, 12],
  [9, 11],
  [11, 13],
]
const nudge = (p: [number, number] | null, dx: number, dy: number): [number, number] | null =>
  p ? [p[0] + dx, p[1] + dy] : null

/** A pose: keypoints joined by the skeleton, in the same line styles. A keypoint that is not visible is left out, with its bones. */
export const AnnotatedImageKeypoints: S = {
  render: () => (
    <AnnotatedImage
      src={frame}
      width={W}
      height={H}
      label="Camera 2, aisle 3, 14:08, pose of the person"
      annotations={[
        {
          id: "t-pose",
          kind: "truth",
          label: "person",
          shape: { type: "keypoints", points: joints.map((p, i) => nudge(p, i % 2 ? 3 : -3, 4)), skeleton: bones },
        },
        {
          id: "p-pose",
          kind: "predicted",
          label: "person",
          score: 0.86,
          shape: { type: "keypoints", points: joints, skeleton: bones },
        },
      ]}
    />
  ),
}

const review: Annotation[] = [
  ...evaluation,
  {
    id: "p-spill",
    kind: "predicted",
    label: "spill",
    score: 0.67,
    shape: { type: "point", x: 404, y: 448 },
  },
  {
    id: "t-zone",
    kind: "truth",
    label: "walkway",
    shape: {
      type: "polygon",
      points: [
        [296, 292],
        [326, 292],
        [236, 478],
        [190, 478],
      ],
    },
  },
]
const kindWord = { predicted: "Predicted", truth: "Ground truth", previous: "Previous version" } as const

function Review({ showLabels }: { showLabels?: "all" | "selected" }) {
  const [selected, setSelected] = React.useState<string | null>("p-forklift")
  const a = review.find((x) => x.id === selected)
  return (
    <div className="flex flex-col gap-4">
      <AnnotatedImage
        src={frame}
        width={W}
        height={H}
        label="Camera 2, aisle 3, 14:08"
        annotations={review}
        selectedId={selected}
        onSelectedChange={setSelected}
        showLabels={showLabels}
      />
      {a ? (
        <DescriptionList
          items={[
            { label: "Class", value: a.label },
            { label: "Source", value: kindWord[a.kind] },
            { label: "Score", value: a.score === undefined ? "Labelled by hand" : a.score.toFixed(2) },
          ]}
        />
      ) : (
        <p className="text-sm text-muted-foreground">
          Select an annotation to see its details. Tab to the picture, then use the arrow keys.
        </p>
      )}
    </div>
  )
}

/** Review: each annotation is a button. Tab reaches the picture once; the arrows move in reading order, Enter selects, Esc clears. */
export const AnnotatedImageSelectable: S = { render: () => <Review /> }

/** A crowded picture: only the selected annotation shows its word; every word is still read out. */
export const AnnotatedImageLabelsSelectedOnly: S = { render: () => <Review showLabels="selected" /> }

/** A raster layer between the picture and the marks: a depth map at 50 %. */
export const AnnotatedImageDepthOverlay: S = {
  render: () => (
    <AnnotatedImage
      src={frame}
      width={W}
      height={H}
      label="Camera 2, aisle 3, 14:08"
      annotations={evaluation.filter((a) => a.kind === "predicted")}
      overlays={[{ src: depth, label: "Depth", opacity: 0.5 }]}
    />
  ),
}

/** Loading: the box at the picture's aspect ratio, breathing, so nothing moves when it arrives. */
export const AnnotatedImageLoading: S = {
  render: () => <AnnotatedImage loading width={W} height={H} label="Camera 2, aisle 3, 14:08" annotations={[]} />,
}

/** The picture could not load: the annotations are hidden, since there is nothing to check them against. */
export const AnnotatedImageFailed: S = {
  render: () => (
    <AnnotatedImage src={brokenPhoto} width={W} height={H} label="Camera 2, aisle 3, 14:08" annotations={evaluation} />
  ),
}

function Gallery() {
  const [failed, setFailed] = React.useState<string[]>([])
  const pictures = [
    { id: "c2", src: frame, label: "Camera 2, aisle 3, 14:08" },
    { id: "c5", src: brokenPhoto, label: "Camera 5, dock, 14:08" },
  ]
  return (
    <div className="flex flex-col gap-3">
      <p role="status" className="text-sm text-muted-foreground">
        {failed.length
          ? `${failed.length} of ${pictures.length} pictures could not be loaded`
          : `${pictures.length} pictures`}
      </p>
      <ul className="grid gap-4 sm:grid-cols-2">
        {pictures.map((p) => (
          <li key={p.id}>
            <AnnotatedImage
              src={p.src}
              width={W}
              height={H}
              label={p.label}
              annotations={evaluation}
              legend={false}
              showLabels="none"
              onLoadError={() => setFailed((f) => (f.includes(p.id) ? f : [...f, p.id]))}
            />
          </li>
        ))}
      </ul>
    </div>
  )
}

/** A gallery that counts its failures: `onLoadError` is called once when a picture's failed state shows. Pictures load lazily. */
export const AnnotatedImageLoadErrors: S = { render: () => <Gallery /> }

/**
 * Zoom in place, for details too small at the fitted size: a mouse wheel or a pinch over the picture (no click first), the
 * buttons, or the keys (+ and −, Shift+1 to fit, Shift+0 for 1:1, arrows to move). Zoomed in, a trackpad's two-finger move
 * or a drag pans; fitted, a two-finger move scrolls the page. The marks grow with the picture; their
 * lines stay 2 px. The same picture element: nothing is fetched again, downloaded or opened in a tab.
 */
export const AnnotatedImageZoom: S = {
  render: () => (
    <AnnotatedImage src={frame} width={W} height={H} label="Camera 2, aisle 3, 14:08" annotations={review} zoom />
  ),
}

const plate: Annotation = {
  id: "p-plate",
  kind: "predicted",
  label: "plate",
  score: 0.77,
  shape: {
    type: "quad",
    points: [
      [440, 330],
      [492, 334],
      [491, 350],
      [439, 346],
    ],
  },
}
const pre: Annotation[] = [...review.filter((a) => a.kind === "predicted" || a.id === "t-zone"), plate]
const tools: { value: AnnotationTool; label: string }[] = [
  { value: "select", label: "Select" },
  { value: "box", label: "Box" },
  { value: "polygon", label: "Polygon" },
  { value: "quad", label: "Quad" },
  { value: "point", label: "Point" },
]
const hints: Record<AnnotationTool, string> = {
  select:
    "Drag a mark or its handles. Arrows move the selected mark, Shift and the arrows resize a box, [ and ] pick a point of a polygon or quad, Delete removes.",
  box: "Drag, or click two opposite corners.",
  polygon: "Click each point; Enter or the first point closes it, Esc cancels.",
  quad: "Click the four corners.",
  point: "Click where the point goes.",
}

function Edit({
  start = pre,
  selected,
  tool: first = "select",
}: {
  start?: Annotation[]
  selected?: string
  tool?: AnnotationTool
}) {
  const [marks, setMarks] = React.useState(start)
  const [history, setHistory] = React.useState<{ marks: Annotation[]; change: AnnotationChange }[]>([])
  const [tool, setTool] = React.useState<AnnotationTool>(first)
  const [cls, setCls] = React.useState("person")
  const undo = history[history.length - 1]
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <ToggleGroup
          type="single"
          size="sm"
          value={tool}
          onValueChange={(v) => v && setTool(v as AnnotationTool)}
          aria-label="Tool"
        >
          {tools.map((t) => (
            <ToggleGroupItem key={t.value} value={t.value}>
              {t.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <ToggleGroup type="single" size="sm" value={cls} onValueChange={(v) => v && setCls(v)} aria-label="Class">
          {["person", "forklift", "plate"].map((c) => (
            <ToggleGroupItem key={c} value={c}>
              {c}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <Button
          variant="outline"
          size="sm"
          disabled={!undo}
          onClick={() => {
            if (!undo) return
            setMarks(undo.marks)
            setHistory(history.slice(0, -1))
          }}
        >
          <Undo2 aria-hidden="true" /> Undo
        </Button>
      </div>
      {/* Each tool's hint is a different length: the picture under it moves smoothly when one wraps to more lines. */}
      <AnimatedHeight>
        <p className="text-sm text-muted-foreground">{hints[tool]}</p>
      </AnimatedHeight>
      <AnnotatedImage
        src={frame}
        width={W}
        height={H}
        label="Camera 2, aisle 3, 14:08"
        annotations={marks}
        defaultSelectedId={selected}
        onAnnotationsChange={(next, change) => {
          setHistory([...history, { marks, change }])
          setMarks(next)
        }}
        tool={tool}
        onToolChange={setTool}
        newAnnotation={{ label: cls }}
        zoom
      />
    </div>
  )
}

/**
 * Correcting a model: `onAnnotationsChange` makes the marks editable and hands back each finished change, so the page
 * keeps the list and its undo. The tools and the class are the page's own toolbar. A box is a drag or two clicks; a
 * changed mark turns dashed, as a person's labels are.
 */
export const AnnotatedImageEdit: S = { render: () => <Edit selected="p-forklift" /> }
