"use client";

import { useState } from "react";
import { Code } from "@/registry/syncai/ui/code";
import { FilterForm } from "@/registry/syncai/ui/filter-form";
import { SearchInput } from "@/registry/syncai/ui/search-input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/syncai/ui/select";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* 2722:522 — Filter Form（2722:745）：example=Search、Facets。 */

type C = HTMLElement | null;

function PortalHost({ children }: { children: (container: C) => React.ReactNode }) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  return (
    <>
      {children(container)}
      <div ref={setContainer} />
    </>
  );
}

/** 示範不真的改這一頁的網址，而是把表單算出來的網址印在下面。 */
function UrlPreview({ url }: { url: string }) {
  return (
    <p className="flex items-center gap-2 font-sans text-[12px] font-bold text-(--text-secondary)">
      URL <Code className="font-normal">{url}</Code>
    </p>
  );
}

function Search() {
  const [q, setQ] = useState("north gate");
  const [url, setUrl] = useState("/robots?q=north+gate");
  return (
    <div className="flex w-full flex-col gap-3">
      <FilterForm action="/robots" onNavigate={setUrl}>
        <div className="w-80 max-w-full">
          <SearchInput name="q" aria-label="Search robots" placeholder="Search robots" value={q} onValueChange={setQ} />
        </div>
      </FilterForm>
      <UrlPreview url={url} />
    </div>
  );
}

const SELECTS = [
  {
    name: "status",
    label: "Status",
    initial: "patrolling",
    options: [
      ["any", "Any"],
      ["patrolling", "Patrolling"],
      ["charging", "Charging"],
      ["offline", "Offline"],
    ],
  },
  {
    name: "site",
    label: "Site",
    initial: "any",
    options: [
      ["any", "Any"],
      ["north", "North campus"],
      ["south", "South campus"],
    ],
  },
  {
    name: "sort",
    label: "Sort",
    initial: "last-seen",
    options: [
      ["name", "Name"],
      ["last-seen", "Last seen"],
      ["battery", "Battery"],
    ],
  },
];

function Facets({ container }: { container: C }) {
  const [q, setQ] = useState("north gate");
  const [url, setUrl] = useState("/robots?q=north+gate&status=patrolling&sort=last-seen");
  return (
    <div className="flex w-full flex-col gap-3">
      <FilterForm action="/robots" onNavigate={setUrl} defaults={{ status: "any", site: "any", sort: "name" }}>
        <div className="w-80 max-w-full">
          <SearchInput name="q" aria-label="Search robots" placeholder="Search robots" value={q} onValueChange={setQ} />
        </div>
        {SELECTS.map((s) => (
          <Select key={s.name} name={s.name} defaultValue={s.initial}>
            <SelectTrigger aria-label={s.label} className="w-auto">
              <span className="text-(--text-secondary)">{s.label}:</span>
              <SelectValue />
            </SelectTrigger>
            <SelectContent container={container}>
              {s.options.map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ))}
      </FilterForm>
      <UrlPreview url={url} />
    </div>
  );
}

const SECTIONS = [
  {
    title: "01. Search",
    code: `<FilterForm action="/robots">\n  <SearchInput name="q" … />\n</FilterForm>`,
    footer: "停止打字 400ms 後才套用，而且取代目前這筆瀏覽紀錄，打一個字不會多一筆上一頁；按 Enter 立刻套用。",
    demo: () => <Search />,
  },
  {
    title: "02. Facets",
    code: `<FilterForm action="/robots" defaults={{ status: "any", site: "any", sort: "name" }}>`,
    footer: "選好選項立刻套用；值等於 defaults 的欄位和空白欄位不寫進網址，頁碼 page 也會拿掉，換條件就從第一頁開始。",
    demo: (c: C) => <Facets container={c} />,
  },
];

export default function FilterFormPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Filter Form</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Filter Form 是把篩選條件寫進網址的表單，打字停下或選好選項就會套用，頁面還沒載入腳本時也能照常送出。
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
        <PropsTable of={["FilterForm"]} />
      </Reveal>
    </div>
  );
}
