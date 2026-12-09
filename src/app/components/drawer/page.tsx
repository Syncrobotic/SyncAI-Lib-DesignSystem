"use client";

import * as React from "react";
import { Button } from "@/registry/syncai/ui/button";
import { Input, Textarea } from "@/registry/syncai/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/registry/syncai/ui/select";
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/registry/syncai/ui/drawer";
import { BrandScope, useBrand } from "@/components/components/brand-tabs";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* ---------------------------------------------------------------------------
 * Website 451:7766 draws this page as two rows of triggers — four sides and
 * three sizes — and the drawer they open is the library's own (355:216): a
 * header with a dismiss, a ruled body of fields, and a footer whose two
 * buttons share the width.
 *
 * Like the dialog page, a drawer leaves every scope the preview provides on
 * its way to the body, so each one carries its scope with it.
 * ------------------------------------------------------------------------- */

function useScope(dark?: boolean) {
  const brand = useBrand();
  return { className: dark ? "dark" : "light", "data-brand": brand } as const;
}

const SELECT_OPTIONS = [
  { value: "operator", label: "Operator" },
  { value: "viewer", label: "Viewer" },
  { value: "admin", label: "Admin" },
];

/** 355:1730 — the form every drawer in the library carries. The select panel
 *  is portalled into the drawer rather than the body, or it would leave the
 *  scope the drawer is carrying and come back in the light palette. */
