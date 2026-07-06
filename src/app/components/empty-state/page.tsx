import { Button } from "@/registry/syncai/ui/button";
import { EmptyState } from "@/registry/syncai/ui/empty-state";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { Reveal } from "@/components/motion/reveal";

/* --------------------------------------- 01. Full Page --------------------------------------- */

function FullPageDemo() {
  return (
    <EmptyState
      title="No data available"
      description="There are currently no records in this view. Create a new entry to get started."
      actions={<Button size="lg">Create New</Button>}
    />
  );
}

/* ----------------------------------- 02. Component-level ----------------------------------- */

function ComponentLevelDemo() {
  return (
    <EmptyState
      size="sm"
      title="No items to display"
      description="Once records are added, they will appear here."
      actions={
        <Button variant="secondary" size="sm">
          Add Item
        </Button>
      }
    />
  );
}

/* ---------------------------------- 03. No Search Results ---------------------------------- */

function NoSearchResultsDemo() {
  return (
    <EmptyState
      variant="no-results"
      size="md"
      title="No results found"
      description={`Check your spelling, try shifting to more general keywords, or clear your current filters."`}
    />
  );
}

/* --------------------------------------------- Page --------------------------------------------- */

export default function EmptyStatePage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <p className="font-ui text-xs font-bold uppercase tracking-[2.4px] text-(--fc-eyebrow)">
            Components &gt; <span>Empty State</span>
          </p>
          <h1 className="font-brand text-6xl font-black tracking-[2px] text-(--fc-anchor-grey)">Empty State</h1>
          <p className="max-w-prose text-lg leading-[1.6] text-(--fc-body)">
            Empty State
            是一種為無資料情境設計的結構化引導元件，當系統處於初始開通、無歷史紀錄、查無搜尋結果、或資料被清空時，用以取代空畫面，任務在於安撫焦慮與行動指引，配合明確的描述，向使用者解釋現況，引導用戶跨出下一步，是建構產品情感體驗與維持工作流暢度的組件。
          </p>
        </header>
      </Reveal>

      {/* Showcase sections */}
      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Full Page"
            code={`<EmptyState\n  title="No data available"\n  description="There are currently no records in this view. Create a new entry to get started."\n  actions={<Button size="lg">Create New</Button>}\n/>`}
          >
            <PreviewPanel className="min-h-[460px]">
              <FullPageDemo />
            </PreviewPanel>
            <PreviewPanel dark className="min-h-[460px]">
              <FullPageDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Component-level"
            code={`<EmptyState\n  size="sm"\n  title="No items to display"\n  description="Once records are added, they will appear here."\n  actions={\n    <Button variant="secondary" size="sm">Add Item</Button>\n  }\n/>`}
          >
            <PreviewPanel className="min-h-[260px]">
              <ComponentLevelDemo />
            </PreviewPanel>
            <PreviewPanel dark className="min-h-[260px]">
              <ComponentLevelDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="03. No Search Results"
            code={`<EmptyState\n  variant="no-results"\n  size="md"\n  title="No results found"\n  description='Check your spelling, try shifting to more general keywords, or clear your current filters."'\n/>`}
          >
            <PreviewPanel className="min-h-[280px]">
              <NoSearchResultsDemo />
            </PreviewPanel>
            <PreviewPanel dark className="min-h-[280px]">
              <NoSearchResultsDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>
    </div>
  );
}
