"use client";

import { X } from "lucide-react";
import { Button } from "@/registry/syncai/ui/button";
import { Input } from "@/registry/syncai/ui/input";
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
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------------
 * Static surface mocks
 *
 * Radix Dialog always portals `DialogContent` to `document.body`, which
 * escapes the docs' forced `.light` / `.dark` `PreviewPanel` scope — an
 * "opened" dialog rendered that way would follow the page's global theme
 * instead of the panel it's supposed to be shown in. To faithfully show
 * the Figma spec's permanently-open light + dark surfaces side by side,
 * these mocks reproduce the exact `DialogContent` visual (same tokens,
 * radius, shadow) as plain, non-portaled markup that lives inside the
 * panel's DOM subtree. A genuinely interactive Dialog is demonstrated
 * separately in "03. Live Example" below.
 * ---------------------------------------------------------------------- */

function MockSurface({
  size = "sm",
  className,
  children,
}: {
  size?: "sm" | "lg";
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "relative grid w-full gap-6 rounded-2xl border border-input bg-popover p-6 text-popover-foreground shadow-e2",
        size === "sm" ? "max-w-[400px]" : "max-w-[600px]",
        className,
      )}
    >
      {children}
    </div>
  );
}

function MockCloseIcon() {
  return (
    <span
      aria-hidden="true"
      className="absolute top-5 right-5 opacity-70 [&_svg]:size-3.5"
    >
      <X />
    </span>
  );
}

function MockTitle({ children }: { children: React.ReactNode }) {
  return <p className="font-sans text-base font-normal text-foreground">{children}</p>;
}

function MockDescription({ children }: { children: React.ReactNode }) {
  return <div className="font-sans text-base leading-relaxed text-muted-foreground">{children}</div>;
}

function MockFieldLabel({ children }: { children: React.ReactNode }) {
  return <p className="font-sans text-xs font-bold uppercase tracking-[0.4px] text-foreground">{children}</p>;
}

/* --------------------------------- 01. Alert --------------------------------- */

function DeleteNodeMock() {
  return (
    <MockSurface size="sm">
      <div className="flex flex-col gap-2 text-left">
        <MockTitle>Delete Node</MockTitle>
      </div>
      <MockDescription>
        <p className="mb-0">{`Confirm deletion of "Primary_Core_v2".`}</p>
        <p>This action is irreversible.</p>
      </MockDescription>
      <div className="flex items-center justify-end gap-4 border-t border-border pt-6">
        <Button variant="ghost">Cancel</Button>
        <Button variant="destructive">Delete</Button>
      </div>
    </MockSurface>
  );
}

/* --------------------------------- 02. Form --------------------------------- */

function CreateProjectMock() {
  return (
    <MockSurface size="lg">
      <MockCloseIcon />
      <div className="flex flex-col gap-2 pr-6 text-left">
        <MockTitle>建立新專案</MockTitle>
      </div>
      <MockDescription>填寫以下資訊以開始您的新專案。專案建立後，您可以隨時在設定頁面修改這些資訊。</MockDescription>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <MockFieldLabel>專案名稱</MockFieldLabel>
          <Input placeholder="請輸入內容..." />
        </div>
        <div className="flex flex-col gap-2">
          <MockFieldLabel>專案描述</MockFieldLabel>
          <Input placeholder="請輸入內容..." />
        </div>
      </div>
      <div className="flex items-center justify-end gap-4 border-t border-border pt-6">
        <Button variant="ghost">取消</Button>
        <Button>確認建立</Button>
      </div>
    </MockSurface>
  );
}

/* ----------------------------- 03. Live Example ----------------------------- */

