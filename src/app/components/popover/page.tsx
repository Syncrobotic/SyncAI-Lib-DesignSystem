"use client";

import * as React from "react";
import { Copy, Lightbulb, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/registry/syncai/ui/button";
import { Input } from "@/registry/syncai/ui/input";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverItem,
  PopoverTrigger,
} from "@/registry/syncai/ui/popover";
import { BrandScope, useBrand } from "@/components/components/brand-tabs";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

/* ---------------------------------------------------------------------------
 * Website 166:5690 — 01 Action Menu (166:5777), 02 Micro Form (166:5824) and
 * 03 Guidance Hint (166:5836). Each is a trigger with a 256 panel under it,
 * which is what a popover is: it opens where it was asked for.
 *
 * The panel portals to the body, so it carries the panel's mode and the
 * strip's brand with it the way the dialog and drawer do.
 * ------------------------------------------------------------------------- */

function useScope(dark?: boolean) {
  const brand = useBrand();
  return { className: dark ? "dark" : "light", "data-brand": brand } as const;
}

/* ------------------------------ 01. Action Menu ------------------------------ */

function ActionMenuDemo({ dark }: { dark?: boolean }) {
  const scope = useScope(dark);
  const [ran, setRan] = React.useState<string | null>(null);

  return (
    <div className="flex flex-col items-center gap-3">
      <Popover>
        <PopoverTrigger asChild>
          <Button>更多操作</Button>
        </PopoverTrigger>
        <PopoverContent align="start" {...scope} className={scope.className}>
          <PopoverClose asChild>
            <PopoverItem onClick={() => setRan("編輯")}>
              <Pencil aria-hidden="true" />
              編輯
            </PopoverItem>
          </PopoverClose>
          <PopoverClose asChild>
            <PopoverItem onClick={() => setRan("複製")}>
              <Copy aria-hidden="true" />
              複製
            </PopoverItem>
          </PopoverClose>
          <PopoverClose asChild>
            <PopoverItem destructive onClick={() => setRan("刪除")}>
              <Trash2 aria-hidden="true" />
              刪除
            </PopoverItem>
          </PopoverClose>
        </PopoverContent>
      </Popover>
      <p className="h-4 font-sans text-xs text-(--fc-body)">{ran ? `已執行：${ran}` : null}</p>
    </div>
  );
}

/* ------------------------------ 02. Micro Form ------------------------------- */

function MicroFormDemo({ dark }: { dark?: boolean }) {
  const scope = useScope(dark);
  const [name, setName] = React.useState("");
  const [saved, setSaved] = React.useState<string | null>(null);
  const id = `rename-${dark ? "dark" : "light"}`;

  return (
    <div className="flex flex-col items-center gap-3">
      <Popover>
        <PopoverTrigger asChild>
          <Button>重新命名</Button>
        </PopoverTrigger>
        {/* 166:5824 — a form popover breathes at 16 rather than the menu's 8. */}
        <PopoverContent align="start" {...scope} className={cn("flex flex-col gap-4 p-4", scope.className)}>
          <div className="flex flex-col gap-2">
            <label htmlFor={id} className="font-sans text-[14px]/[normal] font-medium text-[color:var(--in-label-fg)]">
              節點名稱
            </label>
            <Input id={id} value={name} onChange={(event) => setName(event.target.value)} placeholder="請輸入內容..." />
          </div>
          <PopoverClose asChild>
            <Button size="sm" className="w-full" onClick={() => setSaved(name || "Primary_Core_v2")}>
              儲存
            </Button>
          </PopoverClose>
        </PopoverContent>
      </Popover>
      <p className="h-4 font-sans text-xs text-(--fc-body)">{saved ? `已儲存：${saved}` : null}</p>
    </div>
  );
}

/* ----------------------------- 03. Guidance Hint ----------------------------- */

