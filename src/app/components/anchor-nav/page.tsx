"use client";

import * as React from "react";

import { AnchorNav, AnchorNavItem } from "@/registry/syncai/ui/anchor-nav";
import { Button } from "@/registry/syncai/ui/button";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

/* ------------------------------------------ Demo scaffolding ------------------------------------------
 * Anchor Nav is the one component that cannot be shown standing still: its
 * whole claim is the two-way link between the list and the reading position.
 * So each demo is a small working page — real section copy in its own
 * scroller, with the nav pointed at it. Clicking an item scrolls the panel to
 * that section; scrolling the panel moves the highlight.
 *
 * Every panel renders the demo twice (light and dark), so the section ids are
 * built from a per-instance useId — two copies of "#intro" in one document and
 * the querySelector in both navs would find the same one. The colons useId
 * returns are stripped, since they are not valid in a selector. */

type DemoSection = { key: string; label: string; title: string; body: string[] };

function useSectionIds(sections: DemoSection[]) {
  const uid = React.useId().replace(/:/g, "");
  return React.useMemo(
    () => sections.map((section) => ({ ...section, id: `${uid}-${section.key}`, href: `#${uid}-${section.key}` })),
    [sections, uid],
  );
}

function DemoPage({
  sections,
  onRoot,
  className,
}: {
  sections: ReturnType<typeof useSectionIds>;
  onRoot: (el: HTMLDivElement | null) => void;
  className?: string;
}) {
  return (
    <div
      ref={onRoot}
      // A scroller of its own, so the nav has somewhere to scroll to without
      // moving the docs page underneath it.
      className={cn(
        "w-full overflow-y-auto overscroll-contain",
        "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        className,
      )}
    >
      <div className="flex flex-col gap-8">
        {sections.map((section) => (
          <section key={section.id} id={section.id} className="flex flex-col gap-2">
            {/* 這一段是示範用的假內文，不是 Anchor Nav 元件本身的一部分。原本寫
                text-xs（12px）—— 字級表上 12 只是 Body Small 的手機值，桌面那一欄是
                14，所以這裡在桌面尺寸讀起來比站上任何內文都小一階。改成 Body Small
                的桌面值 14/1.5；標題跟著上一階到 Body Medium 16，兩者才拉得開。 */}
            <h4 className="font-sans text-base font-bold text-(--an-item-active-fg)">{section.title}</h4>
            {section.body.map((line) => (
              <p key={line} className="text-sm/[1.5] text-(--an-link-fg)">
                {line}
              </p>
            ))}
          </section>
        ))}
        {/* The last section can reach the top of the scroller like the others. */}
        <div aria-hidden="true" className="h-32 shrink-0" />
      </div>
    </div>
  );
}

/* ------------------------------------- 01. Horizontal Sticky ------------------------------------- */

const settingsSections: DemoSection[] = [
  {
    key: "basic",
    label: "基本設定",
    title: "基本設定",
    body: [
      "工作區名稱、預設語系與時區，決定所有排程任務與報表的產出時間基準。",
      "變更時區不會回溯既有紀錄，歷史資料一律以寫入當下的時區保存。",
    ],
  },
  {
    key: "security",
    label: "安全性",
    title: "安全性",
    body: [
      "雙因素驗證、單一登入與 API 金鑰輪替週期都在這一節設定。",
      "關閉雙因素驗證會同時使所有既有的裝置信任失效，成員需重新登入。",
    ],
  },
  {
    key: "notifications",
    label: "通知",
    title: "通知",
    body: [
      "決定哪些事件要寄信、推播或送進 Webhook，可依專案分別覆寫。",
      "同一事件在十分鐘內重複觸發時會自動合併為一則摘要。",
    ],
  },
];

function HorizontalDemo() {
  const sections = useSectionIds(settingsSections);
  const [root, setRoot] = React.useState<HTMLDivElement | null>(null);

  return (
    <div className="flex w-full flex-col items-center gap-8">
      <AnchorNav
        variant="horizontal"
        spyHrefs={sections.map((section) => section.href)}
        spyOffset={0}
        scrollRoot={root}
      >
        {sections.map((section) => (
          <AnchorNavItem key={section.id} href={section.href}>
            {section.label}
          </AnchorNavItem>
        ))}
      </AnchorNav>
      <DemoPage sections={sections} onRoot={setRoot} className="h-44" />
    </div>
  );
}

/* --------------------------------------- 02. Vertical Rail --------------------------------------- */

const docSections: DemoSection[] = [
  {
    key: "intro",
    label: "介紹",
    title: "介紹",
    body: [
      "SyncAI Runtime 是一套在邊緣節點上執行推論任務的執行環境。",
      "單一節點可同時掛載多個模型，並依照佇列權重分配運算資源。",
    ],
  },
  {
    key: "specs",
    label: "參數規格",
    title: "參數規格",
    body: [
      "最小記憶體 8 GB，建議 16 GB；單節點併發上限預設為 32 條請求。",
      "逾時時間以毫秒計，未指定時沿用叢集層級的預設值。",
    ],
  },
  {
    key: "deploy",
    label: "部署指南",
    title: "部署指南",
    body: [
      "以 Helm chart 安裝，或直接套用倉庫中的 manifest 進行單機部署。",
      "升級採滾動更新，舊節點會在佇列清空後才被回收。",
    ],
  },
  {
    key: "faq",
    label: "常見問題",
    title: "常見問題",
    body: [
      "節點離線時，未完成的任務會退回佇列並在下一個可用節點重試。",
      "模型權重不隨版本升級自動替換，需另行指定版本標籤。",
    ],
  },
];

