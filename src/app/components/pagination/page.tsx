"use client";

import {
  Pagination,
  PaginationContent,
  PaginationFirst,
  PaginationItem,
  PaginationLast,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/registry/syncai/ui/pagination";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/syncai/ui/select";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

const brandTabs = [
  { label: "SYNCROBOTIC", active: true },
  { label: "ORBIE", active: false },
  { label: "LOCALMIND", active: false },
];

/* --------------------------------------- 01. Standard Numbers --------------------------------------- */
/* Verbatim from Figma "Pagination" (node 338:5708): a plain three-page switcher —
   previous chevron, the active page, two inactive pages, next chevron. */

function StandardNumbersDemo() {
  return (
    <Pagination className="w-fit">
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious />
        </PaginationItem>
        <PaginationItem>
          <PaginationLink isActive>1</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink>2</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink>3</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationNext />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}

/* ---------------------------------------- 02. Data Intensive ---------------------------------------- */
/* Verbatim from Figma: a "Rows Per Page" selector paired with first/prev/next/last
   jump controls and a "Page [n] of [total]" indicator — the light panel shows the
   first/previous controls in their disabled (already-at-edge) state, the dark panel
   shows them enabled, so both states are visible across the pair. */

function DataIntensiveDemo({ dark }: { dark?: boolean }) {
  const labelClass = cn("font-ui text-xs capitalize", dark ? "text-white/40" : "text-(--fc-anchor-grey)");
  const pageLabelClass = cn("font-ui text-xs", dark ? "text-white/60" : "text-(--fc-anchor-grey)");

  return (
    <div className="flex w-full flex-wrap items-center justify-between gap-6">
      <div className="flex items-center gap-2">
        <span className={labelClass}>Rows Per Page</span>
        <Select defaultValue="10">
          <SelectTrigger className="h-9 w-[84px] gap-1 px-3 text-xs" aria-label="每頁筆數">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {[10, 20, 50].map((size) => (
              <SelectItem key={size} value={String(size)}>
                {size}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Pagination className="w-fit">
        <PaginationContent>
          <PaginationItem>
            <PaginationFirst disabled={!dark} />
          </PaginationItem>
          <PaginationItem>
            <PaginationPrevious disabled={!dark} />
          </PaginationItem>
          <PaginationItem>
            <div className="flex items-center gap-2 px-2">
              <span className={pageLabelClass}>Page</span>
              <input
                type="text"
                readOnly
                value={3}
                aria-label="目前頁碼"
                className="h-9 w-11 rounded-lg border border-primary/20 bg-background text-center font-ui text-sm text-foreground shadow-e1 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
              />
              <span className={pageLabelClass}>of 12</span>
            </div>
          </PaginationItem>
          <PaginationItem>
            <PaginationNext />
          </PaginationItem>
          <PaginationItem>
            <PaginationLast />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  );
}

/* --------------------------------------------- Page --------------------------------------------- */

export default function PaginationPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <p className="font-ui text-xs font-bold uppercase tracking-[2.4px] text-(--fc-eyebrow)">
            Components &gt; <span>Pagination</span>
          </p>
          <h1 className="font-brand text-6xl font-black tracking-[2px] text-(--fc-anchor-grey)">Pagination</h1>
          <p className="max-w-prose text-lg leading-[1.6] text-(--fc-body)">
            Pagination
            允許使用者在一組相關的分割頁面之間進行前後切換、精準跳轉或檢視當前進度，通常固定配置於資料列表的正下方，具備明確的橫向佈局與點擊熱區，可以是純粹的數字頁碼切換，也可以結合每頁筆數調整提供高效率的資料瀏覽體驗。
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
            title="01. Standard Numbers"
            code={`<Pagination>\n  <PaginationContent>\n    <PaginationItem><PaginationPrevious onClick={...} /></PaginationItem>\n    <PaginationItem><PaginationLink isActive>1</PaginationLink></PaginationItem>\n    <PaginationItem><PaginationLink>2</PaginationLink></PaginationItem>\n    <PaginationItem><PaginationLink>3</PaginationLink></PaginationItem>\n    <PaginationItem><PaginationNext onClick={...} /></PaginationItem>\n  </PaginationContent>\n</Pagination>\n\n{/* Truncated range */}\n<PaginationItem><PaginationEllipsis /></PaginationItem>`}
          >
            <PreviewPanel>
              <StandardNumbersDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <StandardNumbersDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Data Intensive"
            code={`<div className="flex items-center gap-2">\n  <span>Rows Per Page</span>\n  <Select defaultValue="10">\n    <SelectTrigger><SelectValue /></SelectTrigger>\n    <SelectContent>\n      <SelectItem value="10">10</SelectItem>\n      <SelectItem value="20">20</SelectItem>\n      <SelectItem value="50">50</SelectItem>\n    </SelectContent>\n  </Select>\n</div>\n\n<Pagination>\n  <PaginationContent>\n    <PaginationItem><PaginationFirst disabled={page === 1} /></PaginationItem>\n    <PaginationItem><PaginationPrevious disabled={page === 1} /></PaginationItem>\n    <PaginationItem>Page {page} of {totalPages}</PaginationItem>\n    <PaginationItem><PaginationNext disabled={page === totalPages} /></PaginationItem>\n    <PaginationItem><PaginationLast disabled={page === totalPages} /></PaginationItem>\n  </PaginationContent>\n</Pagination>`}
          >
            <PreviewPanel className="sm:col-span-2">
              <DataIntensiveDemo />
            </PreviewPanel>
            <PreviewPanel dark className="sm:col-span-2">
              <DataIntensiveDemo dark />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>
    </div>
  );
}
