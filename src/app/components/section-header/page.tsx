"use client";

import { Button } from "@/registry/syncai/ui/button";
import { SectionHeader } from "@/registry/syncai/ui/section-header";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* 2651:2 — Section Header（2651:239）：level Page／Surface。 */

function PageLevel() {
  return (
    <SectionHeader
      className="w-full"
      title="Robots"
      count={1284}
      description="Online in the last 24 hours."
      line
      actions={
        <>
          <Button variant="ghost">Export</Button>
          <Button variant="secondary">Add</Button>
        </>
      }
    />
  );
}

function SurfaceLevel() {
  return (
    <div className="w-full max-w-[440px] rounded-lg border border-(--border-divider) bg-(--bg-surface) p-5">
      <SectionHeader
        level="surface"
        title="Robots"
        count={1284}
        description="Online in the last 24 hours."
        line
        actions={
          <>
            <Button variant="ghost" size="sm">
              Export
            </Button>
            <Button variant="secondary" size="sm">
              Add
            </Button>
          </>
        }
      />
    </div>
  );
}

export default function SectionHeaderPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">
            Section Header
          </h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Section Header 是頁面裡每一段內容的標題，分成放在卡片外的 Page 層與放在卡片或面板裡的 Surface
            層，標題後面以千分位完整寫出筆數，右側放這一段的操作，需要時在底下畫一條分隔線。
          </p>
        </header>
      </Reveal>

      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Page"
            code={`<SectionHeader title="Robots" count={1284} description="Online in the last 24 hours." line
  actions={<>
    <Button variant="ghost">Export</Button>
    <Button variant="secondary">Add</Button>
  </>}
/>`}
            codeFooter="Page 層是 16 粗體的 h2，放在頁面標題底下、卡片外面，按鈕用 Medium。筆數寫 1,284，不寫 1.2K。"
          >
            <PreviewPanel>
              <PageLevel />
            </PreviewPanel>
            <PreviewPanel dark>
              <PageLevel />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Surface"
            code={`<SectionHeader level="surface" title="Robots" count={1284} line
  actions={<Button variant="secondary" size="sm">Add</Button>}
/>`}
            codeFooter="Surface 層是 14 Medium 的 h3，永遠不用粗體，放在卡片、抽屜或面板裡，按鈕用 Small。"
          >
            <PreviewPanel>
              <SurfaceLevel />
            </PreviewPanel>
            <PreviewPanel dark>
              <SurfaceLevel />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>

      <Reveal>
        <PropsTable of={["SectionHeader"]} />
      </Reveal>
    </div>
  );
}
