import { Folder, Plus } from "lucide-react";
import { Button } from "@/registry/syncai/ui/button";
import { EmptyState } from "@/registry/syncai/ui/empty-state";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* --------------------------------------- 01. Full Page --------------------------------------- */

function FullPageDemo() {
  return (
    <EmptyState
      title="No data available"
      description="There are currently no records in this view. Create a new entry to get started."
      actions={
        // 862:11763 sets a plus beside the label, and 862:11764 letters it
        // capitalize — Button is uppercase everywhere else, so the transform is
        // cancelled here and the label shows the string as typed.
        // has-[>svg]:px-6, matching the variant Button uses: it tightens
        // horizontal padding to 20 once a button holds an icon, but 862:11762
        // keeps 25 with the plus in place. Same variant so tailwind-merge
        // replaces it rather than both surviving.
        <Button size="lg" className="normal-case has-[>svg]:px-6">
          <Plus aria-hidden="true" />
          Create New
        </Button>
      }
    />
  );
}

/* ----------------------------------- 02. Component-level ----------------------------------- */

function ComponentLevelDemo() {
  return (
    <EmptyState
      size="sm"
      // 862:11792 — a plain folder here, against the stacked discs the
      // full-page state uses.
      icon={<Folder />}
      title="No items to display"
      description="Once records are added, they will appear here."
      actions={
        // Default size, not sm: 862:11797 is 40 tall, and at sm this sat at 32.
        // normal-case for the same reason as the full-page action.
        //
        // The plus is not in 862:11797, which is label-only. Added so the two
        // actions on the page read as the same kind of thing — both open a
        // create flow — rather than one being marked and the other not.
        <Button variant="secondary" className="normal-case has-[>svg]:px-5">
          <Plus aria-hidden="true" />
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
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Empty State</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Empty State
            是一種為無資料情境量身打造的結構化引導元件，當系統處於初始開通、無歷史紀錄、查無搜尋結果、或資料被清空時，用以取代令人錯愕的空白畫面，透過溫和的插圖與明確的行動指引，向使用者解釋現況並引導跨出下一步。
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
            {/* 862:11754 pads 48 across and 40 down; the other two take
                PreviewPanel's own 40 all round. Heights are the file's —
                309, 179, 233. */}
            <PreviewPanel className="min-h-[309px] px-12 py-10">
              <FullPageDemo />
            </PreviewPanel>
            <PreviewPanel dark className="min-h-[309px] px-12 py-10">
              <FullPageDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Component-level"
            code={`<EmptyState\n  size="sm"\n  icon={<Folder />}\n  title="No items to display"\n  description="Once records are added, they will appear here."\n  actions={\n    <Button variant="secondary">\n      <Plus />\n      Add Item\n    </Button>\n  }\n/>`}
          >
            <PreviewPanel className="min-h-[179px]">
              <ComponentLevelDemo />
            </PreviewPanel>
            <PreviewPanel dark className="min-h-[179px]">
              <ComponentLevelDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="03. No Search Results"
            code={`<EmptyState\n  variant="no-results"\n  size="md"\n  title="No results found"\n  description='Check your spelling, try shifting to more general keywords, or clear your current filters."'\n/>`}
          >
            <PreviewPanel className="min-h-[233px]">
              <NoSearchResultsDemo />
            </PreviewPanel>
            <PreviewPanel dark className="min-h-[233px]">
              <NoSearchResultsDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>

      <Reveal>
        <PropsTable of={["EmptyState"]} />
      </Reveal>
    </div>
  );
}
