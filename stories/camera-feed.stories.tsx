import type { Meta, StoryObj } from "@storybook/react-vite"
import { CameraFeed } from "@/registry/syncrobotic/ui/camera-feed"
import { stillLabels, useDemoStream } from "./camera-demo"

const meta: Meta = { title: "Display/Camera feed" }
export default meta
type S = StoryObj

/** A robot's front camera, live, with the latency the app measured. Snapshot saves the frame on screen. */
export const CameraFeedLive: S = {
  render: function Render() {
    const stream = useDemoStream()
    return (
      <CameraFeed
        label="Front camera"
        source="Patrol dog 7F3A"
        stream={stream}
        status={stream ? "live" : "connecting"}
        latencyMs={180}
        onSnapshot={() => {}}
      />
    )
  },
}

/** Detections drawn over the picture: the overlay layer is the video box, so the marks sit on the picture at any size. */
export const CameraFeedWithOverlay: S = {
  render: function Render() {
    const stream = useDemoStream()
    return (
      <CameraFeed
        label="Front camera"
        source="Forklift 2"
        stream={stream}
        status={stream ? "live" : "connecting"}
        latencyMs={240}
      >
        <svg viewBox="0 0 640 360" className="size-full" aria-hidden="true">
          <line x1="320" y1="160" x2="320" y2="200" stroke="var(--annotate-halo)" strokeWidth="4" />
          <line x1="300" y1="180" x2="340" y2="180" stroke="var(--annotate-halo)" strokeWidth="4" />
          <line x1="320" y1="160" x2="320" y2="200" stroke="var(--annotate-predicted)" strokeWidth="2" />
          <line x1="300" y1="180" x2="340" y2="180" stroke="var(--annotate-predicted)" strokeWidth="2" />
          <rect x="10" y="80" width="130" height="36" fill="none" stroke="var(--annotate-halo)" strokeWidth="4" />
          <rect x="10" y="80" width="130" height="36" fill="none" stroke="var(--annotate-predicted)" strokeWidth="2" />
        </svg>
      </CameraFeed>
    )
  },
}

/** Waiting for the first frame: the box keeps its size, the state spins blue, nothing to press yet. */
export const CameraFeedConnecting: S = {
  render: () => <CameraFeed label="Front camera" source="Patrol dog 7F3A" status="connecting" />,
}

/** The connection is up but frames stopped: the last picture stays, dimmed, with when it arrived. Never a silent freeze. */
export const CameraFeedStalled: S = {
  render: function Render() {
    const stream = useDemoStream({ stopAfter: 1.5 })
    return (
      <CameraFeed
        label="Front camera"
        source="Patrol dog 7F3A"
        stream={stream}
        status={stream ? "live" : "connecting"}
        latencyMs={180}
        staleAfterMs={1000}
        labels={stillLabels()}
      />
    )
  },
}

/** The robot is out of reach: why, and Reconnect because reconnecting can help. Grey: offline is a state, not an alarm. */
export const CameraFeedOffline: S = {
  render: () => (
    <CameraFeed
      label="Front camera"
      source="Patrol dog 7F3A"
      status="offline"
      offlineReason="The robot is out of network range."
      onRetry={() => {}}
    />
  ),
}

/** This robot has no camera at this position: nothing to connect to, nothing to retry. */
export const CameraFeedNoCamera: S = {
  render: () => <CameraFeed label="Rear camera" source="Delivery bot 3" />,
}