function LiveDeleteNodeDemo({ dark }: { dark?: boolean }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="destructive">Delete Node</Button>
      </DialogTrigger>
      <DialogContent size="sm" showClose={false} className={cn(dark && "dark")}>
        <DialogHeader>
          <DialogTitle>Delete Node</DialogTitle>
        </DialogHeader>
        <DialogDescription>
          {`Confirm deletion of "Primary_Core_v2".`}
          <br />
          This action is irreversible.
        </DialogDescription>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost">Cancel</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button variant="destructive">Delete</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* --------------------------------------- Page ---------------------------------------- */

export default function DialogPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <p className="font-sans text-xs font-bold uppercase tracking-[2.4px] text-(--fc-eyebrow)">
            Components &gt; <span>Dialog</span>
          </p>
          <h1 className="font-brand text-6xl font-black tracking-[2px] text-(--fc-anchor-grey)">Modal / Dialog</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Dialog（亦稱 Modal
            或彈窗）是一種層級位於頁面最上層的容器，透過中斷使用者當前的操作流程，強迫使用者專注於特定的任務、確認關鍵訊息、或輸入必要資料，為了維持頁面操作的流暢度與資訊階層，Dialog
            應僅用於短暫且獨立的互動，使用者在完成或取消該任務後，應立即返回原先的上下文。
          </p>
        </header>
      </Reveal>

      {/* Showcase sections */}
      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Alert"
            code={`<Dialog>\n  <DialogTrigger asChild>\n    <Button variant="destructive">Delete</Button>\n  </DialogTrigger>\n  <DialogContent size="sm" showClose={false}>\n    <DialogHeader>\n      <DialogTitle>Delete Node</DialogTitle>\n    </DialogHeader>\n    <DialogDescription>\n      Confirm deletion of "Primary_Core_v2".\n      This action is irreversible.\n    </DialogDescription>\n    <DialogFooter>\n      <DialogClose asChild>\n        <Button variant="ghost">Cancel</Button>\n      </DialogClose>\n      <Button variant="destructive">Delete</Button>\n    </DialogFooter>\n  </DialogContent>\n</Dialog>`}
          >
            <PreviewPanel className="items-center justify-center">
              <DeleteNodeMock />
            </PreviewPanel>
            <PreviewPanel dark className="items-center justify-center">
              <DeleteNodeMock />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Form"
            code={`<Dialog>\n  <DialogTrigger asChild>\n    <Button>建立新專案</Button>\n  </DialogTrigger>\n  <DialogContent size="lg">\n    <DialogHeader>\n      <DialogTitle>建立新專案</DialogTitle>\n    </DialogHeader>\n    <DialogDescription>填寫以下資訊以開始您的新專案。專案建立後，您可以隨時在設定頁面修改這些資訊。</DialogDescription>\n    <Field label="專案名稱">\n      <Input placeholder="請輸入內容..." />\n    </Field>\n    <Field label="專案描述">\n      <Input placeholder="請輸入內容..." />\n    </Field>\n    <DialogFooter>\n      <DialogClose asChild>\n        <Button variant="ghost">取消</Button>\n      </DialogClose>\n      <Button>確認建立</Button>\n    </DialogFooter>\n  </DialogContent>\n</Dialog>`}
          >
            <PreviewPanel className="min-h-[440px] items-center justify-center">
              <CreateProjectMock />
            </PreviewPanel>
            <PreviewPanel dark className="min-h-[440px] items-center justify-center">
              <CreateProjectMock />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="03. Live Example"
            code={`<Dialog>\n  <DialogTrigger asChild>\n    <Button variant="destructive">Delete Node</Button>\n  </DialogTrigger>\n  <DialogContent size="sm" showClose={false}>\n    <DialogHeader>\n      <DialogTitle>Delete Node</DialogTitle>\n    </DialogHeader>\n    <DialogDescription>\n      Confirm deletion of "Primary_Core_v2".\n      This action is irreversible.\n    </DialogDescription>\n    <DialogFooter>\n      <DialogClose asChild>\n        <Button variant="ghost">Cancel</Button>\n      </DialogClose>\n      <DialogClose asChild>\n        <Button variant="destructive">Delete</Button>\n      </DialogClose>\n    </DialogFooter>\n  </DialogContent>\n</Dialog>`}
          >
            <PreviewPanel className="items-center justify-center">
              <LiveDeleteNodeDemo />
            </PreviewPanel>
            <PreviewPanel dark className="items-center justify-center">
              <LiveDeleteNodeDemo dark />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>
    </div>
  );
}
