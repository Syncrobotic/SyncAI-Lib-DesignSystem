"use client";

import { useState } from "react";
import { Divider } from "@/registry/syncai/ui/divider";
import { Facets, FacetsDrawer, type Facet, type FacetValue } from "@/registry/syncai/ui/facets";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* 2721:613 — Facets（2721:1094）：type=Column 與 type=Drawer。 */

const SITES = ["North campus", "South campus", "Warehouse 3"];
const SENSORS = ["Camera", "Lidar", "Thermal", "IMU", "Radar", "GPS", "Ultrasonic"];
const TASKS = ["Patrol", "Inspection"];

// 24 筆假錄影，欄位輪流配，讓每個條件都有不同的數量。
const RECORDINGS = Array.from({ length: 24 }, (_, i) => ({
  id: `REC-${String(i + 1).padStart(3, "0")}`,
  site: SITES[i % 7 < 4 ? 0 : i % 7 < 6 ? 1 : 2],
  sensor: SENSORS[(i * 3) % 5],
  task: TASKS[i % 3 === 0 ? 1 : 0],
}));
type Recording = (typeof RECORDINGS)[number];
const FIELDS = { site: SITES, sensor: SENSORS, task: TASKS } as const;
const LABELS = { site: "Site", sensor: "Sensor", task: "Task" } as const;
type Key = keyof typeof FIELDS;

const matches = (r: Recording, value: FacetValue, skip?: Key) =>
  (Object.keys(FIELDS) as Key[]).every((k) => k === skip || !value[k]?.length || value[k].includes(r[k]));

/** 每個條件的數量算的是「其他面向已選之後」的結果，同一面向裡是「或」。 */
function facetsFor(value: FacetValue): Facet[] {
  return (Object.keys(FIELDS) as Key[]).map((k) => ({
    key: k,
    label: LABELS[k],
    options: FIELDS[k].map((v) => ({
      value: v,
      label: v,
      count: RECORDINGS.filter((r) => r[k] === v && matches(r, value, k)).length,
    })),
  }));
}

function useFilters(initial: FacetValue = { site: ["North campus"] }) {
  const [value, setValue] = useState<FacetValue>(initial);
  const shown = RECORDINGS.filter((r) => matches(r, value));
  return { value, setValue, shown, facets: facetsFor(value), result: `${shown.length} of ${RECORDINGS.length} recordings` };
}

function List({ items, className = "" }: { items: Recording[]; className?: string }) {
  return (
    <ul className={`flex min-w-0 flex-1 flex-col divide-y divide-(--border) font-sans text-[14px]/[20px] ${className}`}>
      {items.slice(0, 6).map((r) => (
        <li key={r.id} className="flex items-baseline justify-between gap-3 py-2.5">
          <span className="text-(--text-primary)">{r.id}</span>
          <span className="truncate text-[12px] text-(--text-secondary)">
            {r.site} · {r.sensor}
          </span>
        </li>
      ))}
      {items.length > 6 ? <li className="py-2.5 text-[12px] text-(--text-secondary)">and {items.length - 6} more</li> : null}
      {items.length === 0 ? <li className="py-2.5 text-[12px] text-(--text-secondary)">No recordings match.</li> : null}
    </ul>
  );
}

function BesideList() {
  const f = useFilters();
  return (
    <div className="flex w-full gap-8">
      <Facets facets={f.facets} value={f.value} onValueChange={f.setValue} result={f.result} max={4} />
      {/* 篩選和結果是兩種內容，中間用一條直線隔開。 */}
      <Divider orientation="vertical" className="h-auto self-stretch max-md:hidden" />
      <List items={f.shown} className="max-md:hidden" />
    </div>
  );
}

function ShowAll() {
  const f = useFilters({ sensor: ["Radar"] });
  return (
    <Facets
      facets={f.facets.filter((x) => x.key === "sensor")}
      value={f.value}
      onValueChange={f.setValue}
      result={f.result}
      max={3}
    />
  );
}

/** 一支手機大小的框；transform 讓抽屜的 fixed 以這個框為準，而不是整個視窗。 */
function Phone({ children }: { children: (container: HTMLDivElement | null) => React.ReactNode }) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  return (
    <div className="relative h-[600px] w-[340px] transform-gpu overflow-hidden rounded-[28px] border border-(--border) bg-(--bg-base)">
      <div ref={setContainer} />
      {children(container)}
    </div>
  );
}

function OnPhone({ open }: { open?: boolean }) {
  const f = useFilters();
  return (
    <Phone>
      {(container) => (
        <div className="flex h-full flex-col gap-3 p-4">
          <div className="flex items-center justify-between">
            <span className="font-sans text-[12px] text-(--text-secondary)">{f.result}</span>
            <FacetsDrawer
              facets={f.facets}
              value={f.value}
              onValueChange={f.setValue}
              max={4}
              container={container}
              defaultOpen={open}
              modal={open ? false : undefined}
            />
          </div>
          <List items={f.shown} />
        </div>
      )}
    </Phone>
  );
}

const SECTIONS = [
  {
    title: "01. Beside list",
    code: `<Facets facets={facets} value={value} onValueChange={setValue} result="8 of 24 recordings" />`,
    footer: "每個面向是一組 Choice Field，同一面向裡是或、不同面向之間是且；數量為 0 的那列會停用，免得選了清單變空。",
    demo: () => <BesideList />,
  },
  {
    title: "02. Show all",
    code: `<Facets facets={[sensor]} max={3} … />`,
    footer: "超過 max 的面向先顯示前幾列和 Show all，已勾的那列就算在後面也會留著。",
    demo: () => <ShowAll />,
  },
  {
    title: "03. On phones",
    code: `<FacetsDrawer facets={facets} value={value} onValueChange={setValue} />`,
    footer: "手機上把整欄收成一顆 Filters 按鈕，上面的數字是目前套用的條件數。",
    demo: () => <OnPhone />,
  },
  {
    title: "04. Filters on a phone",
    code: `<FacetsDrawer open={open} onOpenChange={setOpen} … />`,
    footer: "抽屜裡勾的是草稿，按 Done 才套用、Clear All 清空草稿，用其他方式關掉就放棄，背後的清單不會在挑選途中跳動。",
    demo: () => <OnPhone open />,
  },
];

export default function FacetsPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Facets</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Facets 是放在列表旁邊的一欄篩選，每個條件都附上數量，在手機上則收進從底部拉起的抽屜。
          </p>
        </header>
      </Reveal>

      <div className="flex flex-col gap-32">
        {SECTIONS.map((s) => (
          <Reveal key={s.title}>
            <ShowcaseSection title={s.title} code={s.code} codeFooter={s.footer}>
              <PreviewPanel>{s.demo()}</PreviewPanel>
              <PreviewPanel dark>{s.demo()}</PreviewPanel>
            </ShowcaseSection>
          </Reveal>
        ))}
      </div>

      <Reveal>
        <PropsTable of={["Facets", "FacetsDrawer"]} />
      </Reveal>
    </div>
  );
}
