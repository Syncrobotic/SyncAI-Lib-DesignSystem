"use client";

import { CircleAlert } from "lucide-react";
import { Button } from "@/registry/syncai/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/registry/syncai/ui/tooltip";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------------
 * Static surface mocks
 *
 * Radix Tooltip always portals `TooltipContent` to `document.body`, which
 * escapes the docs' forced `.light` / `.dark` `PreviewPanel` scope — a
 * permanently-open tooltip rendered that way would follow the page's global
 * theme instead of the panel it's supposed to be shown in. To faithfully
 * show the Figma spec's permanently-open light + dark surfaces side by side,
 * these mocks reproduce the exact `TooltipContent` visual (same tokens,
 * radius, shadow, arrow) as plain, non-portaled markup that lives inside the
 * panel's DOM subtree. A genuinely interactive Tooltip is demonstrated
 * separately in "06. Live Example" below.
 * ---------------------------------------------------------------------- */

type ArrowDirection = "up" | "down" | "left" | "right";

const arrowPosition: Record<ArrowDirection, string> = {
  up: "left-1/2 top-[-5px] -translate-x-1/2 border-x-6 border-b-8",
  down: "left-1/2 bottom-[-5px] -translate-x-1/2 border-x-6 border-t-8",
  left: "left-[-5px] top-1/2 -translate-y-1/2 border-y-6 border-r-8",
  right: "right-[-5px] top-1/2 -translate-y-1/2 border-y-6 border-l-8",
};

const arrowColorStyle: Record<ArrowDirection, React.CSSProperties> = {
  up: { borderBottomColor: "var(--tooltip-bg)" },
  down: { borderTopColor: "var(--tooltip-bg)" },
  left: { borderRightColor: "var(--tooltip-bg)" },
  right: { borderLeftColor: "var(--tooltip-bg)" },
};

function MockArrow({ direction }: { direction: ArrowDirection }) {
  return (
    <div
      className={cn("absolute size-0 border-transparent", arrowPosition[direction])}
      style={arrowColorStyle[direction]}
      aria-hidden="true"
    />
  );
}

function MockBubble({ arrow, children }: { arrow?: ArrowDirection; children: React.ReactNode }) {
  return (
    <div className="relative flex items-center rounded-lg border border-(--tooltip-border) bg-(--tooltip-bg) px-[25px] py-[13px] font-ui text-xs whitespace-nowrap text-(--tooltip-fg) shadow-e2 backdrop-blur-[12px]">
      {children}
      {arrow ? <MockArrow direction={arrow} /> : null}
    </div>
  );
}

/* --------------------------------- 01. None --------------------------------- */

function NoneMock() {
  return (
    <div className="flex flex-col items-center gap-2">
      <MockBubble>無箭頭的極簡提示</MockBubble>
      <CircleAlert className="size-5 text-muted-foreground" aria-hidden="true" />
    </div>
  );
}

/* ------------------------------- 02. Arrow Top ------------------------------- */

function ArrowTopMock() {
  return (
    <div className="flex flex-col items-center gap-2">
      <Button size="lg">Label</Button>
      <MockBubble arrow="up">Tooltip text</MockBubble>
    </div>
  );
}

/* ------------------------------ 03. Arrow Bottom ------------------------------ */

function ArrowBottomMock() {
  return (
    <div className="flex flex-col items-center gap-2">
      <MockBubble arrow="down">Tooltip text</MockBubble>
      <Button size="lg">Label</Button>
    </div>
  );
}

/* ------------------------------- 04. Arrow Left ------------------------------- */

function ArrowLeftMock() {
  return (
    <div className="flex items-center gap-2">
      <Button size="lg">Label</Button>
      <MockBubble arrow="left">Tooltip text</MockBubble>
    </div>
  );
}

/* ------------------------------ 05. Arrow Right ------------------------------ */

