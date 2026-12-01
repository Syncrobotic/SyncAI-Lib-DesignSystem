import * as React from "react"
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { MediaPlayer, formatMediaTime, type MediaMarker } from "@/registry/syncrobotic/ui/media-player"

// The DOM here does not play media. Stand in for the browser: play() and pause() flip `paused` and fire the events a
// browser fires, so the player reacts to events, as it does for real.
const paused = new WeakMap<HTMLMediaElement, boolean>()
let play: ReturnType<typeof vi.fn>
let pause: ReturnType<typeof vi.fn>
let load: ReturnType<typeof vi.fn>
let requestFullscreen: ReturnType<typeof vi.fn>

beforeEach(() => {
  play = vi.fn(function (this: HTMLMediaElement) {
    paused.set(this, false)
    this.dispatchEvent(new Event("play"))
    return Promise.resolve()
  })
  pause = vi.fn(function (this: HTMLMediaElement) {
    paused.set(this, true)
    this.dispatchEvent(new Event("pause"))
  })
  load = vi.fn()
  requestFullscreen = vi.fn(() => Promise.resolve())
  vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(play as never)
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(pause as never)
  vi.spyOn(HTMLMediaElement.prototype, "load").mockImplementation(load as never)
  Object.defineProperty(HTMLMediaElement.prototype, "paused", {
    configurable: true,
    get() {
      return paused.get(this) ?? true
    },
  })
  Object.defineProperty(HTMLElement.prototype, "requestFullscreen", {
    configurable: true,
    writable: true,
    value: requestFullscreen,
  })
})
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.useRealTimers()
})

const markers: MediaMarker[] = [
  { time: 2, label: "Patrol started" },
  { time: 42, label: "Obstacle" },
]
const setup = (props: Partial<React.ComponentProps<typeof MediaPlayer>> = {}) => {
  const view = render(<MediaPlayer label="Patrol dog 7F3A, front camera" src="/clip.webm" duration={60} {...props} />)
  const frame = screen.getByRole("region", { name: "Patrol dog 7F3A, front camera" })
  const video = view.container.querySelector("video")!
  return { ...view, frame, video }
}
const key = (el: Element, k: string) => fireEvent.keyDown(el, { key: k })
const time = (c: HTMLElement) =>
  ["current", "total"].map((s) => c.querySelector(`[data-slot=media-player-${s}]`)!.textContent)

/** A marker's accessible name. In the list: its time, a space, its label, by content (no separator span, which a browser
 * reads "0:42 , Obstacle"). On the timeline: `labels.marker`, "0:42, Obstacle" by default. */
const listed = (time: string, label: string) =>
  new RegExp(`^${time},? ${label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`)

describe("formatMediaTime", () => {
  it("writes a clock, with hours only when there are some", () => {
    expect(formatMediaTime(0)).toBe("0:00")
    expect(formatMediaTime(42.9)).toBe("0:42")
    expect(formatMediaTime(725)).toBe("12:05")
    expect(formatMediaTime(3729)).toBe("1:02:09")
    expect(formatMediaTime(NaN)).toBe("–:––")
    expect(formatMediaTime(Infinity)).toBe("–:––")
  })
})

