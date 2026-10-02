"use client";

import * as React from "react";
import { CircleAlert } from "lucide-react";
import { Button } from "@/registry/syncai/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/registry/syncai/ui/tooltip";
import { BrandScope, useBrand } from "@/components/components/brand-tabs";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

/* ---------------------------------------------------------------------------
 * Website 175:5978 — 01 None (175:6062), then the four sides: 02 Arrow Top
 * (175:6082), 03 Arrow Bottom (175:6101), 04 Arrow Left (175:6120) and 05
 * Arrow Right (175:6139).
 *
 * A tooltip belongs to hover and to focus, and it still answers both here. But
 * a page you read with a pointer that is busy scrolling needs one that stays
 * put, so a click on the trigger pins it open and another click lets it go —
 * the same "press it and the component appears" the rest of these pages use.
 *
 * The chip portals to the body, so it carries the panel's mode and the strip's
 * brand with it.
 * ------------------------------------------------------------------------- */

function useScope(dark?: boolean) {
  const brand = useBrand();
  return { className: dark ? "dark" : "light", "data-brand": brand } as const;
}

type Side = "top" | "right" | "bottom" | "left";

/** One trigger and the chip it shows. Hover and focus open it; a click keeps
 *  it open until the next click. */
function TooltipDemo({
  dark,
  side,
  showArrow = true,
  label = "Tooltip text",
  children,
}: {
  dark?: boolean;
  side: Side;
  showArrow?: boolean;
  label?: string;
  children: React.ReactNode;
}) {
  const scope = useScope(dark);
  const [pinned, setPinned] = React.useState(false);
  const [hovered, setHovered] = React.useState(false);
  const trigger = React.useRef<HTMLSpanElement>(null);

  // Pinned is a state the page put the tooltip in, so anything the reader does
  // next takes it back out: a press anywhere else, or Escape.
  React.useEffect(() => {
    if (!pinned) return;
    const away = (event: PointerEvent) => {
      const target = event.target as Element | null;
      if (trigger.current?.contains(target ?? null)) return;
      if (target?.closest?.('[data-slot="tooltip-content"]')) return;
      setPinned(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPinned(false);
    };
    document.addEventListener("pointerdown", away, true);
    document.addEventListener("keydown", escape, true);
    return () => {
      document.removeEventListener("pointerdown", away, true);
      document.removeEventListener("keydown", escape, true);
    };
  }, [pinned]);

  return (
    <Tooltip open={pinned || hovered} onOpenChange={setHovered}>
      <TooltipTrigger asChild>
        <span ref={trigger} onClick={() => setPinned((open) => !open)}>
          {children}
        </span>
      </TooltipTrigger>
      <TooltipContent
        side={side}
        showArrow={showArrow}
        {...scope}
        className={cn("flex h-7 items-center", scope.className)}
      >
        {label}
      </TooltipContent>
    </Tooltip>
  );
}

/** 175:6066 — the icon that carries a hidden function, which is the case a
 *  tooltip exists for. */
function HintIcon() {
  return (
    <button
      type="button"
      aria-label="What is this?"
      className="flex size-5 items-center justify-center rounded-full text-(--fc-body) outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
    >
      <CircleAlert className="size-5" aria-hidden="true" />
    </button>
  );
}

/* ---------------------------------- Page ------------------------------------- */

const noneCode = `{/* 沒有箭頭：貼著元素本身，用最小的存在感補一句話 */}
<Tooltip>
  <TooltipTrigger asChild>
    <button aria-label="What is this?"><CircleAlert /></button>
  </TooltipTrigger>
  <TooltipContent side="top">無箭頭的極簡提示</TooltipContent>
</Tooltip>`;

const arrowCode = `{/* 四個方向共用同一塊貼片，差別只有 side 與那支 12x6 的箭頭 */}
<Tooltip>
  <TooltipTrigger asChild>
    <Button>Label</Button>
  </TooltipTrigger>
  <TooltipContent side="bottom" showArrow>Tooltip text</TooltipContent>
</Tooltip>`;

const SECTIONS: { title: string; side: Side; code: string; footer: string }[] = [
  {
    title: "02. Arrow Top",
    side: "bottom",
    code: arrowCode,
    footer: "箭頭在貼片頂端、指回上方的觸發元素。",
  },
  {
    title: "03. Arrow Bottom",
    side: "top",
    code: arrowCode.replace('side="bottom"', 'side="top"'),
    footer: "貼片落在元素上方，箭頭朝下。",
  },
  {
    title: "04. Arrow Left",
    side: "right",
    code: arrowCode.replace('side="bottom"', 'side="right"'),
    footer: "空間往右，箭頭在左側指回元素。",
  },
  {
    title: "05. Arrow Right",
    side: "left",
    code: arrowCode.replace('side="bottom"', 'side="left"'),
    footer: "空間往左，箭頭在右側指回元素。",
  },
];

export default function TooltipPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Tooltip</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Tooltip 是當使用者的滑鼠懸停或鍵盤聚焦於某個特定元素時，提供即時性文字補充說明的極輕量元件，專門用於解釋 Icon
            的隱含功能、被省略的長文本、或是非直覺的數據專有名詞，旨在不佔用、不破壞既有介面空間的前提下，提供最低成本的輔助導航。
          </p>
        </header>
      </Reveal>

      {/* Brand switcher + the previews it re-themes */}
      <BrandScope>
        <div className="flex flex-col gap-32">
          <Reveal>
            <ShowcaseSection
              title="01. None"
              code={noneCode}
              codeFooter="滑過、用鍵盤聚焦，或直接點一下讓它留著；再點一次、點旁邊，或按 Esc 都會收起來。"
            >
              <PreviewPanel className="min-h-[200px] items-center justify-center">
                <TooltipDemo side="top" showArrow={false} label="無箭頭的極簡提示">
                  <HintIcon />
                </TooltipDemo>
              </PreviewPanel>
              <PreviewPanel dark className="min-h-[200px] items-center justify-center">
                <TooltipDemo dark side="top" showArrow={false} label="無箭頭的極簡提示">
                  <HintIcon />
                </TooltipDemo>
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>

          {SECTIONS.map((section) => (
            <Reveal key={section.title}>
              <ShowcaseSection title={section.title} code={section.code} codeFooter={section.footer}>
                <PreviewPanel className="min-h-[200px] items-center justify-center">
                  <TooltipDemo side={section.side}>
                    <Button>Label</Button>
                  </TooltipDemo>
                </PreviewPanel>
                <PreviewPanel dark className="min-h-[200px] items-center justify-center">
                  <TooltipDemo dark side={section.side}>
                    <Button>Label</Button>
                  </TooltipDemo>
                </PreviewPanel>
              </ShowcaseSection>
            </Reveal>
          ))}
        </div>
      </BrandScope>

      <Reveal>
        <PropsTable of={["TooltipProvider", "TooltipContent"]} />
      </Reveal>
    </div>
  );
}
