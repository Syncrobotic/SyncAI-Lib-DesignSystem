"use client";

import { useState } from "react";
import { Activity, CalendarClock, Globe, Info, PlugZap, Type } from "lucide-react";
import { Code } from "@/registry/syncai/ui/code";
import {
  Filters,
  FilterViews,
  filterRows,
  fromSearchParams,
  toSearchParams,
  type FilterField,
  type FilterRule,
  type FilterView,
} from "@/registry/syncai/ui/filters";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* 2722:2 — Filters（2722:519）：state=Empty、Applied、Modified、Picker open。 */

const STATUSES = ["patrolling", "charging", "offline", "needs-attention"];
const SITES = ["north", "south", "warehouse", "dock"];

// 40 台假機器人，欄位錯開配，讓每個條件都篩得出不同的數量。
const ROBOTS = Array.from({ length: 40 }, (_, i) => ({
  name: `R-${String(i + 1).padStart(2, "0")}`,
  status: STATUSES[(i * 7) % 11 < 6 ? 0 : (i * 7) % 11 < 8 ? 1 : (i * 7) % 11 < 10 ? 2 : 3],
  site: SITES[i % 4 === 3 && i % 3 === 0 ? 3 : i % 3],
  battery: (i * 37) % 100,
  lastSeen: `2026-12-${String((i % 16) + 1).padStart(2, "0")}`,
  docked: i % 5 === 0,
}));
type Robot = (typeof ROBOTS)[number];

const STATUS: FilterField = {
  key: "status",
  label: "Status",
  icon: Info,
  type: "option",
  options: [
    { value: "patrolling", label: "Patrolling" },
    { value: "charging", label: "Charging" },
    { value: "offline", label: "Offline" },
    { value: "needs-attention", label: "Needs attention" },
  ],
};
const SITE: FilterField = {
  key: "site",
  label: "Site",
  icon: Globe,
  type: "option",
  multiple: true,
  options: [
    { value: "north", label: "North campus" },
    { value: "south", label: "South campus" },
    { value: "warehouse", label: "Warehouse 3" },
    { value: "dock", label: "Dock" },
  ],
};
const BATTERY: FilterField = { key: "battery", label: "Battery", icon: Activity, type: "number", unit: "%", min: 0, max: 100 };
const LAST_SEEN: FilterField = { key: "lastSeen", label: "Last seen", icon: CalendarClock, type: "date" };
const FIELDS = [STATUS, SITE, BATTERY, LAST_SEEN];
const ALL_FIELDS = [
  ...FIELDS,
  { key: "name", label: "Name", icon: Type, type: "text" } as FilterField,
  { key: "docked", label: "Docked", icon: PlugZap, type: "boolean" } as FilterField,
];

const LOW: FilterRule = { field: "battery", operator: "lt", value: ["20"] };
const NORTH: FilterRule = { field: "site", operator: "any_of", value: ["north", "south", "warehouse"] };

function result(rules: FilterRule[], fields: FilterField[]) {
  const shown = filterRows(ROBOTS, rules, fields);
  return { shown, text: rules.length ? `${shown.length} of ${ROBOTS.length} robots` : `${ROBOTS.length} robots` };
}

function List({ items }: { items: Robot[] }) {
  return (
    <ul className="flex w-full flex-col divide-y divide-(--border) font-sans text-[14px]/[20px]">
      {items.slice(0, 4).map((r) => (
        <li key={r.name} className="flex items-baseline justify-between gap-3 py-2">
          <span className="text-(--text-primary)">{r.name}</span>
          <span className="truncate text-[12px] text-(--text-secondary)">
            {SITE.type === "option" && SITE.options.find((o) => o.value === r.site)?.label} · {r.battery}%
          </span>
        </li>
      ))}
      {items.length > 4 ? <li className="py-2 text-[12px] text-(--text-secondary)">Showing 4 of {items.length}</li> : null}
      {items.length === 0 ? <li className="py-2 text-[12px] text-(--text-secondary)">No robots match.</li> : null}
    </ul>
  );
}

type C = HTMLElement | null;

/** 彈出的選單掛在面板裡，才會跟著面板的深淺與品牌。 */
function PortalHost({ children }: { children: (container: C) => React.ReactNode }) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  return (
    <>
      {children(container)}
      <div ref={setContainer} />
    </>
  );
}

function Basic({
  initial = [LOW, NORTH],
  fields = FIELDS,
  container,
}: {
  initial?: FilterRule[];
  fields?: FilterField[];
  container: C;
}) {
  const [rules, setRules] = useState(initial);
  const r = result(rules, fields);
  return (
    <div className="flex w-full flex-col gap-4">
      <Filters fields={fields} value={rules} onValueChange={setRules} result={r.text} container={container} />
      <List items={r.shown} />
    </div>
  );
}

