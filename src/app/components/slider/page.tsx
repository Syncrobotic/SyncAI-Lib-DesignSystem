"use client";

import { useRef, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Slider } from "@/registry/syncai/ui/slider";
import { inputVariants } from "@/registry/syncai/ui/input";
import { BrandScope } from "@/components/components/brand-tabs";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

// Figma — website page 134:2054, against the library's state matrix at 71:622.
// The page's five sections are the matrix's ten states laid out in two columns.

/* ------------------------------- 01. Default States ------------------------------- */

// Hover, dragging and focus are left to the real control rather than shown as
// staged rows; what remains is the three states a reader cannot produce. The
// captions are gone from the panel too, so each row's name survives only as the
// control's accessible name — which is the one place it was still doing work.
const stateRows = [
  { light: "Default State", dark: "Light Surface Context", value: 40 },
  { light: "Error / Invalid", dark: "Error / Invalid (Deep)", value: 45, invalid: true },
  { light: "Disabled State", dark: "Disabled State", value: 25, disabled: true },
];

function DefaultStatesDemo({ dark }: { dark?: boolean }) {
  return (
    <div className="mx-auto flex w-full max-w-[320px] flex-col gap-12">
      {stateRows.map((row) => (
        <Slider
          key={row.light}
          defaultValue={[row.value]}
          disabled={row.disabled}
          aria-invalid={row.invalid || undefined}
          aria-label={dark ? row.dark : row.light}
        />
      ))}
    </div>
  );
}

/* -------------------------------- 02. Slider Types --------------------------------- */

function SliderTypesDemo() {
  return (
    <div className="flex w-full flex-col gap-12">
      <Slider defaultValue={[50]} step={25} ticks={5} aria-label="Discrete" />
      <Slider defaultValue={[20, 70]} aria-label="Range" />
    </div>
  );
}

/* ------------------------------------- 03. Size ------------------------------------ */

function SizeDemo() {
  return (
    <div className="flex w-full flex-col gap-12">
      <Slider defaultValue={[60]} size="default" aria-label="Medium — 6px track, 18px thumb" />
      <Slider defaultValue={[60]} size="sm" aria-label="Small — 4px track, 14px thumb" />
    </div>
  );
}

/* -------------------------------- 04. Floating Tooltip ----------------------------- */

/** 134:2327 — a 10/15 extra-bold pill, held 8px clear of the thumb it tracks. */
function TooltipDemo() {
  const [value, setValue] = useState([50]);
  const percent = value[0];
  // The thumb's centre is inset by half its width at each end of the track. The
  // pill is only ever shown while the thumb is hovered or held, so the width to
  // correct by is the hovered 22, not the resting 18.
  const left = `calc(${percent}% + ${(0.5 - percent / 100) * 22}px)`;

  return (
    <div className="group relative w-full">
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute -translate-x-1/2 rounded-[4px] px-2 py-1",
          // Measured up from the track's centre — half the thumb, then the 8px
          // gap — so it holds that gap as the thumb grows under it.
          "bottom-[calc(50%+17px)] group-hover:bottom-[calc(50%+19px)] group-active:bottom-[calc(50%+19.25px)]",
          "bg-[color:var(--sl-tip-bg)] text-[color:var(--sl-tip-fg)] drop-shadow-[var(--sl-tip-shadow)]",
          "font-sans text-[10px]/[15px] font-extrabold whitespace-nowrap",
          // Only while the control is in use: pointer over it, held, or focused
          // — the last so it is not the pointer's alone.
          "opacity-0 transition-opacity duration-150 ease-out",
          "group-hover:opacity-100 group-active:opacity-100 group-focus-within:opacity-100",
        )}
        style={{ left }}
      >
        {percent}%
      </span>
      <Slider value={value} onValueChange={setValue} aria-label="Floating tooltip" />
    </div>
  );
}

/* ------------------------------ 05. Input Backup Field ----------------------------- */

/** 491:7617 / 491:7736 — the field is the Input component's own surface.
 *
 *  The file draws no arrows here at all, so what was showing was Chrome's own
 *  number spinner. These are the library's instead: the Number Input on
 *  59:1790 steps its value with buttons that rest on --in-placeholder and come
 *  up to --in-fg, which is the treatment borrowed here — stacked rather than
 *  flanking, because the field has room for one column, not two. */
