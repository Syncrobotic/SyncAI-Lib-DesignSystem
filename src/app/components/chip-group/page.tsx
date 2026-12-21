"use client";

import { useState } from "react";
import { ChipGroup } from "@/registry/syncai/ui/chip-group";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* 2679:260 — Chip Group（2679:465）：Single／Multiple／Overflow。 */

const TYPES = [
  { value: "all", label: "All", count: 67 },
  { value: "detection", label: "Detection", count: 42 },
  { value: "tracking", label: "Tracking", count: 18 },
  { value: "alerts", label: "Alerts", count: 7 },
];

const MORE = [
  ...TYPES.slice(1),
  { value: "patrol", label: "Patrol", count: 12 },
  { value: "docking", label: "Docking", count: 9 },
  { value: "mapping", label: "Mapping", count: 5 },
  { value: "inspection", label: "Inspection", count: 12_400 },
];

const VIEWS = [
  { value: "mine", label: "My robots" },
  { value: "offline", label: "Offline this week" },
  { value: "battery", label: "Low battery" },
  { value: "north", label: "North campus" },
];

function Facet() {
  const [value, setValue] = useState("detection");
  return <ChipGroup aria-label="Event type" options={TYPES} value={value} onValueChange={setValue} />;
}

function Folded() {
  const [value, setValue] = useState(["detection"]);
  return <ChipGroup aria-label="Event type" multiple max={4} options={MORE} value={value} onValueChange={setValue} />;
}

function SavedViews() {
  const [value, setValue] = useState("mine");
  return <ChipGroup aria-label="Saved views" options={VIEWS} value={value} onValueChange={setValue} />;
}

function Multiple() {
  const [value, setValue] = useState(["detection", "tracking"]);
  return (
    <ChipGroup aria-label="Event type" multiple options={MORE.slice(0, 4)} value={value} onValueChange={setValue} />
  );
}

function FilterLinks() {
  const [value, setValue] = useState("all");
  return (
    <ChipGroup
      aria-label="Event type"
      options={TYPES.map((o) => ({ ...o, href: `?type=${o.value}` }))}
      value={value}
      // 示範頁不真的換網址：點連結只換選中的那顆。
      onClickCapture={(e) => {
        const a = (e.target as HTMLElement).closest("a");
        if (!a) return;
        e.preventDefault();
        setValue(new URL(a.href).searchParams.get("type") ?? "all");
      }}
    />
  );
}

const SECTIONS = [
  {
    title: "01. Facet",
    code: `<ChipGroup aria-label="Event type" options={types} value={value} onValueChange={setValue} />`,
    footer: "單選永遠留一顆選中，所以要有一顆 All；數量寫在標籤裡，讀屏會念成 Detection 42。",
    demo: Facet,
  },
  {
    title: "02. Folded",
    code: `<ChipGroup multiple max={4} options={types} value={value} onValueChange={setValue} />`,
    footer: "超過 max 的收進 +N more，但已選的那顆就算在後面也照樣顯示；一萬以上的數量會縮寫成 12K。",
    demo: Folded,
  },
  {
    title: "03. Saved views",
    code: `<ChipGroup aria-label="Saved views" options={views} value={view} onValueChange={setView} />`,
    footer: "儲存的檢視不帶數量，用法和單選一樣。",
    demo: SavedViews,
  },
  {
    title: "04. Multiple",
    code: `<ChipGroup multiple options={types} value={["detection", "tracking"]} onValueChange={setValue} />`,
    footer: "複選每顆各自切換，可以一顆都不選。",
    demo: Multiple,
  },
  {
    title: "05. Filter links",
    code: `<ChipGroup options={types.map((o) => ({ ...o, href: \`?type=\${o.value}\` }))} value={current} />`,
    footer: "選項帶 href 就變成一排連結，目前那顆標 aria-current，篩選條件留在網址裡可以分享。",
    demo: FilterLinks,
  },
];

export default function ChipGroupPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Chip Group</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Chip Group 用一排帶數量的籌碼做單選或複選，項目多時可以收合，也可以改成一排篩選連結。
          </p>
        </header>
      </Reveal>

      <div className="flex flex-col gap-32">
        {SECTIONS.map((s) => (
          <Reveal key={s.title}>
            <ShowcaseSection title={s.title} code={s.code} codeFooter={s.footer}>
              <PreviewPanel>
                <s.demo />
              </PreviewPanel>
              <PreviewPanel dark>
                <s.demo />
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>
        ))}
      </div>

      <Reveal>
        <PropsTable of={["ChipGroup"]} />
      </Reveal>
    </div>
  );
}