function UrlSynced({ container }: { container: C }) {
  const [rules, setRules] = useState(() =>
    fromSearchParams(new URLSearchParams("battery=between:20,80&status=is:patrolling"), FIELDS),
  );
  const query = toSearchParams(rules).toString();
  return (
    <div className="flex w-full flex-col gap-3">
      <Filters fields={FIELDS} value={rules} onValueChange={setRules} result={result(rules, FIELDS).text} container={container} />
      <p className="flex items-center gap-2 font-sans text-[12px] font-bold text-(--text-secondary)">
        URL <Code className="font-normal">/robots{query ? `?${decodeURIComponent(query)}` : ""}</Code>
      </p>
    </div>
  );
}

const VIEWS: FilterView[] = [
  { id: "all", label: "All Robots", rules: [] },
  { id: "low", label: "Low Battery", rules: [LOW] },
  {
    id: "offline-north",
    label: "Offline North",
    rules: [
      { field: "status", operator: "is", value: ["offline"] },
      { field: "site", operator: "any_of", value: ["north"] },
    ],
  },
];

function SavedViews({ container }: { container: C }) {
  const [views, setViews] = useState(VIEWS);
  const [rules, setRules] = useState<FilterRule[]>([LOW]);
  return (
    <div className="flex w-full flex-col gap-3">
      <FilterViews
        views={views}
        rules={rules}
        onSelect={(v) => setRules(v.rules)}
        onSave={(label, r) => setViews([...views, { id: `${label}-${views.length}`, label, rules: r }])}
        container={container}
      />
      <Filters fields={FIELDS} value={rules} onValueChange={setRules} result={result(rules, FIELDS).text} container={container} />
    </div>
  );
}

const SECTIONS = [
  {
    title: "01. Basic",
    code: `<Filters fields={fields} value={rules} onValueChange={setRules} result="16 of 40 robots" />`,
    footer: "按 + Filter 依序選欄位、條件、值，條件之間是且；點籌碼會在原處改它的值，Esc 退回上一步。",
    demo: (c: C) => <Basic container={c} />,
  },
  {
    title: "02. All field types",
    code: `{ type: "text" | "option" | "number" | "date" | "boolean", key, label, icon }`,
    footer: "文字、選項、數字、日期、是非五種欄位，每種有自己的條件，值一律存成字串陣列。",
    demo: (c: C) => (
      <Basic
        container={c}
        fields={ALL_FIELDS}
        initial={[
          { field: "name", operator: "contains", value: ["R-1"] },
          { field: "lastSeen", operator: "after", value: ["2026-12-04"] },
          { field: "docked", operator: "is_false", value: [] },
        ]}
      />
    ),
  },
  {
    title: "03. URL synced",
    code: `const rules = fromSearchParams(searchParams, fields);\nrouter.replace("?" + toSearchParams(next));`,
    footer: "每個條件寫成 欄位=條件:值，網址可以分享、重新整理後條件還在，壞掉或認不得的參數會被略過。",
    demo: (c: C) => <UrlSynced container={c} />,
  },
  {
    title: "04. Saved views",
    code: `<FilterViews views={views} rules={rules} onSelect={(v) => setRules(v.rules)} onSave={save} />`,
    footer: "條件和某個檢視相同時那顆籌碼亮起；從檢視改動後顯示 Modified 和 Reset，沒有對應檢視時可以 Save View。",
    demo: (c: C) => <SavedViews container={c} />,
  },
  {
    title: "05. Empty",
    code: `<Filters fields={fields} result="40 robots" />`,
    footer: "還沒有條件時只有 + Filter 和總數，Clear All 等到有條件才出現。",
    demo: (c: C) => <Basic initial={[]} container={c} />,
  },
];

export default function FiltersPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Filters</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Filters 用一列條件籌碼組出列表的查詢，條件之間都要成立，可以放進網址分享，也能存成常用的檢視。
          </p>
        </header>
      </Reveal>

      <div className="flex flex-col gap-32">
        {SECTIONS.map((s) => (
          <Reveal key={s.title}>
            <ShowcaseSection title={s.title} code={s.code} codeFooter={s.footer}>
              <PreviewPanel>
                <PortalHost>{s.demo}</PortalHost>
              </PreviewPanel>
              <PreviewPanel dark>
                <PortalHost>{s.demo}</PortalHost>
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>
        ))}
      </div>

      <Reveal>
        <PropsTable of={["Filters", "FilterViews"]} />
      </Reveal>
    </div>
  );
}