describe("MediaPlayer keyboard", () => {
  it("plays and pauses with Space and K while focus is in the player", () => {
    const { frame } = setup()
    frame.focus()
    key(frame, " ")
    expect(play).toHaveBeenCalledTimes(1)
    expect(screen.getByRole("button", { name: "Pause" })).toBeTruthy()
    key(frame, "k")
    expect(pause).toHaveBeenCalledTimes(1)
    expect(screen.getByRole("button", { name: "Play" })).toBeTruthy()
  })

  it("ignores keys pressed outside the player", () => {
    setup()
    key(document.body, " ")
    key(document.body, "k")
    key(document.body, "m")
    expect(play).not.toHaveBeenCalled()
    expect(screen.getByRole("button", { name: "Mute" })).toBeTruthy()
  })

  it("lets Space press the focused button instead of playing", () => {
    setup()
    const mute = screen.getByRole("button", { name: "Mute" })
    mute.focus()
    key(mute, " ")
    expect(play).not.toHaveBeenCalled()
    // K still plays from a button.
    key(mute, "k")
    expect(play).toHaveBeenCalledTimes(1)
  })

  it("moves 5 s with the arrows, 10 s with J and L, within the clip", () => {
    const { frame, video } = setup()
    key(frame, "ArrowRight")
    expect(video.currentTime).toBe(5)
    key(frame, "l")
    expect(video.currentTime).toBe(15)
    key(frame, "ArrowLeft")
    expect(video.currentTime).toBe(10)
    key(frame, "j")
    key(frame, "j")
    expect(video.currentTime).toBe(0)
    for (let i = 0; i < 8; i++) key(frame, "L")
    expect(video.currentTime).toBe(60)
  })

  it("takes the arrows on the timeline too, so they move 5 s and not one step", () => {
    const { video } = setup()
    const timeline = screen.getByRole("slider", { name: "Position in clip" })
    key(timeline, "ArrowRight")
    expect(video.currentTime).toBe(5)
    expect(timeline.getAttribute("aria-valuetext")).toBe("0:05 of 1:00")
  })

  it("mutes with M and goes full screen with F", () => {
    const { frame, video } = setup()
    key(frame, "m")
    expect(video.muted).toBe(true)
    expect(screen.getByRole("button", { name: "Unmute" })).toBeTruthy()
    key(frame, "M")
    expect(video.muted).toBe(false)
    key(frame, "f")
    expect(requestFullscreen).toHaveBeenCalledTimes(1)
  })

  it("leaves modified keys to the browser", () => {
    const { frame } = setup()
    fireEvent.keyDown(frame, { key: "f", ctrlKey: true })
    fireEvent.keyDown(frame, { key: "k", metaKey: true })
    expect(requestFullscreen).not.toHaveBeenCalled()
    expect(play).not.toHaveBeenCalled()
  })

  it("steps the speed through 0.5, 1, 1.5 and 2", () => {
    const { video } = setup()
    const speed = () => screen.getByRole("button", { name: /^Playback speed/ })
    expect(speed().getAttribute("aria-label")).toBe("Playback speed 1×")
    fireEvent.click(speed())
    expect(video.playbackRate).toBe(1.5)
    fireEvent.click(speed())
    fireEvent.click(speed())
    expect(video.playbackRate).toBe(0.5)
    expect(speed().textContent).toBe("0.5×")
  })
})

describe("MediaPlayer markers", () => {
  it("lists markers under the player, and a marker jumps there", () => {
    const { video } = setup({ markers })
    const list = screen.getByRole("list", { name: "Events in this clip" })
    const items = list.querySelectorAll("button")
    expect([...items].map((b) => b.textContent)).toEqual(["0:02 Patrol started", "0:42 Obstacle"])
    fireEvent.click(items[1])
    expect(video.currentTime).toBe(42)
  })

  it("draws a tick per marker on the timeline, hidden from screen readers and the Tab order", () => {
    const { container, video } = setup({ markers })
    const ticks = container.querySelectorAll<HTMLButtonElement>(
      '[data-slot=media-player-controls] button[aria-hidden="true"]',
    )
    expect(ticks).toHaveLength(2)
    expect(ticks[1].tabIndex).toBe(-1)
    fireEvent.click(ticks[1])
    expect(video.currentTime).toBe(42)
  })
})

describe("MediaPlayer range markers", () => {
  const windows: MediaMarker[] = [
    { time: 12, end: 30, label: "Person in path" },
    { time: 42, label: "Obstacle" },
  ]
  const marks = (c: HTMLElement) => [...c.querySelectorAll<HTMLButtonElement>("[data-slot=media-player-marker]")]

  it("draws a marker with an end as a band from start to end, and a press goes to its start", () => {
    const { container, video } = setup({ markers: windows })
    const [band, tick] = marks(container)
    expect(band!.style.left).toBe("20%")
    expect(band!.style.width).toBe("30%")
    // A tick is placed by its centre and has no width of its own.
    expect(tick!.style.left).toBe("70%")
    expect(tick!.style.width).toBe("")
    fireEvent.click(band!)
    expect(video.currentTime).toBe(12)
  })

  it("names a window by its time range, in the list and on hover", () => {
    const { container } = setup({ markers: windows })
    const item = screen.getByRole("button", { name: listed("0:12–0:30", "Person in path") })
    expect(item.textContent).toBe("0:12–0:30 Person in path")
    expect(screen.getByRole("button", { name: listed("0:42", "Obstacle") })).toBeTruthy()
    // The drawn label shown on hover and focus says the same.
    expect(marks(container)[0]!.textContent).toBe("0:12–0:30, Person in path")
  })

  it("keeps the band inside the timeline, and draws a window that ends where it starts as a tick", () => {
    const { container } = setup({
      markers: [
        { time: 50, end: 90, label: "Stopped until the end" },
        { time: 20, end: 20, label: "Bump" },
      ],
    })
    const [band, tick] = marks(container)
    expect(band!.style.left).toMatch(/^83\.3/)
    expect(Number.parseFloat(band!.style.width)).toBeCloseTo(100 / 6)
    expect(tick!.style.width).toBe("")
    expect(screen.getByRole("button", { name: listed("0:20", "Bump") })).toBeTruthy()
  })
})

