"use client";

import * as React from "react";
import {
  Pagination,
  PaginationContent,
  PaginationFirst,
  PaginationItem,
  PaginationLast,
  PaginationLink,
  PaginationNext,
  PaginationPageSize,
  PaginationPrevious,
} from "@/registry/syncai/ui/pagination";
import { BrandScope } from "@/components/components/brand-tabs";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/**
 * Radix portals a Select's menu to `document.body`, which escapes the `.dark`
 * class scoped to the dark `PreviewPanel` and leaves it wearing the light
 * palette. Mounting an empty anchor inside the panel and portaling into that
 * keeps it in the right scope.
 */
function PortalHost({ children }: { children: (container: HTMLDivElement | null) => React.ReactNode }) {
  const [container, setContainer] = React.useState<HTMLDivElement | null>(null);
  return (
    <>
      <div ref={setContainer} />
      {children(container)}
    </>
  );
}

/* --------------------------------------- 01. Standard Numbers --------------------------------------- */
/* Verbatim from Figma "Pagination" (node 338:5708): a plain three-page switcher —
   previous chevron, the active page, two inactive pages, next chevron. */

const PAGES = [1, 2, 3];

function StandardNumbersDemo() {
  const [page, setPage] = React.useState(1);

  return (
    <Pagination className="w-fit">
      <PaginationContent>
        <PaginationItem>
          {/* 851:10919 draws both chevrons while page one is active, so this
              section disables at the edges rather than hiding, which is what
              the denser row below does instead. */}
          <PaginationPrevious disabled={page === 1} onClick={() => setPage((p) => Math.max(1, p - 1))} />
        </PaginationItem>
        {PAGES.map((n) => (
          <PaginationItem key={n}>
            <PaginationLink isActive={n === page} onClick={() => setPage(n)}>
              {n}
            </PaginationLink>
          </PaginationItem>
        ))}
        <PaginationItem>
          <PaginationNext
            disabled={page === PAGES.length}
            onClick={() => setPage((p) => Math.min(PAGES.length, p + 1))}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}

/* ---------------------------------------- 02. Data Intensive ---------------------------------------- */
/* 338:5824 — a "Rows Per Page" selector on the left, and on the right the
   page indicator between its jump controls. The light panel sits on page one,
   where the file hides first/previous rather than dimming them; the dark one
   is mid-range, so the pair shows the row both ways. */

/* 851:10955 runs the chevrons at 16 here rather than the 20 they take among
   the numbers — a denser row, next to a 36-tall input. */
const COMPACT_ICON = "[&_svg]:size-4";

function DataIntensiveDemo({
  initialPage = 1,
  total = 12,
  container,
}: {
  initialPage?: number;
  total?: number;
  container?: HTMLDivElement | null;
}) {
  const labelClass = "font-sans text-xs leading-4 text-(--pg-meta-fg)";
  const [page, setPage] = React.useState(initialPage);
  // The field keeps its own draft so a half-typed number is not clamped on
  // every keystroke; it is committed on Enter or on leaving, and every control
  // that moves the page writes it back, which is why no effect syncs them.
  const [draft, setDraft] = React.useState(String(initialPage));
  const [pageSize, setPageSize] = React.useState(10);

  function goTo(next: number) {
    const clamped = Math.min(total, Math.max(1, next));
    setPage(clamped);
    setDraft(String(clamped));
  }

  function commitDraft() {
    const parsed = Number.parseInt(draft, 10);
    goTo(Number.isNaN(parsed) ? page : parsed);
  }

  return (
    <div className="flex w-full flex-wrap items-center justify-between gap-6">
      <PaginationPageSize value={pageSize} onValueChange={setPageSize} container={container} />

      <Pagination className="w-fit">
        <PaginationContent>
          {/* 245:1589 marks the disabled state "no show", and 851:10966 duly
              hides first/previous on page one rather than dimming them. */}
          {page > 1 ? (
            <>
              <PaginationItem>
                <PaginationFirst className={COMPACT_ICON} onClick={() => goTo(1)} />
              </PaginationItem>
              <PaginationItem>
                <PaginationPrevious className={COMPACT_ICON} onClick={() => goTo(page - 1)} />
              </PaginationItem>
            </>
          ) : null}
          <PaginationItem>
            {/* 851:10971 — Page / input / of 12 on 8 gaps, inside 16 of side
                margin, so the block measures 146. */}
            <div className="mx-4 flex items-center gap-2">
              <span className={labelClass}>Page</span>
              <input
                type="text"
                inputMode="numeric"
                value={draft}
                onChange={(event) => setDraft(event.target.value.replace(/[^0-9]/g, ""))}
                onKeyDown={(event) => {
                  if (event.key === "Enter") commitDraft();
                }}
                onBlur={commitDraft}
                aria-label="目前頁碼"
                className="h-9 w-[42px] rounded-sm border border-input bg-background text-center font-sans text-sm text-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
              />
              <span className={labelClass}>of {total}</span>
            </div>
          </PaginationItem>
          <PaginationItem>
            <PaginationNext className={COMPACT_ICON} disabled={page === total} onClick={() => goTo(page + 1)} />
          </PaginationItem>
          <PaginationItem>
            <PaginationLast className={COMPACT_ICON} disabled={page === total} onClick={() => goTo(total)} />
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
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Pagination</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Pagination
            允許使用者在一組相關的分割頁面之間進行前後切換、精準跳轉或檢視當前進度，通常固定配置於資料列表的正下方，具備明確的橫向佈局與點擊熱區，可以是純粹的數字頁碼切換，也可以結合每頁筆數調整提供高效率的資料瀏覽體驗。
          </p>
        </header>
      </Reveal>

      {/* Brand switcher + the previews it re-themes */}
      <BrandScope>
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
              code={`{/* 標籤 + 每頁筆數下拉是共用的一塊，Data Grid 的 footer 用的是同一個 */}\n<PaginationPageSize value={pageSize} onValueChange={setPageSize} />\n\n<Pagination>\n  <PaginationContent>\n    <PaginationItem><PaginationFirst disabled={page === 1} /></PaginationItem>\n    <PaginationItem><PaginationPrevious disabled={page === 1} /></PaginationItem>\n    <PaginationItem>Page {page} of {totalPages}</PaginationItem>\n    <PaginationItem><PaginationNext disabled={page === totalPages} /></PaginationItem>\n    <PaginationItem><PaginationLast disabled={page === totalPages} /></PaginationItem>\n  </PaginationContent>\n</Pagination>`}
            >
              {/* Tall enough for the page-size menu to open inside the panel:
                  portalled into it, a menu that overhangs would take the
                  page's own light background through its translucent fill. */}
              <PreviewPanel className="min-h-80 sm:col-span-2">
                <PortalHost>{(container) => <DataIntensiveDemo container={container} />}</PortalHost>
              </PreviewPanel>
              <PreviewPanel dark className="min-h-80 sm:col-span-2">
                {/* Page 4 of 12, so the pair also shows the row with its
                    first/previous controls present. */}
                <PortalHost>{(container) => <DataIntensiveDemo initialPage={4} container={container} />}</PortalHost>
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>
        </div>
      </BrandScope>

      <Reveal>
        <PropsTable of={["PaginationLink", "PaginationPageSize"]} />
      </Reveal>
    </div>
  );
}