function InputBackupDemo() {
  const [value, setValue] = useState([35]);
  const field = useRef<HTMLInputElement>(null);
  const clamp = (n: number) => Math.min(100, Math.max(0, n));
  const nudge = (delta: number) => setValue(([current]) => [clamp(current + delta)]);

  const stepClass = cn(
    "flex h-[13px] w-3 shrink-0 cursor-pointer items-center justify-center",
    "text-[color:var(--in-placeholder)] outline-none transition-colors",
    "hover:text-[color:var(--in-fg)] focus-visible:text-[color:var(--in-fg)]",
  );

  return (
    <div className="flex w-full items-center gap-6">
      <Slider className="flex-1" value={value} onValueChange={setValue} aria-label="Value" />
      <div
        // Clicking the arrows' column while they are hidden lands here, not on
        // the input, so the field takes the focus that reveals them.
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) field.current?.focus();
        }}
        className={cn(
          inputVariants({ inputSize: "default" }),
          // 64 rather than the file's 48: the value is centred in the field, so
          // the arrows need a half-width to sit in that the widest value — 100,
          // at 27 — does not reach into.
          "group/field relative h-8 w-16 shrink-0 items-center gap-0 px-1.5",
        )}
      >
        <input
          ref={field}
          type="text"
          inputMode="numeric"
          value={String(value[0])}
          onChange={(event) => {
            const parsed = Number(event.target.value);
            if (Number.isFinite(parsed)) setValue([clamp(parsed)]);
          }}
          aria-label="Value"
          className="w-full min-w-0 flex-1 border-0 bg-transparent p-0 text-center text-[16px] text-[color:var(--in-fg)] outline-none"
        />
        {/* Out of the flow, so the value centres on the field rather than on
            what is left of it — and so nothing shifts when the arrows appear. */}
        <span
          className={cn(
            "absolute top-1/2 right-1 flex -translate-y-1/2 flex-col",
            "opacity-0 transition-opacity duration-150",
            "pointer-events-none group-focus-within/field:pointer-events-auto",
            "group-focus-within/field:opacity-100",
          )}
        >
          <button type="button" aria-label="增加" onClick={() => nudge(1)} className={stepClass}>
            <ChevronUp className="size-2.5" aria-hidden="true" />
          </button>
          <button type="button" aria-label="減少" onClick={() => nudge(-1)} className={stepClass}>
            <ChevronDown className="size-2.5" aria-hidden="true" />
          </button>
        </span>
      </div>
    </div>
  );
}

/* --------------------------------------- Page ---------------------------------------- */

export default function SliderPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <p className="font-sans text-xs font-bold uppercase tracking-[2.4px] text-(--fc-eyebrow)">
            Components &gt; <span>Slider</span>
          </p>
          <h1 className="font-brand text-6xl font-black tracking-[2px] text-(--fc-anchor-grey)">Slider</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Slider 是透過水平拖曳滑鈕來直覺選取特定數值或區間的互動元件，核心任務是將抽象、枯燥的數字轉化為具體的物理空間感，適合用於使用者不需要精確輸入到個位數、而是追求快速調整與即時視覺反饋的場景。
          </p>
        </header>
      </Reveal>

      {/* Brand switcher + the previews it re-themes */}
      <BrandScope>
        <div className="flex flex-col gap-32">
          <Reveal>
            <ShowcaseSection
              title="01. Default States"
              code={`<Slider defaultValue={[40]} />\n<Slider defaultValue={[45]} aria-invalid />\n<Slider defaultValue={[25]} disabled />`}
            >
              <PreviewPanel className="flex-col items-stretch">
                <DefaultStatesDemo />
              </PreviewPanel>
              <PreviewPanel dark className="flex-col items-stretch">
                <DefaultStatesDemo dark />
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>

          <Reveal>
            <ShowcaseSection
              title="02. Slider Types"
              code={`<Slider defaultValue={[50]} step={25} />\n<Slider defaultValue={[20, 70]} />`}
            >
              <PreviewPanel className="flex-col items-stretch">
                <SliderTypesDemo />
              </PreviewPanel>
              <PreviewPanel dark className="flex-col items-stretch">
                <SliderTypesDemo />
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>

          <Reveal>
            <ShowcaseSection
              title="03. Size"
              code={`<Slider defaultValue={[60]} size="default" />\n<Slider defaultValue={[60]} size="sm" />`}
            >
              <PreviewPanel className="flex-col items-stretch">
                <SizeDemo />
              </PreviewPanel>
              <PreviewPanel dark className="flex-col items-stretch">
                <SizeDemo />
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>

          <Reveal>
            <ShowcaseSection
              title="04. Floating Tooltip"
              code={`const [value, setValue] = useState([50]);\n\n<div className="group relative">\n  <span\n    className="absolute bottom-[calc(50%+19px)] opacity-0 group-hover:opacity-100"\n    style={{ left: \`\${value[0]}%\` }}\n  >\n    {value[0]}%\n  </span>\n  <Slider value={value} onValueChange={setValue} />\n</div>`}
            >
              <PreviewPanel className="min-h-[200px]">
                <TooltipDemo />
              </PreviewPanel>
              <PreviewPanel dark className="min-h-[200px]">
                <TooltipDemo />
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>

          <Reveal>
            <ShowcaseSection
              title="05. Input Backup Field"
              code={`const [value, setValue] = useState([35]);\n\n<Slider value={value} onValueChange={setValue} />\n<div className={inputVariants()}>\n  <input value={value[0]} onChange={...} />\n  <span className="opacity-0 group-focus-within:opacity-100">\n    <button onClick={() => nudge(1)}><ChevronUp /></button>\n    <button onClick={() => nudge(-1)}><ChevronDown /></button>\n  </span>\n</div>`}
            >
              <PreviewPanel className="min-h-[200px]">
                <InputBackupDemo />
              </PreviewPanel>
              <PreviewPanel dark className="min-h-[200px]">
                <InputBackupDemo />
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>
        </div>
      </BrandScope>
    </div>
  );
}