function ArrowRightMock() {
  return (
    <div className="flex items-center gap-2">
      <MockBubble arrow="right">Tooltip text</MockBubble>
      <Button size="lg">Label</Button>
    </div>
  );
}

/* ----------------------------- 06. Live Example ----------------------------- */

function LiveTooltipDemo({ dark }: { dark?: boolean }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button size="lg">Hover me</Button>
      </TooltipTrigger>
      <TooltipContent showArrow side="bottom" className={cn(dark && "dark")}>
        Tooltip text
      </TooltipContent>
    </Tooltip>
  );
}

/* --------------------------------------- Page ---------------------------------------- */

export default function TooltipPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <p className="font-ui text-xs font-bold uppercase tracking-[2.4px] text-(--fc-eyebrow)">
            Components &gt; <span>Tooltip</span>
          </p>
          <h1 className="font-brand text-6xl font-black tracking-[2px] text-(--fc-anchor-grey)">Tooltip</h1>
          <p className="max-w-prose text-lg leading-[1.6] text-(--fc-body)">
            Tooltip是當用戶的滑鼠懸停（Hover）或聚焦（Focus）於某個特定元素時，提供即時性文字補充說明，通常用於解釋 icon
            的隱含功能、被省略的長文本、或是非直覺的數據專有名詞，在不佔用、不破壞既有介面空間的前提下，提供最低成本的輔助導航。
          </p>
        </header>
      </Reveal>

      {/* Showcase sections */}
      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. None"
            code={`<Tooltip>\n  <TooltipTrigger asChild>\n    <button><CircleAlert /></button>\n  </TooltipTrigger>\n  <TooltipContent>無箭頭的極簡提示</TooltipContent>\n</Tooltip>`}
          >
            <PreviewPanel>
              <NoneMock />
            </PreviewPanel>
            <PreviewPanel dark>
              <NoneMock />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Arrow Top"
            code={`<Tooltip>\n  <TooltipTrigger asChild>\n    <Button>Label</Button>\n  </TooltipTrigger>\n  <TooltipContent showArrow side="bottom">Tooltip text</TooltipContent>\n</Tooltip>`}
          >
            <PreviewPanel>
              <ArrowTopMock />
            </PreviewPanel>
            <PreviewPanel dark>
              <ArrowTopMock />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="03. Arrow Bottom"
            code={`<Tooltip>\n  <TooltipTrigger asChild>\n    <Button>Label</Button>\n  </TooltipTrigger>\n  <TooltipContent showArrow side="top">Tooltip text</TooltipContent>\n</Tooltip>`}
          >
            <PreviewPanel>
              <ArrowBottomMock />
            </PreviewPanel>
            <PreviewPanel dark>
              <ArrowBottomMock />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="04. Arrow Left"
            code={`<Tooltip>\n  <TooltipTrigger asChild>\n    <Button>Label</Button>\n  </TooltipTrigger>\n  <TooltipContent showArrow side="right">Tooltip text</TooltipContent>\n</Tooltip>`}
          >
            <PreviewPanel>
              <ArrowLeftMock />
            </PreviewPanel>
            <PreviewPanel dark>
              <ArrowLeftMock />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="05. Arrow Right"
            code={`<Tooltip>\n  <TooltipTrigger asChild>\n    <Button>Label</Button>\n  </TooltipTrigger>\n  <TooltipContent showArrow side="left">Tooltip text</TooltipContent>\n</Tooltip>`}
          >
            <PreviewPanel>
              <ArrowRightMock />
            </PreviewPanel>
            <PreviewPanel dark>
              <ArrowRightMock />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="06. Live Example"
            code={`<Tooltip>\n  <TooltipTrigger asChild>\n    <Button>Hover me</Button>\n  </TooltipTrigger>\n  <TooltipContent showArrow side="bottom">Tooltip text</TooltipContent>\n</Tooltip>`}
          >
            <PreviewPanel>
              <LiveTooltipDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <LiveTooltipDemo dark />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>
    </div>
  );
}
