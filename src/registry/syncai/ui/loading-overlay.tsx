"use client";

import * as React from "react";
import { createPortal } from "react-dom";

import { cn } from "@/lib/utils";

/* ---------------------------------------------------------------------------
 * Loading Overlay — library 670:75, website 678:8430.
 *
 * The system's one hard block: a scrim over the whole window and a small glass
 * card in the middle of it, for the long asynchronous work that must not be
 * interrupted or submitted twice. It is not the Spinner in a bigger box — the
 * card has its own geometry (220x180 on a 20 radius), its own indicator (three
 * rings orbiting at different speeds around a pulsing dot) and a second state
 * that answers the first: the rings give way to a tick and 載入中... becomes
 * 完成.
 *
 * Motion comes from an export of the prototype, tracked frame by frame rather
 * than read off the keyframe times, which spread it evenly. The card scales up
 * out of nothing over half a second, the caption arrives a beat later and
 * settles at a quarter, and the rings sweep at a pace that accelerates the
 * whole way through a pass.
 *
 * Two things the file does are deliberately not kept, because both belong to a
 * prototype loop rather than to a wait: its rings stop dead for the back half
 * of every 4s cycle, and its card leaves and re-enters at the turn. Held for
 * as long as real work takes, that reads as hung. Here the card arrives once
 * and the rings keep going, their pace breathing between a tenth of the mean
 * rate and nearly twice it — the file's acceleration, without the stall.
 *
 * Colours are --lo-* per :root/.dark/.light, so an overlay follows the docs'
 * forced panels without `dark:` variants — it portals to the body, which is
 * outside any of them, so the caller passes the scope it should wear.
 * ------------------------------------------------------------------------- */

/** True once there is a document to portal into, without setting state in an
 *  effect. */
function useIsClient() {
  return React.useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

/** 1966:392 — three rings and a dot. The rings share a centre and nothing
 *  else: each has its own radius, weight, arc and share of the cycle. The
 *  radii are measured off a 4x export of the node rather than taken from the
 *  layer sizes, because the strokes sit outside their ellipses: 18, 25.35 and
 *  32.6 from the centre, on a box the artwork fills to 69 rather than 64. */
function OrbitalSpinner({ className, ...props }: React.ComponentProps<"span">) {
  const gradientId = React.useId();

  return (
    <span
      data-slot="orbital-spinner"
      aria-hidden="true"
      className={cn("relative block size-[69px]", className)}
      {...props}
    >
      <svg viewBox="0 0 69 69" fill="none" className="size-full">
        <defs>
          {/* The middle ring is drawn once and fades out along its length, so
              the arc has a head and a tail rather than two ends. */}
          <linearGradient id={gradientId} x1="10.5" y1="34.5" x2="58.5" y2="34.5" gradientUnits="userSpaceOnUse">
            <stop stopColor="var(--lo-ring-mid)" />
            <stop offset="1" stopColor="var(--lo-ring-mid)" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Outer: a dashed 64 ring at a whisper of the brand, the slowest.
            170.343° of a pass, a whole turn every 4.227s. */}
        <g className="animate-lo-orbit-outer [--lo-sweep:170.343deg] [transform-box:view-box] [transform-origin:34.5px_34.5px]">
          <g className="animate-lo-orbit-swing [transform-box:view-box] [transform-origin:34.5px_34.5px]">
            <circle
              cx="34.5"
              cy="34.5"
              r="32.6"
              stroke="var(--lo-ring-outer)"
              strokeWidth="2"
              strokeDasharray="4 7.5"
              strokeLinecap="round"
            />
          </g>
        </g>

        {/* Middle: 270° of the 48 ring, running against the other two.
            -255.514° of a pass, a whole turn every 2.818s. */}
        <g className="animate-lo-orbit-mid [--lo-sweep:-255.514deg] [transform-box:view-box] [transform-origin:34.5px_34.5px]">
          <g className="animate-lo-orbit-swing [transform-box:view-box] [transform-origin:34.5px_34.5px]">
            <path
              d="M9.15 34.5A25.35 25.35 0 1 0 34.5 9.15"
              stroke={`url(#${gradientId})`}
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </g>
        </g>

        {/* Inner: a 180° cap on the 32 ring, the fastest and the heaviest.
            425.857° of a pass, a whole turn every 1.691s. */}
        <g className="animate-lo-orbit-inner [--lo-sweep:425.857deg] [transform-box:view-box] [transform-origin:34.5px_34.5px]">
          <g className="animate-lo-orbit-swing [transform-box:view-box] [transform-origin:34.5px_34.5px]">
            <path
              d="M21.77 21.77A18 18 0 1 0 47.23 47.23"
              stroke="var(--lo-ring-inner)"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </g>
        </g>

        {/* The dot breathes on the same beat, glow and all (1966:396). */}
        <g className="animate-lo-dot [transform-box:view-box] [transform-origin:34.5px_34.5px]">
          {/* The glow is barely there in the export — a ray out of the centre
              cannot pick it up above the card. */}
          <circle cx="34.5" cy="34.5" r="9" fill="var(--lo-dot)" opacity="0.03" />
          <circle cx="34.5" cy="34.5" r="4" fill="var(--lo-dot)" />
        </g>
      </svg>
    </span>
  );
}

