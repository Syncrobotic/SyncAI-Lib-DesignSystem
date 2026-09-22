"use client";

import { useEffect, useState } from "react";
import { DatePicker, DateRangePicker } from "@/registry/syncai/ui/date-picker";
import { TimePicker } from "@/registry/syncai/ui/time-picker";
import { BrandScope } from "@/components/components/brand-tabs";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { Reveal } from "@/components/motion/reveal";

// Figma — website page 143:3314. 14px bold uppercase with no tracking, in a
// px-1 box, pinned to a 16px line the way the other form pages are: the labels
// mix CJK with Latin elsewhere, so `normal` resolves against a fallback face.
function FieldLabel({ dark, children }: { dark?: boolean; children: React.ReactNode }) {
  return (
    <div className="flex w-full flex-col items-start px-1">
      <p
        className={`font-sans text-[14px]/[16px] font-bold uppercase ${
          dark ? "text-(--cbx-label-fg)" : "text-(--cbx-label-fg)"
        }`}
      >
        {children}
      </p>
    </div>
  );
}

/**
 * Radix Popovers portal their content to `document.body`, which escapes every
 * scope the previews depend on: the `.dark` class on the dark `PreviewPanel`,
 * and — for light and dark alike — the `data-brand` attribute on the BrandScope
 * wrapper. A body-level popover therefore keeps rendering in Syncrobotic purple
 * no matter which brand tab is active, while its own trigger re-themes.
 * Mounting an empty node inside the panel and portaling into it keeps the
 * content within both scopes.
 *
 * That node also reserves the popover's height. The popover is positioned
 * fixed, so it contributes nothing to layout: without this the panel would need
 * a hard-coded height big enough for the open panel, which reads as a block of
 * empty space for as long as the demo is closed. Mirroring the height instead
 * lets the panel grow only while something is open, and measuring it keeps the
 * two in step rather than pinning a number here that the component can drift
 * away from.
 */
function PortalHost({ children }: { children: (container: HTMLDivElement | null) => React.ReactNode }) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const [reserved, setReserved] = useState(0);

  useEffect(() => {
    if (!container) return;
    let resize: ResizeObserver | null = null;
    let frame = 0;

    const sync = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        resize?.disconnect();
        const content = container.querySelector<HTMLElement>("[data-radix-popper-content-wrapper] > *");
        if (!content) {
          setReserved(0);
          return;
        }
        // offsetHeight, not the bounding rect: the popover animates in with a
        // zoom, and a rect measured mid-animation reserves the scaled-down
        // height. A transform does not change the border box, so a ResizeObserver
        // never corrects it once the animation settles.
        const measure = () => setReserved(content.offsetHeight);
        resize = new ResizeObserver(measure);
        resize.observe(content);
        measure();
      });
    };

    const mutation = new MutationObserver(sync);
    mutation.observe(container, { childList: true, subtree: true });
    sync();
    return () => {
      cancelAnimationFrame(frame);
      mutation.disconnect();
      resize?.disconnect();
    };
  }, [container]);

  return (
    <>
      {children(container)}
      <div
        ref={setContainer}
        aria-hidden="true"
        style={{ height: reserved }}
        className="transition-[height] duration-200 ease-out"
      />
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
      <DatePicker defaultValue={demoDate} avoidCollisions={false} container={container} />
    </div>
  );
}

/* ------------------------------------ 02. Date Range Picker ------------------------------------ */

function DateRangePickerDemo({ dark, container }: { dark?: boolean; container?: HTMLDivElement | null }) {
  // The panel is full width here (see the section's previewClassName), so the
  // demo claims the popover's own 722px and centres that, rather than letting a
  // 320px field sit alone on the left with the calendar hanging off it.
  return (
    <div className="mx-auto flex w-full max-w-[722px] flex-col gap-2">
      <FieldLabel dark={dark}>Date Range Picker</FieldLabel>
      <div className="max-w-[320px]">
        <DateRangePicker defaultValue={demoRange} avoidCollisions={false} container={container} />
      </div>
    </div>
  );
}

/* --------------------------------------- 03. Time Pickers -------------------------------------- */

function TimePickerDemo({ dark, container }: { dark?: boolean; container?: HTMLDivElement | null }) {
  return (
    <div className="flex w-full max-w-[320px] flex-col gap-2">
      <FieldLabel dark={dark}>Time Pickers</FieldLabel>
      <TimePicker defaultValue={demoTime} avoidCollisions={false} container={container} />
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
          <p className="font-sans text-xs font-bold uppercase tracking-[2.4px] text-(--fc-eyebrow)">
            Components &gt; <span>DateTime Pickers</span>
          </p>
          <h1 className="font-brand text-6xl font-black tracking-[2px] text-(--fc-anchor-grey)">DateTime Pickers</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            DateTime Pickers
            是用於輸入、選取或篩選特定時間維度數據的複合型高階元件家族，建立在完全共享的幾何骨架、狀態矩陣與輸入防呆邏輯之上，確保使用者無論在面對微觀時間（分/秒）或巨觀時間（年/月/日曆）時，皆能獲得高透亮、極致精準且不容出錯的交互體驗。
          </p>
        </header>
      </Reveal>

      {/* Brand switcher + the previews it re-themes */}
      <BrandScope>
        <div className="flex flex-col gap-32">
          <Reveal>
            <ShowcaseSection
              title="01. Date Pickers"
              code={`<DatePicker\n  defaultValue={new Date(2024, 8, 12)}\n  onChange={(date) => console.log(date)}\n/>`}
            >
              <PreviewPanel className="min-h-0 flex-col items-stretch justify-start">
                <PortalHost>{(container) => <DatePickerDemo container={container} />}</PortalHost>
              </PreviewPanel>
              <PreviewPanel dark className="min-h-0 flex-col items-stretch justify-start">
                <PortalHost>{(container) => <DatePickerDemo dark container={container} />}</PortalHost>
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>

          <Reveal>
            <ShowcaseSection
              title="02. Date Range Picker"
              // The range popover is 720 wide — more than half the content
              // column — so the panels stack rather than letting the glass
              // panel overhang onto its dark twin and pick up its background.
              previewClassName="sm:grid-cols-1"
              code={`<DateRangePicker\n  defaultValue={{ from: new Date(2024, 9, 14), to: new Date(2024, 10, 8) }}\n  onChange={(range) => console.log(range)}\n/>`}
            >
              <PreviewPanel className="min-h-0 flex-col items-stretch justify-start">
                <PortalHost>{(container) => <DateRangePickerDemo container={container} />}</PortalHost>
              </PreviewPanel>
              <PreviewPanel dark className="min-h-0 flex-col items-stretch justify-start">
                <PortalHost>{(container) => <DateRangePickerDemo dark container={container} />}</PortalHost>
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>

          <Reveal>
            <ShowcaseSection
              title="03. Time Pickers"
              code={`<TimePicker\n  defaultValue={{ hours: 8, minutes: 28, seconds: 43 }}\n  onChange={(time) => console.log(time)}\n/>`}
            >
              <PreviewPanel className="min-h-0 flex-col items-stretch justify-start">
                <PortalHost>{(container) => <TimePickerDemo container={container} />}</PortalHost>
              </PreviewPanel>
              <PreviewPanel dark className="min-h-0 flex-col items-stretch justify-start">
                <PortalHost>{(container) => <TimePickerDemo dark container={container} />}</PortalHost>
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>
        </div>
      </BrandScope>
    </div>
  );
}
