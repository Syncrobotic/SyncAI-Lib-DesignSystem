"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

// SyncAI Component Library › Route Progress — component set 2724:940.
//
// The 3px bar across the top of the window while a page is on its way. It
// stays hidden for the first 300ms so fast navigations never flash it, creeps
// toward 90% and never reaches the end on its own, runs to 100% and fades when
// the page lands, and gives up after 10s. Colours are Progress's: the fill
// fades in from nothing to the brand by 30% and brightens to the end, with
// Progress's stronger glow under it.

export const ROUTE_PROGRESS_DELAY = 300;
export const ROUTE_PROGRESS_GIVE_UP = 10_000;
const FINISH = 200;
const FADE = 300;

type Phase = "idle" | "start" | "running" | "done" | "gone";

export interface RouteProgressProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** 頁面載入中為 true；到達時改回 false。 */
  active: boolean;
}

function RouteProgress({ className, active, ...props }: RouteProgressProps) {
  const [phase, setPhase] = React.useState<Phase>("idle");
  const shown = React.useRef(false);

  React.useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    const later = (ms: number, fn: () => void) => timers.push(setTimeout(fn, ms));
    let frame = 0;

    if (active) {
      later(ROUTE_PROGRESS_DELAY, () => {
        shown.current = true;
        setPhase("start");
        // One frame at 0 so the width has somewhere to transition from.
        frame = requestAnimationFrame(() => setPhase("running"));
        later(ROUTE_PROGRESS_GIVE_UP, () => {
          shown.current = false;
          setPhase("gone");
          later(FADE, () => setPhase("idle"));
        });
      });
    } else if (shown.current) {
      shown.current = false;
      setPhase("done");
      later(FINISH + FADE, () => setPhase("idle"));
    } else {
      // Landed after giving up, or before the bar ever showed: nothing to finish.
      setPhase("idle");
    }

    return () => {
      timers.forEach(clearTimeout);
      cancelAnimationFrame(frame);
    };
  }, [active]);

  if (phase === "idle") return null;

  const width = phase === "start" ? "0%" : phase === "done" ? "100%" : "90%";
  const fading = phase === "done" || phase === "gone";

  return (
    <div
      role="progressbar"
      aria-label="Loading page"
      data-slot="route-progress"
      data-state={phase}
      className={cn("pointer-events-none fixed inset-x-0 top-0 z-[100] h-[3px]", className)}
      {...props}
    >
      <div
        className="h-full rounded-full bg-linear-to-r from-transparent via-(--progress-fill-from) via-30% to-(--progress-bright) shadow-[0_0_6px_var(--progress-glow-strong)]"
        style={{
          width,
          opacity: fading ? 0 : 1,
          transition:
            phase === "running"
              ? `width ${ROUTE_PROGRESS_GIVE_UP}ms cubic-bezier(0.1, 0.6, 0.3, 1)`
              : `width ${FINISH}ms ease-out, opacity ${FADE}ms ease ${phase === "done" ? FINISH : 0}ms`,
        }}
      />
    </div>
  );
}

export { RouteProgress };