describe("MediaPlayer marker list", () => {
  const three: MediaMarker[] = [...markers, { time: 50, end: 55, label: "Path clear" }]

  it("lists the markers by default", () => {
    setup({ markers: three })
    expect(screen.getByRole("list", { name: "Events in this clip" }).querySelectorAll("li")).toHaveLength(3)
    expect(screen.queryByRole("button", { name: "3 events" })).toBeNull()
  })

  it("folds the list behind a disclosure that says how many there are", () => {
    const { video } = setup({ markers: three, markerList: "collapsed" })
    const disclosure = screen.getByRole("button", { name: "3 events" })
    expect(disclosure.getAttribute("aria-expanded")).toBe("false")
    expect(screen.queryByRole("list")).toBeNull()
    fireEvent.click(disclosure)
    expect(disclosure.getAttribute("aria-expanded")).toBe("true")
    const list = screen.getByRole("list", { name: "Events in this clip" })
    expect(list.querySelectorAll("li")).toHaveLength(3)
    fireEvent.click(screen.getByRole("button", { name: listed("0:50–0:55", "Path clear") }))
    expect(video.currentTime).toBe(50)
  })

  it("says 1 event for one", () => {
    setup({ markers: [markers[0]!], markerList: "collapsed" })
    expect(screen.getByRole("button", { name: "1 event" })).toBeTruthy()
  })

  it("leaves the list out with none, and the marks on the timeline take the keyboard and a name instead", () => {
    const { container, video } = setup({ markers: three, markerList: "none" })
    expect(screen.queryByRole("list")).toBeNull()
    expect(screen.queryByRole("button", { name: /markers$/ })).toBeNull()
    const band = screen.getByRole("button", { name: listed("0:50–0:55", "Path clear") })
    const tick = screen.getByRole("button", { name: listed("0:42", "Obstacle") })
    expect(band.tabIndex).toBe(0)
    expect(tick.getAttribute("aria-hidden")).toBeNull()
    expect(container.querySelectorAll("[data-slot=media-player-marker][aria-hidden]")).toHaveLength(0)
    fireEvent.click(band)
    expect(video.currentTime).toBe(50)
  })
})

describe("MediaPlayer duration before metadata", () => {
  const tickAt = (c: HTMLElement) => c.querySelector<HTMLElement>("[data-slot=media-player-marker]")?.style.left

  it("places the markers from the duration prop before the file's metadata arrives", () => {
    const { container } = setup({ markers: [{ time: 42, label: "Obstacle" }], preload: "none" })
    expect(tickAt(container)).toBe("70%")
  })

  it("lets the file's own length win once its metadata arrives, and keeps it when the hint changes later", () => {
    const { container, video, rerender } = setup({ markers: [{ time: 42, label: "Obstacle" }] })
    Object.defineProperty(video, "duration", { configurable: true, value: 120 })
    fireEvent(video, new Event("loadedmetadata"))
    expect(tickAt(container)).toBe("35%")
    expect(time(container)).toEqual(["0:00", "2:00"])
    rerender(
      <MediaPlayer
        label="Patrol dog 7F3A, front camera"
        src="/clip.webm"
        duration={90}
        markers={[{ time: 42, label: "Obstacle" }]}
      />,
    )
    expect(tickAt(container)).toBe("35%")
  })

  it("draws no marks without a length, and lists them all the same", () => {
    const { container } = setup({ markers, duration: undefined })
    expect(tickAt(container)).toBeUndefined()
    expect(screen.getByRole("list", { name: "Events in this clip" }).querySelectorAll("li")).toHaveLength(2)
  })

  it("draws them once a hint arrives after the first render", () => {
    const { container, rerender } = setup({ markers, duration: undefined })
    rerender(<MediaPlayer label="Patrol dog 7F3A, front camera" src="/clip.webm" duration={60} markers={markers} />)
    expect(tickAt(container)).toBe(`${(2 / 60) * 100}%`)
  })
})

