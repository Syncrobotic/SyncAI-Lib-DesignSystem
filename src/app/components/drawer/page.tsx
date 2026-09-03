"use client";

import { Button } from "@/registry/syncai/ui/button";
import { Input } from "@/registry/syncai/ui/input";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/registry/syncai/ui/drawer";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------------
 * Static surface mocks
 *
 * Radix Dialog (the primitive Drawer is built on) always portals
 * `DrawerContent` to `document.body`, which escapes the docs' forced
 * `.light` / `.dark` `PreviewPanel` scope. The Figma spec itself doesn't
 * render an opened drawer surface in "01. Sides" / "02. Sizes" — it shows a
 * row of labeled pill triggers per variant, side by side in light + dark
 * panels. These mocks reproduce that exact pill visual as plain,
 * non-portaled markup that lives inside the panel's DOM subtree. A
 * genuinely interactive, sliding Drawer is demonstrated separately in
 * "03. Live Example" below.
 * ---------------------------------------------------------------------- */

function VariantChip({ dark, children }: { dark?: boolean; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex h-10 items-center justify-center rounded-lg border px-5 font-sans text-sm font-bold tracking-[1.1px] uppercase backdrop-blur-sm",
        dark
          ? "border-white/20 bg-white/5 text-white/90 shadow-[0_0_15px_0_rgba(255,255,255,0.05)]"
          : "border-primary/20 bg-primary/5 text-primary",
      )}
    >
      {children}
    </span>
  );
}

/* ----------------------------------- 01. Sides ----------------------------------- */

function SidesDemo({ dark }: { dark?: boolean }) {
  return (
    <div className="flex flex-wrap items-start gap-2">
      <VariantChip dark={dark}>Top</VariantChip>
      <VariantChip dark={dark}>Right</VariantChip>
      <VariantChip dark={dark}>Bottom</VariantChip>
      <VariantChip dark={dark}>Left</VariantChip>
    </div>
  );
}

/* ----------------------------------- 02. Sizes ----------------------------------- */

function SizesDemo({ dark }: { dark?: boolean }) {
  return (
    <div className="flex flex-wrap items-start gap-2">
      <VariantChip dark={dark}>Large</VariantChip>
      {/* Matches the Figma spec's dark-panel label verbatim (light panel reads "Medium"). */}
      <VariantChip dark={dark}>{dark ? "Mediumt" : "Medium"}</VariantChip>
      <VariantChip dark={dark}>Small</VariantChip>
    </div>
  );
}

/* ----------------------------------- 03. Live Example ----------------------------------- */

function LiveEditNodeDrawer({ dark }: { dark?: boolean }) {
  return (
    <Drawer>
      <DrawerTrigger asChild>
        <Button>編輯節點屬性</Button>
      </DrawerTrigger>
      <DrawerContent side="right" size="default" className={cn(dark && "dark")}>
        <DrawerHeader>
          <DrawerTitle>編輯節點屬性</DrawerTitle>
        </DrawerHeader>
        <DrawerDescription>
          在不離開目前頁面的前提下，調整此節點的詳細設定，變更會在儲存後立即套用。
        </DrawerDescription>
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <p className="font-sans text-xs font-bold uppercase tracking-[0.4px] text-foreground">節點名稱</p>
            <Input defaultValue="Primary_Core_v2" />
          </div>
          <div className="flex flex-col gap-2">
            <p className="font-sans text-xs font-bold uppercase tracking-[0.4px] text-foreground">節點描述</p>
            <Input placeholder="請輸入內容..." />
          </div>
        </div>
        <DrawerFooter>
          <DrawerClose asChild>
            <Button variant="ghost">取消</Button>
          </DrawerClose>
          <DrawerClose asChild>
            <Button>儲存變更</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

/* --------------------------------------- Page ---------------------------------------- */

export default function DrawerPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <p className="font-sans text-xs font-bold uppercase tracking-[2.4px] text-(--fc-eyebrow)">
            Components &gt; <span>Drawer</span>
          </p>
          <h1 className="font-brand text-6xl font-black tracking-[2px] text-(--fc-anchor-grey)">Drawer</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Drawer 是一個自螢幕邊緣滑出的懸浮容器，用於承載與當前頁面脈絡強烈相關的次要任務、詳細資訊或擴充表單，核心價值在於不離開當前頁面的前提下，完成複雜子任務，不會像
            Modal完全阻斷使用者的視線與專注力，又能提供極大的物理空間。
          </p>
        </header>
      </Reveal>

      {/* Showcase sections */}
      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Sides"
            code={`<Drawer>\n  <DrawerTrigger asChild>\n    <Button>Top</Button>\n  </DrawerTrigger>\n  <DrawerContent side="top">...</DrawerContent>\n</Drawer>\n\n<Drawer>\n  <DrawerTrigger asChild>\n    <Button>Right</Button>\n  </DrawerTrigger>\n  <DrawerContent side="right">...</DrawerContent>\n</Drawer>\n\n<Drawer>\n  <DrawerTrigger asChild>\n    <Button>Bottom</Button>\n  </DrawerTrigger>\n  <DrawerContent side="bottom">...</DrawerContent>\n</Drawer>\n\n<Drawer>\n  <DrawerTrigger asChild>\n    <Button>Left</Button>\n  </DrawerTrigger>\n  <DrawerContent side="left">...</DrawerContent>\n</Drawer>`}
          >
            <PreviewPanel className="items-center justify-center">
              <SidesDemo />
            </PreviewPanel>
            <PreviewPanel dark className="items-center justify-center">
              <SidesDemo dark />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Sizes"
            code={`<Drawer>\n  <DrawerTrigger asChild>\n    <Button>Large</Button>\n  </DrawerTrigger>\n  <DrawerContent size="lg">...</DrawerContent>\n</Drawer>\n\n<Drawer>\n  <DrawerTrigger asChild>\n    <Button>Medium</Button>\n  </DrawerTrigger>\n  <DrawerContent size="default">...</DrawerContent>\n</Drawer>\n\n<Drawer>\n  <DrawerTrigger asChild>\n    <Button>Small</Button>\n  </DrawerTrigger>\n  <DrawerContent size="sm">...</DrawerContent>\n</Drawer>`}
          >
            <PreviewPanel className="items-center justify-center">
              <SizesDemo />
            </PreviewPanel>
            <PreviewPanel dark className="items-center justify-center">
              <SizesDemo dark />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="03. Live Example"
            code={`<Drawer>\n  <DrawerTrigger asChild>\n    <Button>編輯節點屬性</Button>\n  </DrawerTrigger>\n  <DrawerContent side="right" size="default">\n    <DrawerHeader>\n      <DrawerTitle>編輯節點屬性</DrawerTitle>\n    </DrawerHeader>\n    <DrawerDescription>\n      在不離開目前頁面的前提下，調整此節點的詳細設定，變更會在儲存後立即套用。\n    </DrawerDescription>\n    <Field label="節點名稱">\n      <Input defaultValue="Primary_Core_v2" />\n    </Field>\n    <Field label="節點描述">\n      <Input placeholder="請輸入內容..." />\n    </Field>\n    <DrawerFooter>\n      <DrawerClose asChild>\n        <Button variant="ghost">取消</Button>\n      </DrawerClose>\n      <Button>儲存變更</Button>\n    </DrawerFooter>\n  </DrawerContent>\n</Drawer>`}
          >
            <PreviewPanel className="items-center justify-center">
              <LiveEditNodeDrawer />
            </PreviewPanel>
            <PreviewPanel dark className="items-center justify-center">
              <LiveEditNodeDrawer dark />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>
    </div>
  );
}
