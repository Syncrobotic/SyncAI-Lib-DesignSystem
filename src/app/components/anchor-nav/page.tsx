import { AnchorNav, AnchorNavItem } from "@/registry/syncai/ui/anchor-nav";
import { Skeleton } from "@/registry/syncai/ui/skeleton";
import { Button } from "@/registry/syncai/ui/button";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

/* -------------------------------------- Shared demo content filler -------------------------------------- */
/* Mirrors the Figma mockup's "page content" filler beside/below every Anchor Nav demo: a tinted heading
   chip followed by three placeholder lines, the last one shorter. */

function DemoContentSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("flex w-full flex-col gap-4", className)}>
      <Skeleton className="h-6 w-[71px] rounded-sm" />
      <div className="flex w-full flex-col gap-2">
        <Skeleton className="h-3 w-full rounded-sm" />
        <Skeleton className="h-3 w-full rounded-sm" />
        <Skeleton className="h-3 w-[45%] rounded-sm" />
      </div>
    </div>
  );
}

/* ------------------------------------- 01. Horizontal Sticky ------------------------------------- */

function HorizontalDemo() {
  return (
    <div className="flex w-full flex-col items-center gap-8">
      <AnchorNav variant="horizontal" activeHref="#basic">
        <AnchorNavItem href="#basic">基本設定</AnchorNavItem>
        <AnchorNavItem href="#security">安全性</AnchorNavItem>
        <AnchorNavItem href="#notifications">通知</AnchorNavItem>
      </AnchorNav>
      <DemoContentSkeleton />
    </div>
  );
}

/* --------------------------------------- 02. Vertical Rail --------------------------------------- */

function VerticalDemo() {
  return (
    <div className="flex w-full max-w-128 gap-12">
      <AnchorNav variant="vertical" activeHref="#intro" className="shrink-0">
        <AnchorNavItem href="#intro">介紹</AnchorNavItem>
        <AnchorNavItem href="#specs">參數規格</AnchorNavItem>
        <AnchorNavItem href="#deploy">部署指南</AnchorNavItem>
        <AnchorNavItem href="#faq">常見問題</AnchorNavItem>
      </AnchorNav>
      <DemoContentSkeleton className="flex-1 justify-center" />
    </div>
  );
}

/* ------------------------------------- 03. Marketing Landing ------------------------------------- */

function MarketingDemo() {
  return (
    <div className="flex w-full flex-col items-center gap-8">
      <AnchorNav variant="marketing" activeHref="#solutions">
        <AnchorNavItem href="#solutions">Solutions</AnchorNavItem>
        <AnchorNavItem href="#features">Features</AnchorNavItem>
        <AnchorNavItem href="#qa">Q&amp;A</AnchorNavItem>
        <Button size="sm">Free Trial</Button>
      </AnchorNav>
      <DemoContentSkeleton />
    </div>
  );
}

/* --------------------------------------------- Page --------------------------------------------- */

export default function AnchorNavPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <p className="font-ui text-xs font-bold uppercase tracking-[2.4px] text-(--fc-eyebrow)">
            Components &gt; <span>Anchor Nav</span>
          </p>
          <h1 className="font-brand text-6xl font-black tracking-[2px] text-(--fc-anchor-grey)">Anchor Nav</h1>
          <p className="max-w-prose text-lg leading-[1.6] text-(--fc-body)">
            Anchor
            Nav是專為長網頁設計的頁面內導航元件，具備雙向聯動機制，點擊導覽項目時網頁會平滑滾動至對應章節，而使用者自行滾動網頁時，導覽列也會實時偵測當前視窗內的章節標題並自動高亮對應標籤，藉此達到結構化內容與高效跨章節跳轉的流暢體驗。
          </p>
        </header>
      </Reveal>

      {/* Showcase sections */}
      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Horizontal Sticky"
            code={`<AnchorNav variant="horizontal" activeHref="#basic">\n  <AnchorNavItem href="#basic">基本設定</AnchorNavItem>\n  <AnchorNavItem href="#security">安全性</AnchorNavItem>\n  <AnchorNavItem href="#notifications">通知</AnchorNavItem>\n</AnchorNav>`}
          >
            <PreviewPanel className="flex-col items-stretch">
              <HorizontalDemo />
            </PreviewPanel>
            <PreviewPanel dark className="flex-col items-stretch">
              <HorizontalDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Vertical Rail"
            code={`<AnchorNav variant="vertical" activeHref="#intro">\n  <AnchorNavItem href="#intro">介紹</AnchorNavItem>\n  <AnchorNavItem href="#specs">參數規格</AnchorNavItem>\n  <AnchorNavItem href="#deploy">部署指南</AnchorNavItem>\n  <AnchorNavItem href="#faq">常見問題</AnchorNavItem>\n</AnchorNav>`}
          >
            <PreviewPanel className="items-center justify-center">
              <VerticalDemo />
            </PreviewPanel>
            <PreviewPanel dark className="items-center justify-center">
              <VerticalDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="03. Marketing Landing"
            code={`<AnchorNav variant="marketing" activeHref="#solutions">\n  <AnchorNavItem href="#solutions">Solutions</AnchorNavItem>\n  <AnchorNavItem href="#features">Features</AnchorNavItem>\n  <AnchorNavItem href="#qa">Q&A</AnchorNavItem>\n  <Button size="sm">Free Trial</Button>\n</AnchorNav>`}
          >
            <PreviewPanel className="flex-col items-stretch">
              <MarketingDemo />
            </PreviewPanel>
            <PreviewPanel dark className="flex-col items-stretch">
              <MarketingDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>
    </div>
  );
}
