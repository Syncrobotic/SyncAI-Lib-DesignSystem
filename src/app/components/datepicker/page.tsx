"use client";

import { useEffect, useState } from "react";
import { DatePicker, DateRangePicker } from "@/registry/syncai/ui/date-picker";
import { DigitalDial, TimePicker, type TimeValue } from "@/registry/syncai/ui/time-picker";
import { Field, fieldControlProps } from "@/registry/syncai/ui/field";
import { BrandScope } from "@/components/components/brand-tabs";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

// Figma — website page 143:3314. 14px bold uppercase with no tracking, in a
// px-1 box, pinned to a 16px line the way the other form pages are: the labels
// mix CJK with Latin elsewhere, so `normal` resolves against a fallback face.
function FieldLabel({ dark, children }: { dark?: boolean; children: React.ReactNode }) {
  return (
    <div className="flex w-full flex-col items-start px-1">
      <p
        className={`font-sans text-[14px]/[16px] font-bold ${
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
    <div className="mx-auto flex w-full max-w-[320px] flex-col gap-2">
      <FieldLabel dark={dark}>Date Pickers</FieldLabel>
      <DatePicker defaultValue={demoDate} avoidCollisions={false} container={container} />
    </div>
  );
}

/* ------------------------------------ 02. Date Range Picker ------------------------------------ */

function DateRangePickerDemo({ dark, container }: { dark?: boolean; container?: HTMLDivElement | null }) {
  // 欄位跟 01、03 一樣置中，三段才對得齊。兩個月的日曆有 722 寬、欄位只有
  // 320，所以這裡的日曆改成 center 對齊 —— 維持 start 的話它會從欄位左緣往右
  // 長出面板外。
  return (
    <div className="mx-auto flex w-full max-w-[320px] flex-col gap-2">
      <FieldLabel dark={dark}>Date Range Picker</FieldLabel>
      <DateRangePicker align="center" defaultValue={demoRange} avoidCollisions={false} container={container} />
    </div>
  );
}

/* --------------------------------------- 03. Time Pickers -------------------------------------- */

function TimePickerDemo({ dark, container }: { dark?: boolean; container?: HTMLDivElement | null }) {
  return (
    <div className="mx-auto flex w-full max-w-[320px] flex-col gap-2">
      <FieldLabel dark={dark}>Time Pickers</FieldLabel>
      <TimePicker defaultValue={demoTime} avoidCollisions={false} container={container} />
    </div>
  );
}

/* ------------------------------------------ 04. Dial ------------------------------------------- */

/* 滾輪本體也單獨匯出。版面上已經有自己的欄位、只需要那三根輪子時用這個 ——
   排程設定頁常見的做法是把時間直接攤在畫面上，不必多點一次才看得到。 */
function DialDemo() {
  const [time, setTime] = useState<TimeValue>(demoTime);
  return (
    <div className="flex w-full justify-center">
      <DigitalDial value={time} onChange={setTime} />
    </div>
  );
}

/* --------------------------------------------- Page --------------------------------------------- */

// 76:4045 / 76:4050 — the field in its error state, wired through Field so the
// message is its description. No portal host: the demo is about the field.
function ErrorDemo({ idPrefix }: { idPrefix: string }) {
  const error = "日期不能早於今天";
  return (
    <div className="w-full max-w-sm">
      <Field label="出貨日期" id={idPrefix} error={error}>
        <DatePicker {...fieldControlProps(idPrefix, { error })} defaultValue={demoDate} />
      </Field>
    </div>
  );
}

export default function DatePickerPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">DateTime Pickers</h1>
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

          <Reveal>
            <ShowcaseSection
              title="04. Dial"
              code={`{/* 滾輪本體，不包欄位也不彈出 */}\n<DigitalDial value={time} onChange={setTime} />`}
              codeFooter="捲動時選中的那一格停在中間，上下各留半格，所以落點永遠對得準。"
            >
              <PreviewPanel className="min-h-0 py-10">
                <DialDemo />
              </PreviewPanel>
              <PreviewPanel dark className="min-h-0 py-10">
                <DialDemo />
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>

          <Reveal>
            <ShowcaseSection
              title="05. Error"
              code={`<Field label="出貨日期" id="ship" error="日期不能早於今天">\n  <DatePicker {...fieldControlProps("ship", { error: "日期不能早於今天" })} defaultValue={date} />\n</Field>`}
              codeFooter="錯誤走 aria-invalid：外框與日期轉紅，日曆圖示左邊多一個驚嘆號。滑過欄位時外框換成品牌色，跟 Input 一樣。"
            >
              <PreviewPanel className="min-h-0 py-10">
                <ErrorDemo idPrefix="dp-error-light" />
              </PreviewPanel>
              <PreviewPanel dark className="min-h-0 py-10">
                <ErrorDemo idPrefix="dp-error-dark" />
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>
        </div>
      </BrandScope>

      <Reveal>
        <PropsTable of={["DatePicker", "DateRangePicker", "TimePicker"]} />
      </Reveal>
    </div>
  );
}