/** 1966:449 — the 52 disc the rings resolve into. Inside the indicator it
 *  grows out of the centre dot, so `drawn` gates the check's stroke on the
 *  handover; on its own it is simply there. */
function SuccessMark({ className, drawn = true, ...props }: React.ComponentProps<"span"> & { drawn?: boolean }) {
  return (
    <span
      data-slot="loading-overlay-mark"
      aria-hidden="true"
      className={cn(
        "grid size-[52px] place-items-center rounded-full border-[1.5px] border-(--lo-success-border) bg-(--lo-success-bg)",
        className,
      )}
      {...props}
    >
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <path
          d="M19.9992 6L9.0003 16.9992L4.0008 11.9996"
          stroke="var(--lo-success-check)"
          strokeWidth="2"
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={drawn ? 0 : 1}
          className="transition-[stroke-dashoffset] delay-[260ms] duration-300 ease-out motion-reduce:transition-none"
        />
      </svg>
    </span>
  );
}

/** The handover. Both halves stay mounted and trade places, so the rings
 *  collapse into the dot the tick grows out of instead of being swapped for
 *  it — 1966:445 and 1966:453 are two frames of a variant, and nothing in the
 *  file says how one becomes the other. */
function Indicator({ state }: { state: LoadingOverlayState }) {
  const complete = state === "complete";
  return (
    <span
      data-slot="loading-overlay-indicator"
      data-state={state}
      className="relative grid size-[69px] place-items-center"
    >
      <OrbitalSpinner
        className={cn(
          "col-start-1 row-start-1 transition-[opacity,scale] duration-200 ease-[var(--easing-accelerate)] motion-reduce:transition-none",
          complete ? "scale-[0.7] opacity-0" : "scale-100 opacity-100",
        )}
      />
      <SuccessMark
        drawn={complete}
        className={cn(
          "col-start-1 row-start-1 transition-[opacity,scale] duration-300 ease-[var(--easing-decelerate)] motion-reduce:transition-none",
          // The dot is 8 across and the disc is 52: starting there is what
          // makes the tick look like it came out of the rings.
          complete ? "scale-100 opacity-100 delay-[120ms]" : "scale-[0.154] opacity-0",
        )}
      />
    </span>
  );
}

export type LoadingOverlayState = "loading" | "complete";

export interface LoadingOverlayProps extends React.ComponentProps<"div"> {
  /** Whether the scrim and its card are on screen. */
  open?: boolean;
  /** `loading` spins; `complete` ticks. */
  state?: LoadingOverlayState;
  /** Caption under the rings. */
  label?: React.ReactNode;
  /** Caption under the tick. */
  completeLabel?: React.ReactNode;
  /** Portal mount node (defaults to `document.body`). */
  container?: HTMLElement | null;
}

function LoadingOverlay({
  open = true,
  state = "loading",
  label = "載入中...",
  completeLabel = "完成",
  className,
  container,
  children,
  ...props
}: LoadingOverlayProps) {
  const isClient = useIsClient();

  // A block that can be tabbed or scrolled past is not a block: while the
  // overlay is up the page keeps its scroll position and swallows the keys
  // that would move focus behind it.
  React.useEffect(() => {
    if (!open || typeof document === "undefined") return;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    const swallow = (event: KeyboardEvent) => {
      if (event.key === "Tab") event.preventDefault();
    };
    document.addEventListener("keydown", swallow, true);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", swallow, true);
    };
  }, [open]);

  const host = container ?? (isClient ? document.body : null);
  if (!open || !host) return null;

  return createPortal(
    <div
      data-slot="loading-overlay"
      data-state={state}
      role="status"
      aria-live="polite"
      aria-busy={state === "loading" || undefined}
      className={cn(
        "fixed inset-0 z-[100] grid place-items-center bg-(--lo-scrim) backdrop-blur-[var(--lo-scrim-blur)]",
        className,
      )}
      {...props}
    >
      {/* Dark blooms the brand out of the middle once the work lands
          (1966:517); light keeps the flat scrim it arrived on. */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 bg-[image:var(--lo-bloom)] transition-opacity duration-500 ease-out",
          state === "complete" ? "opacity-100" : "opacity-0",
        )}
      />
      <div
        data-slot="loading-overlay-card"
        className={cn(
          // The file's gap is 20, but the indicator's box overshoots its outer
          // ring by 2.5 a side, so 20 of layout draws as 22.5 of air. 16 puts
          // the word back where the file has it.
          "relative flex h-[180px] w-[220px] flex-col items-center justify-center gap-4 rounded-[20px] border border-(--lo-card-border) bg-(--lo-card-bg) p-5 shadow-[var(--lo-card-shadow)] backdrop-blur-[12px]",
          "animate-lo-card",
        )}
      >
        <Indicator state={state} />
        <p
          key={state}
          data-slot="loading-overlay-label"
          className={cn(
            "font-sans text-[14px] leading-normal font-bold text-(--lo-label)",
            state === "loading" ? "animate-lo-label" : "animate-lo-swap",
          )}
        >
          {state === "loading" ? label : completeLabel}
        </p>
      </div>
      {children}
    </div>,
    host,
  );
}

export { LoadingOverlay, OrbitalSpinner, SuccessMark };