function EditUserForm({ id, container }: { id: string; container?: HTMLElement | null }) {
  const [role, setRole] = React.useState("");
  return (
    <>
      <div className="flex flex-col gap-2">
        <FieldLabel htmlFor={`${id}-name`}>名稱</FieldLabel>
        <Input id={`${id}-name`} placeholder="請輸入內容..." />
      </div>
      <div className="flex flex-col gap-2">
        <FieldLabel htmlFor={`${id}-email`}>電子郵件</FieldLabel>
        <Input id={`${id}-email`} type="email" placeholder="請輸入內容..." />
      </div>
      <div className="flex flex-col gap-2">
        <FieldLabel htmlFor={`${id}-bio`}>簡介</FieldLabel>
        <Textarea id={`${id}-bio`} placeholder="請輸入內容..." />
      </div>
      <div className="flex flex-col gap-2">
        <FieldLabel htmlFor={`${id}-role`}>權限</FieldLabel>
        <Select value={role} onValueChange={setRole}>
          <SelectTrigger id={`${id}-role`}>
            <SelectValue placeholder="Select Parameters..." />
          </SelectTrigger>
          <SelectContent container={container}>
            {SELECT_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </>
  );
}

function FieldLabel({ htmlFor, children }: { htmlFor: string; children: React.ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="font-sans text-[14px]/[normal] font-medium text-[color:var(--in-label-fg)]">
      {children}
    </label>
  );
}

/** One trigger and the drawer it opens. */
function DrawerDemo({
  label,
  side,
  size,
  dark,
}: {
  label: string;
  side?: "top" | "right" | "bottom" | "left";
  size?: "sm" | "default" | "lg";
  dark?: boolean;
}) {
  const scope = useScope(dark);
  const [sheet, setSheet] = React.useState<HTMLDivElement | null>(null);
  const id = `${side ?? "right"}-${size ?? "default"}-${dark ? "dark" : "light"}`;
  const horizontal = side === "top" || side === "bottom";
  return (
    <Drawer>
      <DrawerTrigger asChild>
        <Button variant="secondary">{label}</Button>
      </DrawerTrigger>
      <DrawerContent ref={setSheet} side={side} size={size} {...scope} overlayClassName={scope.className}>
        <DrawerHeader>
          <DrawerTitle>{horizontal ? "Drawer" : "編輯使用者"}</DrawerTitle>
        </DrawerHeader>
        {/* 355:2115 puts prose in the drawer that comes across an edge and the
            form in the one that comes down a side — a sheet 305 tall has room
            to read in, not to fill in. */}
        <DrawerBody>
          {horizontal ? (
            <DrawerDescription>
              Drawer
              是一個自螢幕邊緣滑出的懸浮容器，用於承載與當前頁面脈絡強烈相關的次要任務、詳細資訊或擴充表單，核心價值在於不離開當前頁面的前提下，完成複雜子任務，不會像
              Modal 完全阻斷使用者的視線與專注力，又能提供極大的物理空間。
            </DrawerDescription>
          ) : (
            <EditUserForm id={id} container={sheet} />
          )}
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose asChild>
            <Button variant="ghost">取消</Button>
          </DrawerClose>
          <DrawerClose asChild>
            <Button>確認送出</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

/* ---------------------------------- Page ------------------------------------- */

const sidesCode = `{/* 四個邊各自的滑出方向 */}
<Drawer>
  <DrawerTrigger asChild><Button variant="secondary">Right</Button></DrawerTrigger>
  <DrawerContent side="right">
    <DrawerHeader>
      <DrawerTitle>編輯使用者</DrawerTitle>
    </DrawerHeader>
    <DrawerBody>{/* 名稱、電子郵件、簡介、權限 */}</DrawerBody>
    <DrawerFooter>
      <DrawerClose asChild><Button variant="ghost">取消</Button></DrawerClose>
      <DrawerClose asChild><Button>確認送出</Button></DrawerClose>
    </DrawerFooter>
  </DrawerContent>
</Drawer>`;

const sizesCode = `{/* 355:1769 / 355:1784 / 355:1799 — 320 / 480 / 640 */}
<DrawerContent side="right" size="sm">…</DrawerContent>
<DrawerContent side="right" size="default">…</DrawerContent>
<DrawerContent side="right" size="lg">…</DrawerContent>`;

export default function DrawerPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Drawer</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Drawer
            是一個自螢幕邊緣滑出的半阻斷懸浮容器，用於承載與當前頁面脈絡強烈相關的次要任務、詳細資訊或擴充表單，其核心價值在於不離開當前頁面的前提下完成複雜子任務，避免了 Dialog
            完全阻斷視線的壓迫感，同時能提供極大的物理空間。
          </p>
        </header>
      </Reveal>

      {/* Brand switcher + the previews it re-themes */}
      <BrandScope>
        <div className="flex flex-col gap-32">
          <Reveal>
            <ShowcaseSection
              title="01. Sides"
              code={sidesCode}
              codeFooter="四個方向共用同一個面板：直立的兩側是 480 寬、標題列下有分隔線；橫向的兩側是 305 高，標題列沒有分隔線，頁尾按鈕改為置中固定寬。"
            >
              <PreviewPanel className="min-h-[180px] items-center justify-center">
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <DrawerDemo label="Top" side="top" />
                  <DrawerDemo label="Right" side="right" />
                  <DrawerDemo label="Bottom" side="bottom" />
                  <DrawerDemo label="Left" side="left" />
                </div>
              </PreviewPanel>
              <PreviewPanel dark className="min-h-[180px] items-center justify-center">
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <DrawerDemo label="Top" side="top" dark />
                  <DrawerDemo label="Right" side="right" dark />
                  <DrawerDemo label="Bottom" side="bottom" dark />
                  <DrawerDemo label="Left" side="left" dark />
                </div>
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>

          <Reveal>
            <ShowcaseSection
              title="02. Sizes"
              code={sizesCode}
              codeFooter="沿著邊的三個寬度：320、480、640。橫向抽屜則是同一組比例的高度。"
            >
              <PreviewPanel className="min-h-[180px] items-center justify-center">
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <DrawerDemo label="Small" size="sm" />
                  <DrawerDemo label="Medium" size="default" />
                  <DrawerDemo label="Large" size="lg" />
                </div>
              </PreviewPanel>
              <PreviewPanel dark className="min-h-[180px] items-center justify-center">
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <DrawerDemo label="Small" size="sm" dark />
                  <DrawerDemo label="Medium" size="default" dark />
                  <DrawerDemo label="Large" size="lg" dark />
                </div>
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>
        </div>
      </BrandScope>

      <Reveal>
        <PropsTable of={["Drawer", "DrawerContent"]} />
      </Reveal>
    </div>
  );
}
