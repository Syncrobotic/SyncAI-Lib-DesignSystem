"use client";

import * as React from "react";
import { useInView, useReducedMotion } from "framer-motion";

import { Progress, CircularProgress } from "@/registry/syncai/ui/progress";
import { BrandScope } from "@/components/components/brand-tabs";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* ------------------------------------------ Motion ------------------------------------------
 * Progress has one honest animation: the value arriving. So each demo starts at
 * zero and runs up to its number once, when it scrolls into view — the bar fills,
 * the readout counts with it, and then it stops. Nothing here loops, because a
 * loop is what a spinner does and this component is not a spinner: it is the
 * statement that a known fraction of the work is done.
 *
 * One rAF drives both the fill and the number so they cannot drift apart, and the
 * bars are handed --progress-duration: 0ms so the component's own transition
 * steps aside rather than lagging half a second behind the frames it is being
 * given. Reduced motion skips straight to the value.
 *
 * The curve is a critically damped spring rather than an ease-out. An ease-out
 * leaves at full speed from a standstill, which is what made the fill feel rigid
 * — the bar was already at its fastest in the first frame. The spring starts at
 * zero velocity, gathers, and settles without ever overshooting, so it never
 * reads past a value it has not reached. It is normalised by its own value at
 * t=1 so the landing is exact rather than asymptotic.
 *
 * Rows also start a beat apart. Three bars moving in perfect lockstep read as
 * one rigid object; offset, they read as three things each arriving. */

const DURATION = 1200;
const STAGGER = 110;

const SPRING = 8;
const damped = (u: number) => 1 - (1 + SPRING * u) * Math.exp(-SPRING * u);
const settle = (t: number) => damped(t) / damped(1);

/** Ramps 0 → `target` once the returned ref scrolls into view. */
function useCountUp(target: number, delay = 0) {
  const ref = React.useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const reduced = useReducedMotion();
  const [value, setValue] = React.useState(0);

  React.useEffect(() => {
    if (!inView) return;
    // Reduced motion runs the same path at zero duration rather than setting the
    // value straight from the effect body — one frame either way, and setState
    // stays where it belongs, in the rAF callback.
    const duration = reduced ? 0 : DURATION;
    const wait = reduced ? 0 : delay;
    let frame = 0;
    const start = performance.now();
    const step = (now: number) => {
      const elapsed = now - start - wait;
      const t = duration <= 0 ? 1 : Math.min(1, Math.max(0, elapsed / duration));
      setValue(target * settle(t));
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [inView, reduced, target, delay]);

  return { ref, value };
}

// Handing the motion to the rAF above; see the note on --progress-duration.
const driven = { "--progress-duration": "0ms" } as React.CSSProperties;

/* ------------------------------------- 01. Linear Progress -------------------------------------
 * 360:7641 — three rows 40 apart, each a 12/16 extra-bold label row over the bar
 * with 8 between them. The bars are 4 / 8 / 12 tall; only medium and large glow. */

const linearRows = [
  { label: "Small", value: 45, size: "sm" as const },
  { label: "Medium", value: 72, size: "md" as const },
  { label: "Large", value: 88, size: "lg" as const },
];

function LinearRow({ label, value, size, index }: (typeof linearRows)[number] & { index: number }) {
  const { ref, value: shown } = useCountUp(value, index * STAGGER);

  return (
    <div ref={ref} className="flex w-full flex-col gap-2">
      <div className="flex w-full items-center justify-between">
        <span className="font-sans text-xs leading-4 font-extrabold text-(--progress-label-fg)">
          {label}
        </span>
        <span className="font-sans text-xs leading-4 font-extrabold text-(--progress-value-fg)">
          {Math.round(shown)}%
        </span>
      </div>
      <Progress value={shown} size={size} glow={size !== "sm"} className="w-full" style={driven} />
    </div>
  );
}

function LinearDemo() {
  return (
    <div className="flex w-full flex-col gap-10">
      {linearRows.map((row, index) => (
        <LinearRow key={row.label} {...row} index={index} />
      ))}
    </div>
  );
}

/* ------------------------------------ 02. Circular Progress ------------------------------------
 * 361:7995 — three rings bottom-aligned across the panel, 32 / 64 / 128, each
 * over a 12/16 label 15 below it. None of them is indeterminate in the file:
 * small and medium are drawn as short arcs, measured off 361:7998 / 361:8005 at
 * a little under a third of the ring (the file gives no number for them, only
 * the drawing); large is the 70% one and is the only ring with a readout. */

const circularSizes = [
  { label: "Small", size: "sm" as const, value: 30 },
  { label: "Medium", size: "md" as const, value: 30 },
  { label: "Large", size: "lg" as const, value: 70 },
];

function CircularItem({ label, size, value, index }: (typeof circularSizes)[number] & { index: number }) {
  const { ref, value: shown } = useCountUp(value, index * STAGGER);

  return (
    <div ref={ref} className="flex flex-col items-center">
      <CircularProgress
        value={shown}
        size={size}
        showLabel={size === "lg"}
        caption={size === "lg" ? "使用率" : undefined}
        style={driven}
      />
      <span className="pt-4 font-sans text-xs leading-4 font-extrabold text-(--progress-label-fg)">
        {label}
      </span>
    </div>
  );
}

function CircularDemo() {
  return (
    <div className="flex w-full items-end justify-between">
      {circularSizes.map((s, index) => (
        <CircularItem key={s.label} {...s} index={index} />
      ))}
    </div>
  );
}

/* --------------------------------------------- Page --------------------------------------------- */

export default function ProgressPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Progress</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Progress
            用於視覺化呈現某個非同步操作完成百分比的狀態元件，擁有明確的幾何形狀與色彩填充邏輯，旨在提供即時的視覺安撫，幫助使用者在大體量數據傳輸或運算過程中，建立合理的等待心理預期。
          </p>
        </header>
      </Reveal>

      {/* Brand switcher + the previews it re-themes */}
      <BrandScope>
        <div className="flex flex-col gap-32">
          <Reveal>
            <ShowcaseSection
              title="01. Linear Progress"
              code={`<Progress value={45} size="sm" />\n<Progress value={72} size="md" glow />\n<Progress value={88} size="lg" glow />`}
            >
              <PreviewPanel className="flex-col items-stretch">
                <LinearDemo />
              </PreviewPanel>
              <PreviewPanel dark className="flex-col items-stretch">
                <LinearDemo />
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>

          <Reveal>
            <ShowcaseSection
              title="02. Circular Progress"
              code={`<CircularProgress value={30} size="sm" />\n<CircularProgress value={30} size="md" />\n<CircularProgress value={70} size="lg" showLabel caption="使用率" />`}
            >
              <PreviewPanel className="items-stretch">
                <CircularDemo />
              </PreviewPanel>
              <PreviewPanel dark className="items-stretch">
                <CircularDemo />
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>
        </div>
      </BrandScope>

      <Reveal>
        <PropsTable of={["Progress", "CircularProgress"]} />
      </Reveal>
    </div>
  );
}
