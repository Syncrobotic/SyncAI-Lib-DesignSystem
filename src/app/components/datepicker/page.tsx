"use client";

import { useState } from "react";
import { DatePicker, DateRangePicker } from "@/registry/syncai/ui/date-picker";
import { TimePicker } from "@/registry/syncai/ui/time-picker";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { Reveal } from "@/components/motion/reveal";

const brandTabs = [
  { label: "SYNCROBOTIC", active: true },
  { label: "ORBIE", active: false },
  { label: "LOCALMIND", active: false },
];

function FieldLabel({ dark, children }: { dark?: boolean; children: React.ReactNode }) {
  return (
    <p className={`font-ui text-xs font-bold tracking-[0.4px] uppercase ${dark ? "text-white/90" : "text-foreground"}`}>
      {children}
    </p>
  );
}

/**
 * Radix Popovers portal their content to `document.body` by default, which
 * would escape the `.dark` class scoped to the dark `PreviewPanel` wrapper —
 * breaking the CSS custom properties (`--popover`, `--background`, etc.) that
 * depend on inheriting from a `.dark` ancestor. Mounting an empty anchor
 * `<div>` *inside* the dark panel and portaling into it keeps the popover
 * content within the correct inherited scope.
 */
function PortalHost({ children }: { children: (container: HTMLDivElement | null) => React.ReactNode }) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  return (
    <>
      <div ref={setContainer} />
      {children(container)}
    </>
  );
}

const demoDate = new Date(2024, 8, 12);
const demoRange = { from: new Date(2024, 9, 14), to: new Date(2024, 10, 8) };
const demoTime = { hours: 8, minutes: 28, seconds: 43 };

/* --------------------------------------- 01. Date Pickers -------------------------------------- */

function DatePickerDemo({ dark, container }: { dark?: boolean; container?: HTMLDivElement | null }) {
  return (
    <div className="flex w-full max-w-[320px] flex-col gap-2">
      <FieldLabel dark={dark}>Date Pickers</FieldLabel>
      <DatePicker defaultValue={demoDate} container={container} />
    </div>
  );
}

/* ------------------------------------ 02. Date Range Picker ------------------------------------ */

function DateRangePickerDemo({ dark, container }: { dark?: boolean; container?: HTMLDivElement | null }) {
  return (
    <div className="flex w-full max-w-[320px] flex-col gap-2">
      <FieldLabel dark={dark}>Date Range Picker</FieldLabel>
      <DateRangePicker defaultValue={demoRange} container={container} />
    </div>
  );
}

/* --------------------------------------- 03. Time Pickers -------------------------------------- */

function TimePickerDemo({ dark, container }: { dark?: boolean; container?: HTMLDivElement | null }) {
  return (
    <div className="flex w-full max-w-[320px] flex-col gap-2">
      <FieldLabel dark={dark}>Time Pickers</FieldLabel>
      <TimePicker defaultValue={demoTime} container={container} />
    </div>
  );
}

/* --------------------------------------------- Page --------------------------------------------- */

export default function DatePickerPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <p className="font-ui text-xs font-bold uppercase tracking-[2.4px] text-(--fc-eyebrow)">
            Components &gt; <span>DateTime Pickers</span>
          </p>
          <h1 className="font-brand text-6xl font-black tracking-[2px] text-(--fc-anchor-grey)">DateTime Pickers</h1>
          <p className="max-w-prose text-lg leading-[1.6] text-(--fc-body)">
            DateTime
            Pickers用於輸入、選取或篩選特定時間維度數據的複合型高階元件家族，建立完全共享的幾何骨架、狀態矩陣與輸入防呆邏輯，確保用戶在面對微觀時間（分/秒）或巨觀時間（年/月）時，皆能獲得高透亮、極致精準的交互體驗。
          </p>
        </header>
      </Reveal>

      {/* Brand switcher */}
      <div className="inline-flex w-fit items-start rounded-[8px] border border-(--neutral-200) bg-(--neutral-100) p-[5px]">
        {brandTabs.map((tab) => (
          <span
            key={tab.label}
            className={`rounded-[4px] px-6 py-2 font-ui text-xs font-bold tracking-[1.2px] uppercase ${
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
            title="01. Date Pickers"
            code={`<DatePicker\n  defaultValue={new Date(2024, 8, 12)}\n  onChange={(date) => console.log(date)}\n/>`}
          >
            <PreviewPanel className="flex-col items-stretch">
              <DatePickerDemo />
            </PreviewPanel>
            <PreviewPanel dark className="flex-col items-stretch">
              <PortalHost>{(container) => <DatePickerDemo dark container={container} />}</PortalHost>
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Date Range Picker"
            code={`<DateRangePicker\n  defaultValue={{ from: new Date(2024, 9, 14), to: new Date(2024, 10, 8) }}\n  onChange={(range) => console.log(range)}\n/>`}
          >
            <PreviewPanel className="flex-col items-stretch">
              <DateRangePickerDemo />
            </PreviewPanel>
            <PreviewPanel dark className="flex-col items-stretch">
              <PortalHost>{(container) => <DateRangePickerDemo dark container={container} />}</PortalHost>
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="03. Time Pickers"
            code={`<TimePicker\n  defaultValue={{ hours: 8, minutes: 28, seconds: 43 }}\n  onChange={(time) => console.log(time)}\n/>`}
          >
            <PreviewPanel className="flex-col items-stretch">
              <TimePickerDemo />
            </PreviewPanel>
            <PreviewPanel dark className="flex-col items-stretch">
              <PortalHost>{(container) => <TimePickerDemo dark container={container} />}</PortalHost>
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>
    </div>
  );
}
