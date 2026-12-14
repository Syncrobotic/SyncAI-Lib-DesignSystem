"use client";

import * as React from "react";
import type { DateRange } from "react-day-picker";

import { Calendar } from "@/registry/syncai/ui/calendar";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* Figma: Calendar（2683:2）。日期照檔案寫死成 2026 年 12 月、今天 8 日、25 與 26
 * 停用，示範才能跟檔案逐格對照，而不是隨著哪天打開頁面而變。 */

const MONTH = new Date(2026, 11, 1);
const TODAY = new Date(2026, 11, 8);
const DISABLED = [new Date(2026, 11, 25), new Date(2026, 11, 26)];

/* Same surface DatePicker puts the calendar on. */
function Surface({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto w-fit rounded-md border border-[color:var(--cal-border)] bg-[color:var(--cal-bg)] p-5 shadow-[var(--cal-shadow)] backdrop-blur-[var(--cal-blur)]">
      {children}
    </div>
  );
}

function SingleDemo() {
  const [selected, setSelected] = React.useState<Date | undefined>(new Date(2026, 11, 15));
  return (
    <Surface>
      <Calendar
        mode="single"
        selected={selected}
        onSelect={setSelected}
        defaultMonth={MONTH}
        today={TODAY}
        disabled={DISABLED}
      />
    </Surface>
  );
}

function RangeDemo() {
  const [range, setRange] = React.useState<DateRange | undefined>({
    from: new Date(2026, 11, 14),
    to: new Date(2026, 11, 18),
  });
  return (
    <Surface>
      <Calendar
        mode="range"
        selected={range}
        onSelect={setRange}
        defaultMonth={MONTH}
        today={TODAY}
        disabled={DISABLED}
      />
    </Surface>
  );
}

export default function CalendarPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Calendar</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Calendar 是 DatePicker 彈出的那張月曆，也可以單獨放在頁面上。日期格是 40×36 的圓角格：今天用外框加粗體標出，選中的日期與區間兩端填品牌漸層，區間中間是一條淡色帶；不屬於本月的日期淡一階，停用的日期再淡一階而且點不了。點月份標題可以直接跳到其他年月。
          </p>
        </header>
      </Reveal>

      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Single"
            code={`<Calendar
  mode="single"
  selected={date}
  onSelect={setDate}
  disabled={[new Date(2026, 11, 25), new Date(2026, 11, 26)]}
/>`}
          >
            <PreviewPanel>
              <SingleDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <SingleDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Range"
            code={`<Calendar mode="range" selected={range} onSelect={setRange} />`}
          >
            <PreviewPanel>
              <RangeDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <RangeDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>

      <Reveal>
        <PropsTable of={["Calendar"]} />
      </Reveal>
    </div>
  );
}