function GuidanceHintDemo({ dark }: { dark?: boolean }) {
  const scope = useScope(dark);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button>新功能</Button>
      </PopoverTrigger>
      {/* 166:5836 — the roomiest of the three: 20 all round. */}
      <PopoverContent align="start" {...scope} className={cn("flex flex-col gap-4 p-5", scope.className)}>
        <p className="flex items-start gap-3 font-sans text-[14px]/[20px] text-(--menu-item-fg)">
          {/* Same colour as the words it sits with, like a menu row's glyph. */}
          <Lightbulb className="size-[18px] shrink-0" aria-hidden="true" />
          這是一個新功能的提示說明。
        </p>
        <PopoverClose asChild>
          <Button size="sm" className="w-full">
            知道了
          </Button>
        </PopoverClose>
      </PopoverContent>
    </Popover>
  );
}

/* ---------------------------------- Page ------------------------------------- */

const actionMenuCode = `<Popover>
  <PopoverTrigger asChild>
    <Button>更多操作</Button>
  </PopoverTrigger>
  <PopoverContent align="start">
    <PopoverClose asChild>
      <PopoverItem><Pencil />編輯</PopoverItem>
    </PopoverClose>
    <PopoverClose asChild>
      <PopoverItem><Copy />複製</PopoverItem>
    </PopoverClose>
    {/* 刪除走自己的紅 (var(--semantic-error)) */}
    <PopoverClose asChild>
      <PopoverItem destructive><Trash2 />刪除</PopoverItem>
    </PopoverClose>
  </PopoverContent>
</Popover>`;

const microFormCode = `{/* 表單型的內距是 16，選單型是 8 */}
<PopoverContent align="start" className="flex flex-col gap-4 p-4">
  <div className="flex flex-col gap-2">
    <label htmlFor="rename">節點名稱</label>
    <Input id="rename" placeholder="請輸入內容..." />
  </div>
  <PopoverClose asChild>
    <Button size="sm" className="w-full">儲存</Button>
  </PopoverClose>
</PopoverContent>`;

const guidanceCode = `{/* 提示型的內距是 20 */}
<PopoverContent align="start" className="flex flex-col gap-4 p-5">
  <p className="flex items-start gap-3 text-[14px]/[20px]">
    <Lightbulb className="size-[18px]" />
    這是一個新功能的提示說明。
  </p>
  <PopoverClose asChild>
    <Button size="sm" className="w-full">知道了</Button>
  </PopoverClose>
</PopoverContent>`;

export default function PopoverPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Popover</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Popover
            是當使用者點擊特定元素時，在該元素周圍原地浮起一個微型面板的非阻斷式容器，作為一個強烈的上下文相關載體，遵循原地觸發、聚焦操作、隨點隨關的原則，能有效在不中斷用戶當前主要工作流的前提下，收納次要的複雜表單或設定項目。
          </p>
        </header>
      </Reveal>

      {/* Brand switcher + the previews it re-themes */}
      <BrandScope>
        <div className="flex flex-col gap-32">
          <Reveal>
            <ShowcaseSection
              title="01. Action Menu"
              code={actionMenuCode}
              codeFooter="點按鈕打開；選一列就執行並關閉，點面板外面也會關。"
            >
              <PreviewPanel className="min-h-[250px] items-start justify-center pt-12">
                <ActionMenuDemo />
              </PreviewPanel>
              <PreviewPanel dark className="min-h-[250px] items-start justify-center pt-12">
                <ActionMenuDemo dark />
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>

          <Reveal>
            <ShowcaseSection
              title="02. Micro Form"
              code={microFormCode}
              codeFooter="放得下一個小表單，但不值得為它開一個 Dialog。"
            >
              <PreviewPanel className="min-h-[290px] items-start justify-center pt-12">
                <MicroFormDemo />
              </PreviewPanel>
              <PreviewPanel dark className="min-h-[290px] items-start justify-center pt-12">
                <MicroFormDemo dark />
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>

          <Reveal>
            <ShowcaseSection
              title="03. Guidance Hint"
              code={guidanceCode}
              codeFooter="一句話的引導與一顆確認鍵。"
            >
              <PreviewPanel className="min-h-[250px] items-start justify-center pt-12">
                <GuidanceHintDemo />
              </PreviewPanel>
              <PreviewPanel dark className="min-h-[250px] items-start justify-center pt-12">
                <GuidanceHintDemo dark />
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>
        </div>
      </BrandScope>

      <Reveal>
        <PropsTable of={["Popover", "PopoverContent", "PopoverItem"]} />
      </Reveal>
    </div>
  );
}
