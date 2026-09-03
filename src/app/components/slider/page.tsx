"use client";

import { useState } from "react";
import { Slider } from "@/registry/syncai/ui/slider";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

const brandTabs = [
  { label: "SYNCROBOTIC", active: true },
  { label: "ORBIE", active: false },
  { label: "LOCALMIND", active: false },
];

function StateLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="font-sans text-[9px] font-normal tracking-[-0.45px] text-foreground/60 uppercase opacity-40">
      {children}
    </p>
  );
}

/* ------------------------------- 01. Default States ------------------------------- */

const hoverThumb =
  "[&_[data-slot=slider-thumb]]:shadow-[0_0_25px_0_rgba(83,71,168,0.6),inset_0_2px_4px_0_rgba(255,255,255,0.3)]";
const activeThumb =
  "[&_[data-slot=slider-thumb]]:ring-4 [&_[data-slot=slider-thumb]]:ring-primary/10 [&_[data-slot=slider-thumb]]:shadow-[0_0_15px_0_rgba(83,71,168,0.4),inset_0_2px_4px_0_rgba(255,255,255,0.3)]";
const focusedThumb =
  "[&_[data-slot=slider-thumb]]:ring-2 [&_[data-slot=slider-thumb]]:ring-primary [&_[data-slot=slider-thumb]]:ring-offset-2 [&_[data-slot=slider-thumb]]:shadow-[0_0_7.5px_0_rgba(83,71,168,0.4),inset_0_2px_4px_0_rgba(255,255,255,0.3)]";

const stateRows = [
  { light: "Default State", dark: "Light Surface Context", value: 40 },
  { light: "Active (Dragging)", dark: "Active (Dragging)", value: 70, thumbClassName: activeThumb },
  { light: "Hover State", dark: "Hover State (Deep)", value: 55, thumbClassName: hoverThumb },
  { light: "Focused State", dark: "Focused State (Deep)", value: 30, thumbClassName: focusedThumb },
  { light: "Error / Invalid", dark: "Error / Invalid (Deep)", value: 45, invalid: true },
  { light: "Disabled State", dark: "Disabled State", value: 25, disabled: true },
];

function DefaultStatesDemo({ dark }: { dark?: boolean }) {
  return (
    <div className="flex w-full flex-col gap-9">
      {stateRows.map((row) => (
        <div key={row.light} className="flex w-full flex-col items-center gap-4">
          <StateLabel>{dark ? row.dark : row.light}</StateLabel>
          <Slider
            defaultValue={[row.value]}
            disabled={row.disabled}
            aria-invalid={row.invalid || undefined}
            className={row.thumbClassName}
          />
        </div>
      ))}
    </div>
  );
}

/* -------------------------------- 02. Slider Types --------------------------------- */

function SliderTypesDemo() {
  return (
    <div className="flex w-full flex-col gap-9">
      <div className="flex w-full flex-col gap-4">
        <StateLabel>Discrete (Ticks)</StateLabel>
        <div className="flex w-full flex-col gap-1">
          <div className="flex items-center justify-between px-1">
            {Array.from({ length: 5 }).map((_, index) => (
              <span key={index} className="size-1 shrink-0 rounded-full bg-[#7b68ee]" aria-hidden="true" />
            ))}
          </div>
          <Slider defaultValue={[50]} step={25} />
        </div>
      </div>
      <div className="flex w-full flex-col gap-4">
        <StateLabel>Range (Dual Thumb)</StateLabel>
        <Slider defaultValue={[20, 70]} />
      </div>
    </div>
  );
}

/* ------------------------------------- 03. Size ------------------------------------ */

function SizeDemo() {
  return (
    <div className="flex w-full flex-col gap-9">
      <div className="flex w-full flex-col gap-4">
        <StateLabel>MD - 6px Track / 18px Thumb</StateLabel>
        <Slider defaultValue={[60]} size="default" />
      </div>
      <div className="flex w-full flex-col gap-4">
        <StateLabel>SM - 4px Track / 14px Thumb</StateLabel>
        <Slider defaultValue={[60]} size="sm" />
      </div>
    </div>
  );
}

/* -------------------------------- 04. Floating Tooltip ----------------------------- */

function TooltipDemo() {
  const [value, setValue] = useState([50]);
  const percent = value[0];
  return (
    <div className="w-full pt-10">
      <div className="relative w-full">
        <span
          className="absolute -top-2 -translate-x-1/2 -translate-y-full rounded bg-primary px-2 py-1 font-sans text-[10px] font-extrabold whitespace-nowrap text-primary-foreground shadow-[0_0_7.5px_0_rgba(83,71,168,0.5)]"
          style={{ left: `${percent}%` }}
        >
          {percent}%
        </span>
        <Slider value={value} onValueChange={setValue} />
      </div>
    </div>
  );
}

/* ------------------------------ 05. Input Backup Field ----------------------------- */

function InputBackupDemo({ dark }: { dark?: boolean }) {
  const [value, setValue] = useState([35]);
  return (
    <div className="flex w-full items-center gap-6">
      <Slider className="flex-1" value={value} onValueChange={setValue} />
      <input
        type="number"
        min={0}
        max={100}
        value={value[0]}
        onChange={(event) => setValue([Number(event.target.value)])}
        className={cn(
          "h-8 w-12 shrink-0 rounded-lg border py-1 text-center font-sans text-base outline-none",
          dark
            ? "border-white/20 bg-white/5 text-white backdrop-blur-md"
            : "border-primary/20 bg-white text-foreground shadow-e1",
        )}
      />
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
            Slider透過水平拖曳滑鈕來直覺選取特定數值的互動元件，核心任務是將抽象的數值轉化為具體的物理空間感，適合用於用戶不需要精確輸入到個位數、而是追求快速調整與視覺反饋的場景（如：音量、亮度、預算區間篩選）。
          </p>
        </header>
      </Reveal>

      {/* Brand switcher */}
      <div className="inline-flex w-fit items-start rounded-[8px] border border-(--neutral-200) bg-(--neutral-100) p-[5px]">
        {brandTabs.map((tab) => (
          <span
            key={tab.label}
            className={`rounded-[4px] px-6 py-2 font-sans text-xs font-bold tracking-[1.2px] uppercase ${
              tab.active
                ? "border-b-2 border-(--fc-eyebrow) bg-primary/10 text-(--fc-eyebrow)"
                : "text-(--neutral-400)"
            }`}
          >
            {tab.label}
          </span>
        ))}
      </div>

      {/* Showcase sections */}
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
            code={`const [value, setValue] = useState([50]);\n\n<Slider value={value} onValueChange={setValue} />\n<span style={{ left: \`\${value[0]}%\` }}>{value[0]}%</span>`}
          >
            <PreviewPanel className="items-stretch">
              <TooltipDemo />
            </PreviewPanel>
            <PreviewPanel dark className="items-stretch">
              <TooltipDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="05. Input Backup Field"
            code={`const [value, setValue] = useState([35]);\n\n<Slider value={value} onValueChange={setValue} />\n<input\n  type="number"\n  value={value[0]}\n  onChange={(e) => setValue([Number(e.target.value)])}\n/>`}
          >
            <PreviewPanel className="items-stretch">
              <InputBackupDemo />
            </PreviewPanel>
            <PreviewPanel dark className="items-stretch">
              <InputBackupDemo dark />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>
    </div>
  );
}