function VerticalDemo() {
  const sections = useSectionIds(docSections);
  const [root, setRoot] = React.useState<HTMLDivElement | null>(null);

  return (
    <div className="flex w-full max-w-128 gap-12">
      <AnchorNav
        variant="vertical"
        spyHrefs={sections.map((section) => section.href)}
        spyOffset={0}
        scrollRoot={root}
        className="shrink-0"
      >
        {sections.map((section) => (
          <AnchorNavItem key={section.id} href={section.href}>
            {section.label}
          </AnchorNavItem>
        ))}
      </AnchorNav>
      <DemoPage sections={sections} onRoot={setRoot} className="h-56 flex-1" />
    </div>
  );
}

/* ------------------------------------- 03. Marketing Landing ------------------------------------- */

const landingSections: DemoSection[] = [
  {
    key: "solutions",
    label: "Solutions",
    title: "Solutions",
    body: [
      "One runtime for inference at the edge, in your own cluster, or on ours.",
      "Bring a model, point a queue at it, and ship — no rewrite in between.",
    ],
  },
  {
    key: "features",
    label: "Features",
    title: "Features",
    body: [
      "Rolling upgrades that drain a node before they retire it.",
      "Per-project routing, so a noisy workload cannot starve a quiet one.",
    ],
  },
  {
    key: "qa",
    label: "Q&A",
    title: "Q&A",
    body: [
      "Is there a free tier? Yes — one node, one model, no card.",
      "Can it run offline? Yes, once the weights are cached on the node.",
    ],
  },
];

function MarketingDemo() {
  const sections = useSectionIds(landingSections);
  const [root, setRoot] = React.useState<HTMLDivElement | null>(null);

  return (
    <div className="flex w-full flex-col items-center gap-8">
      <AnchorNav
        variant="marketing"
        spyHrefs={sections.map((section) => section.href)}
        spyOffset={0}
        scrollRoot={root}
      >
        {sections.map((section) => (
          <AnchorNavItem key={section.id} href={section.href}>
            {section.label}
          </AnchorNavItem>
        ))}
        <Button>Free Trial</Button>
      </AnchorNav>
      <DemoPage sections={sections} onRoot={setRoot} className="h-44" />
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
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Anchor Nav</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Anchor Nav
            是專為內容極長之網頁或表單設計的頁面內導航元件，具備雙向聯動機制：點擊導覽項目時網頁會平滑滾動至對應章節，而使用者自行滾動網頁時，導覽列也會實時偵測當前視窗內的章節標題並自動高亮對應標籤，藉此達到結構化內容與高效率跨章節跳轉的流暢體驗。
          </p>
        </header>
      </Reveal>

      {/* Showcase sections */}
      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Horizontal Sticky"
            code={`{/* The nav and the sections are two halves of one thing: point spyHrefs\n    at the section ids and scrollRoot at whatever they scroll inside. */}\n<AnchorNav variant="horizontal" spyHrefs={hrefs} scrollRoot={panel}>\n  <AnchorNavItem href="#basic">基本設定</AnchorNavItem>\n  <AnchorNavItem href="#security">安全性</AnchorNavItem>\n  <AnchorNavItem href="#notifications">通知</AnchorNavItem>\n</AnchorNav>\n\n<div ref={setPanel} className="overflow-y-auto">\n  <section id="basic">…</section>\n  <section id="security">…</section>\n  <section id="notifications">…</section>\n</div>`}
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
            code={`<AnchorNav variant="vertical" spyHrefs={hrefs} scrollRoot={panel}>\n  <AnchorNavItem href="#intro">介紹</AnchorNavItem>\n  <AnchorNavItem href="#specs">參數規格</AnchorNavItem>\n  <AnchorNavItem href="#deploy">部署指南</AnchorNavItem>\n  <AnchorNavItem href="#faq">常見問題</AnchorNavItem>\n</AnchorNav>`}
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
            code={`{/* Non-item children lay out alongside the links — AnchorNav is a flex row. */}\n<AnchorNav variant="marketing" spyHrefs={hrefs} scrollRoot={panel}>\n  <AnchorNavItem href="#solutions">Solutions</AnchorNavItem>\n  <AnchorNavItem href="#features">Features</AnchorNavItem>\n  <AnchorNavItem href="#qa">Q&A</AnchorNavItem>\n  <Button>Free Trial</Button>\n</AnchorNav>`}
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

      <Reveal>
        <PropsTable of={["AnchorNav", "AnchorNavItem"]} />
      </Reveal>
    </div>
  );
}
