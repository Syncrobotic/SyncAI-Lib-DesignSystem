"use client";

import { Copy, Lightbulb, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/registry/syncai/ui/button";
import { Input } from "@/registry/syncai/ui/input";
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@/registry/syncai/ui/popover";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------------
 * Static surface mocks
 *
 * Radix Popover always portals `PopoverContent` to `document.body`, which
 * escapes the docs' forced `.light` / `.dark` `PreviewPanel` scope — an
 * "opened" popover rendered that way would follow the page's global theme
 * instead of the panel it's supposed to be shown in. To faithfully show the
 * Figma spec's permanently-open light + dark surfaces side by side, these
 * mocks reproduce the exact `PopoverContent` visual (same tokens, radius,
 * shadow) as plain, non-portaled markup that lives inside the panel's DOM
 * subtree. A genuinely interactive Popover is demonstrated separately in
 * "04. Live Example" below.
 * ---------------------------------------------------------------------- */

function MockSurface({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("w-64 rounded-xl border border-input bg-popover text-popover-foreground shadow-e2", className)}>
      {children}
    </div>
  );
}

function MockStack({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-col items-start gap-2">{children}</div>;
}

/* --------------------------------- 01. Action Menu --------------------------------- */

function MockMenuItem({
  icon: Icon,
  destructive,
  children,
}: {
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>;
  destructive?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-md px-3 py-2 font-sans text-sm",
        destructive ? "text-destructive" : "text-foreground",
      )}
    >
      <Icon className="size-3.5 shrink-0" aria-hidden="true" />
      {children}
    </div>
  );
}

function ActionMenuMock() {
  return (
    <MockStack>
      <Button size="lg">Label</Button>
      <MockSurface className="flex flex-col gap-1 p-1">
        <MockMenuItem icon={Pencil}>編輯</MockMenuItem>
        <MockMenuItem icon={Copy}>複製</MockMenuItem>
        <MockMenuItem icon={Trash2} destructive>
          刪除
        </MockMenuItem>
      </MockSurface>
    </MockStack>
  );
}

/* --------------------------------- 02. Micro Form --------------------------------- */

function MicroFormMock() {
  return (
    <MockStack>
      <Button size="lg">Label</Button>
      <MockSurface className="flex flex-col gap-4 p-4">
        <div className="flex flex-col gap-2">
          <p className="font-sans text-xs font-bold uppercase tracking-[0.4px] text-foreground">重新命名</p>
          <Input placeholder="請輸入名稱..." />
        </div>
        <Button size="sm" className="w-full">
          確定
        </Button>
      </MockSurface>
    </MockStack>
  );
}

/* --------------------------------- 03. Guidance Hint --------------------------------- */

function GuidanceHintMock() {
  return (
    <MockStack>
      <Button size="lg">Label</Button>
      <MockSurface className="flex flex-col gap-4 p-5">
        <div className="flex items-start gap-3">
          <Lightbulb className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <p className="font-sans text-xs leading-[1.625] text-foreground">這是一個新功能的提示說明。</p>
        </div>
        <Button variant="secondary" size="sm" className="w-full">
          知道了
        </Button>
      </MockSurface>
    </MockStack>
  );
}

/* ----------------------------- 04. Live Example ----------------------------- */

function LiveMenuItem({
  icon: Icon,
  destructive,
  children,
}: {
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>;
  destructive?: boolean;
  children: React.ReactNode;
}) {
  return (
    <PopoverClose asChild>
      <button
        type="button"
        className={cn(
          "flex w-full cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-left font-sans text-sm outline-none select-none hover:bg-accent hover:text-accent-foreground",
          destructive ? "text-destructive hover:bg-destructive/10 hover:text-destructive" : "text-foreground",
        )}
      >
        <Icon className="size-3.5 shrink-0" aria-hidden="true" />
        {children}
      </button>
    </PopoverClose>
  );
}

function LiveActionMenuDemo({ dark }: { dark?: boolean }) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button size="lg">Label</Button>
      </PopoverTrigger>
      <PopoverContent showArrow align="start" className={cn("flex w-64 flex-col gap-1 p-1", dark && "dark")}>
        <LiveMenuItem icon={Pencil}>編輯</LiveMenuItem>
        <LiveMenuItem icon={Copy}>複製</LiveMenuItem>
        <LiveMenuItem icon={Trash2} destructive>
          刪除
        </LiveMenuItem>
      </PopoverContent>
    </Popover>
  );
}

