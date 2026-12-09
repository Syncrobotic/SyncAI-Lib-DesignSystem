"use client";

import * as React from "react";
import { Button } from "@/registry/syncai/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/registry/syncai/ui/dialog";
import { Input } from "@/registry/syncai/ui/input";
import { BrandScope, useBrand } from "@/components/components/brand-tabs";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* ---------------------------------------------------------------------------
 * Website 293:4016 — 01 Alert (293:4312 / 293:4324) and 02 Form (293:4339 /
 * 293:4351).
 *
 * A dialog is a thing that opens, so each panel is a button that opens one
 * rather than a picture of one sitting open — and it opens over the whole
 * window, which is what a modal does. That means portalling to the body and
 * out of every scope the preview provides, so each dialog carries its scope
 * with it: the panel's mode as a class, and the strip's current brand as
 * data-brand.
 * ------------------------------------------------------------------------- */

/** The palette a portalled layer has to take with it. */
function useScope(dark?: boolean) {
  const brand = useBrand();
  return { className: dark ? "dark" : "light", "data-brand": brand } as const;
}

/* --------------------------------- 01. Alert --------------------------------- */

function AlertDemo({ dark }: { dark?: boolean }) {
  const scope = useScope(dark);
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="secondary">Open Dialog</Button>
      </DialogTrigger>
      <DialogContent size="sm" showClose={false} {...scope} overlayClassName={scope.className}>
        <DialogHeader>
          <DialogTitle>Delete Node</DialogTitle>
          <DialogDescription>
            Confirm deletion of &quot;Primary_Core_v2&quot;. This action is irreversible.
          </DialogDescription>
        </DialogHeader>
        {/* 293:4321 paints this one destructive; by request it carries the
            Primary ramp instead, so the alert confirms in the same voice the
            form does. */}
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost">Cancel</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button>Delete</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* --------------------------------- 02. Form ---------------------------------- */

/** I294:4499;16:2454 — 14/bold/uppercase over the field, 8 apart, in the same
 *  colour the Input page's own labels use. */
function FieldLabel({ htmlFor, children }: { htmlFor: string; children: React.ReactNode }) {
  return (
    <label
      htmlFor={htmlFor}
      className="font-sans text-[14px]/[normal] font-medium text-[color:var(--in-label-fg)] uppercase"
    >
      {children}
    </label>
  );
}

function FormDemo({ dark }: { dark?: boolean }) {
  const scope = useScope(dark);
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="secondary">Open Dialog</Button>
      </DialogTrigger>
      <DialogContent size="lg" {...scope} overlayClassName={scope.className}>
        <DialogHeader>
          <DialogTitle>建立新專案</DialogTitle>
          <DialogDescription>
            填寫以下資訊以開始您的新專案。專案建立後，您可以隨時在設定頁面修改這些資訊。
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <FieldLabel htmlFor="project-name">專案名稱</FieldLabel>
            <Input id="project-name" placeholder="請輸入內容..." />
          </div>
          <div className="flex flex-col gap-2">
            <FieldLabel htmlFor="project-description">專案描述</FieldLabel>
            <Input id="project-description" placeholder="請輸入內容..." />
          </div>
        </div>

        {/* 293:4348 runs these at 48; by request they take the medium size the
            alert's pair uses, so both dialogs confirm at the same weight. */}
        <DialogFooter divider>
          <DialogClose asChild>
            <Button variant="ghost">取消</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button>確認建立</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ---------------------------------- Page ------------------------------------- */

const alertCode = `<Dialog>
  <DialogTrigger asChild>
    <Button variant="secondary">Open Dialog</Button>
  </DialogTrigger>
  <DialogContent size="sm" showClose={false}>
    <DialogHeader>
      <DialogTitle>Delete Node</DialogTitle>
      <DialogDescription>
        Confirm deletion of "Primary_Core_v2". This action is irreversible.
      </DialogDescription>
    </DialogHeader>
    {/* 沒有分隔線，footer 與內文之間只有 8 的留白 */}
    <DialogFooter>
      <DialogClose asChild><Button variant="ghost">Cancel</Button></DialogClose>
      <DialogClose asChild><Button>Delete</Button></DialogClose>
    </DialogFooter>
  </DialogContent>
</Dialog>`;

const formCode = `<DialogContent size="lg">
  <DialogHeader>
    <DialogTitle>建立新專案</DialogTitle>
    <DialogDescription>填寫以下資訊以開始您的新專案。…</DialogDescription>
  </DialogHeader>

  <div className="flex flex-col gap-6">
    <div className="flex flex-col gap-2">
      <FieldLabel htmlFor="project-name">專案名稱</FieldLabel>
      <Input id="project-name" placeholder="請輸入內容..." />
    </div>
    {/* 專案描述 … */}
  </div>

  {/* divider：表單的 footer 用分隔線圍起來，並與其相距 25 */}
  <DialogFooter divider>
    <DialogClose asChild><Button variant="ghost">取消</Button></DialogClose>
    <DialogClose asChild><Button>確認建立</Button></DialogClose>
  </DialogFooter>
</DialogContent>`;

export default function DialogPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Modal / Dialog</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Dialog（亦稱 Modal
            ）是一種層級位於全站最上層的懸浮容器，透過中斷使用者當前的操作流程並鎖定背景，強迫使用者專注於特定的單一任務、確認關鍵訊息、或輸入必要資料，完成或取消後應立即安全返回原先的上下文。
          </p>
        </header>
      </Reveal>

      {/* Brand switcher + the previews it re-themes */}
      <BrandScope>
        <div className="flex flex-col gap-32">
          <Reveal>
            <ShowcaseSection
              title="01. Alert"
              code={alertCode}
              codeFooter="確認型對話框：標題、一句後果、兩顆按鈕，沒有關閉叉，因為兩個出口都在下面。"
            >
              <PreviewPanel className="min-h-[180px] items-center justify-center">
                <AlertDemo />
              </PreviewPanel>
              <PreviewPanel dark className="min-h-[180px] items-center justify-center">
                <AlertDemo dark />
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>

          <Reveal>
            <ShowcaseSection
              title="02. Form"
              code={formCode}
              codeFooter="任務型對話框：600 寬，標題列帶關閉叉，footer 以分隔線與內容分開。"
            >
              <PreviewPanel className="min-h-[180px] items-center justify-center">
                <FormDemo />
              </PreviewPanel>
              <PreviewPanel dark className="min-h-[180px] items-center justify-center">
                <FormDemo dark />
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>
        </div>
      </BrandScope>

      <Reveal>
        <PropsTable of={["Dialog", "DialogContent"]} />
      </Reveal>
    </div>
  );
}