describe("MediaPlayer states", () => {
  it("shows a spinner and no controls while the clip's link loads", () => {
    vi.useFakeTimers()
    const { container, video } = setup({ src: undefined, loading: true })
    act(() => void vi.advanceTimersByTime(300))
    expect(screen.getByRole("status", { name: "Loading clip" })).toBeTruthy()
    expect(container.querySelector("[data-slot=media-player-controls]")).toBeNull()
    expect(video.getAttribute("src")).toBeNull()
  })

  it("says Buffering while playback waits for data", () => {
    vi.useFakeTimers()
    const { frame, video } = setup()
    key(frame, " ")
    fireEvent(video, new Event("waiting"))
    act(() => void vi.advanceTimersByTime(300))
    expect(screen.getByRole("status", { name: "Buffering" })).toBeTruthy()
    fireEvent(video, new Event("playing"))
    expect(screen.queryByRole("status", { name: "Buffering" })).toBeNull()
  })

  it("says why a clip is unavailable, with a retry only when one is given", () => {
    const { rerender } = render(<MediaPlayer label="Clip" unavailable="the robot uploads it when it next docks." />)
    expect(screen.getByText("Clip unavailable:")).toBeTruthy()
    expect(screen.getByText("the robot uploads it when it next docks.")).toBeTruthy()
    expect(screen.queryByRole("button", { name: "Reload clip" })).toBeNull()
    const onRetry = vi.fn()
    rerender(<MediaPlayer label="Clip" unavailable="the download link expired." onRetry={onRetry} />)
    fireEvent.click(screen.getByRole("button", { name: "Reload clip" }))
    expect(onRetry).toHaveBeenCalledTimes(1)
  })

  it("turns a playback error into an alert with a retry that reloads the clip", () => {
    const { video, container } = setup()
    Object.defineProperty(video, "error", { configurable: true, value: { code: 4 } })
    fireEvent(video, new Event("error"))
    const alert = screen.getByRole("alert")
    expect(alert.textContent).toContain("Clip unavailable:")
    expect(alert.textContent).toContain("not a video this browser plays")
    expect(container.querySelector("[data-slot=media-player-controls]")).toBeNull()
    // Keys do nothing while there is nothing to play.
    key(screen.getByRole("region"), " ")
    expect(play).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole("button", { name: "Reload clip" }))
    expect(load).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole("alert")).toBeNull()
  })

  it("shows the length from the record before the file's metadata", () => {
    const { container } = setup({ preload: "none" })
    expect(time(container)).toEqual(["0:00", "1:00"])
  })

  it("opens at startAt", () => {
    const { container } = setup({ startAt: 40 })
    expect(time(container)).toEqual(["0:40", "1:00"])
  })

  // A server-rendered page: the browser loads the metadata before React attaches its listeners, so loadedmetadata has
  // already fired by the time the player mounts. The picture must still be at startAt, not at 0:00 under a "0:40".
  it("seeks to startAt when the metadata arrived before it mounted", () => {
    Object.defineProperty(HTMLMediaElement.prototype, "readyState", { configurable: true, get: () => 1 })
    try {
      const { video } = setup({ startAt: 40 })
      expect(video.currentTime).toBe(40)
    } finally {
      delete (HTMLMediaElement.prototype as { readyState?: number }).readyState
    }
  })
})

describe("MediaPlayer autoplay and controls", () => {
  const motion = (reduce: boolean) =>
    vi.spyOn(window, "matchMedia").mockImplementation(
      (q: string) =>
        ({
          matches: reduce && q.includes("reduce"),
          media: q,
          addEventListener() {},
          removeEventListener() {},
        }) as unknown as MediaQueryList,
    )

  it("autoplays muted", () => {
    motion(false)
    const { video } = setup({ autoPlay: true })
    expect(play).toHaveBeenCalledTimes(1)
    expect(video.muted).toBe(true)
  })

  it("never autoplays for someone who asked for reduced motion", () => {
    motion(true)
    setup({ autoPlay: true })
    expect(play).not.toHaveBeenCalled()
  })

  it("hides the controls while playing once the pointer rests, but not while a finger is on them", () => {
    vi.useFakeTimers()
    const { container, frame } = setup()
    const state = () => frame.getAttribute("data-controls")
    expect(state()).toBe("shown") // paused
    act(() => void fireEvent.click(screen.getByRole("button", { name: "Play" })))
    // The click focused nothing here (no real focus in this DOM), so only the pointer keeps them.
    fireEvent.pointerMove(frame, { pointerType: "mouse" })
    expect(state()).toBe("shown")
    act(() => void vi.advanceTimersByTime(2500))
    expect(state()).toBe("hidden")

    const controls = container.querySelector("[data-slot=media-player-controls]")!
    fireEvent.pointerDown(controls, { pointerType: "touch" })
    act(() => void vi.advanceTimersByTime(10000))
    expect(state()).toBe("shown")
    act(() => void window.dispatchEvent(new Event("pointerup")))
    act(() => void vi.advanceTimersByTime(2400))
    expect(state()).toBe("shown")
    act(() => void vi.advanceTimersByTime(100))
    expect(state()).toBe("hidden")
  })

  it("keeps the controls while focus is inside", () => {
    vi.useFakeTimers()
    const { frame } = setup()
    key(frame, " ")
    act(() => void vi.advanceTimersByTime(3000))
    fireEvent.focus(screen.getByRole("button", { name: "Pause" }))
    expect(frame.getAttribute("data-controls")).toBe("shown")
  })
})