/* --------------------------------------- Page ---------------------------------------- */

export default function PopoverPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <p className="font-sans text-xs font-bold uppercase tracking-[2.4px] text-(--fc-eyebrow)">
            Components &gt; <span>Popover</span>
          </p>
          <h1 className="font-brand text-6xl font-black tracking-[2px] text-(--fc-anchor-grey)">Popover</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Popover是當用戶點擊特定元素時，在該元素周圍原地浮起一個微型面板，以提供延伸資訊或專屬的操作組合，且不中斷用戶當前的主要工作流，作為一個上下文相關的容器，Popover
            遵循原地觸發、聚焦操作、隨點隨關的原則，能有效收納次要的複雜表單或設定項目。
          </p>
        </header>
      </Reveal>

      {/* Showcase sections */}
      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Action Menu"
            code={`<Popover>\n  <PopoverTrigger asChild>\n    <Button>Label</Button>\n  </PopoverTrigger>\n  <PopoverContent align="start" className="w-64 flex flex-col gap-1 p-1">\n    <PopoverClose asChild>\n      <button><Pencil /> 編輯</button>\n    </PopoverClose>\n    <PopoverClose asChild>\n      <button><Copy /> 複製</button>\n    </PopoverClose>\n    <PopoverClose asChild>\n      <button className="text-destructive"><Trash2 /> 刪除</button>\n    </PopoverClose>\n  </PopoverContent>\n</Popover>`}
          >
            <PreviewPanel className="items-start justify-center">
              <ActionMenuMock />
            </PreviewPanel>
            <PreviewPanel dark className="items-start justify-center">
              <ActionMenuMock />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Micro Form"
            code={`<Popover>\n  <PopoverTrigger asChild>\n    <Button>Label</Button>\n  </PopoverTrigger>\n  <PopoverContent className="w-64 flex flex-col gap-4 p-4">\n    <Field label="重新命名">\n      <Input placeholder="請輸入名稱..." />\n    </Field>\n    <Button size="sm" className="w-full">確定</Button>\n  </PopoverContent>\n</Popover>`}
          >
            <PreviewPanel className="items-start justify-center">
              <MicroFormMock />
            </PreviewPanel>
            <PreviewPanel dark className="items-start justify-center">
              <MicroFormMock />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="03. Guidance Hint"
            code={`<Popover>\n  <PopoverTrigger asChild>\n    <Button>Label</Button>\n  </PopoverTrigger>\n  <PopoverContent className="w-64 flex flex-col gap-4 p-5">\n    <div className="flex items-start gap-3">\n      <Lightbulb />\n      <p>這是一個新功能的提示說明。</p>\n    </div>\n    <Button variant="secondary" size="sm" className="w-full">知道了</Button>\n  </PopoverContent>\n</Popover>`}
          >
            <PreviewPanel className="items-start justify-center">
              <GuidanceHintMock />
            </PreviewPanel>
            <PreviewPanel dark className="items-start justify-center">
              <GuidanceHintMock />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="04. Live Example"
            code={`<Popover>\n  <PopoverTrigger asChild>\n    <Button>Label</Button>\n  </PopoverTrigger>\n  <PopoverContent showArrow align="start" className="w-64 flex flex-col gap-1 p-1">\n    <PopoverClose asChild>\n      <button><Pencil /> 編輯</button>\n    </PopoverClose>\n    <PopoverClose asChild>\n      <button><Copy /> 複製</button>\n    </PopoverClose>\n    <PopoverClose asChild>\n      <button className="text-destructive"><Trash2 /> 刪除</button>\n    </PopoverClose>\n  </PopoverContent>\n</Popover>`}
          >
            <PreviewPanel className="items-start justify-center">
              <LiveActionMenuDemo />
            </PreviewPanel>
            <PreviewPanel dark className="items-start justify-center">
              <LiveActionMenuDemo dark />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>
    </div>
  );
}
