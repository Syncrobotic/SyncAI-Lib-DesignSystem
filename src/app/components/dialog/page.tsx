"use client";

import * as React from "react";
import { ChevronUp } from "lucide-react";
import { Button } from "@/registry/syncai/ui/button";
import { Checkbox } from "@/registry/syncai/ui/checkbox";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/registry/syncai/ui/dialog";
import { Input } from "@/registry/syncai/ui/input";
import { cn } from "@/lib/utils";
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

/* --------------------------------- 03. Panel --------------------------------- */

// 1412:661 — 區域台數不必湊成 4 的倍數，最後一列有幾台就排幾台。
const cameraGroups = [
  {
    name: "A棟大門",
    cameras: [
      "北側門車輛進出管制",
      "大門入口訪客與員工人臉辨識監控攝影機",
      "A棟一樓大廳東側全景高解析度廣角監控",
      "A棟二樓辦公區走廊夜間紅外線自動監控機",
      "A棟地下停車場入口車牌自動辨識監控攝影機",
      "A棟後門緊急出口監控",
      "A棟三樓會議室",
      "A棟屋頂設備區周界防護監控",
      "A棟一樓西側員工餐廳與休息區域監控攝影機",
      "A棟電梯前廳攝影機",
      "A棟資訊機房門禁環境溫濕度連動監控攝影機",
    ],
  },
  {
    name: "B棟倉庫",
    cameras: [
      "B棟倉庫大門進出攝影機",
      "B棟倉庫內部",
      "B棟貨物裝卸區攝影機",
      "B棟冷藏區溫控",
      "B棟危險品儲存區攝影機",
      "B棟出貨碼頭",
      "B棟二樓原物料暫存區監控",
      "B棟叉車作業區安全監控",
      "B棟消防通道攝影機",
      "B棟屋頂太陽能板區域防盜與環境監控攝影機",
    ],
  },
  {
    name: "C棟停車場",
    cameras: [
      "C棟地下一樓停車場入口車牌辨識攝影機",
      "C棟地下一樓停車場全景監控",
      "C棟地下二樓停車場電梯口監控",
      "C棟機車停車區進出口與周邊環境監控攝影機",
      "C棟停車場收費閘門車牌辨識進出記錄攝影機",
      "C棟停車場緊急逃生通道監控",
      "C棟訪客臨時停車區監控",
    ],
  },
  {
    name: "D棟研發中心",
    cameras: ["D棟大廳接待區", "D棟實驗室門禁", "D棟無塵室入口監控", "D棟頂樓天線區", "D棟員工通道"],
  },
];
const allCameras = cameraGroups.flatMap((g) => g.cameras);

function CameraGroup({
  name,
  cameras,
  picked,
  onPick,
}: {
  name: string;
  cameras: string[];
  picked: Set<string>;
  onPick: (cams: string[], on: boolean) => void;
}) {
  const [open, setOpen] = React.useState(true);
  const regionId = React.useId();
  const count = cameras.filter((c) => picked.has(c)).length;
  const groupState = count === cameras.length ? true : count === 0 ? false : "indeterminate";
  return (
    <section className="flex flex-col">
      <div className="flex items-center gap-3 rounded-sm border border-(--dlg-divider) bg-(--dlg-group-bg) p-3">
        <Checkbox
          aria-label={`全選 ${name}`}
          checked={groupState}
          onCheckedChange={(v) => onPick(cameras, v === true)}
        />
        <button
          type="button"
          aria-expanded={open}
          aria-controls={regionId}
          onClick={() => setOpen((o) => !o)}
          className="flex flex-1 cursor-pointer items-center gap-1 rounded-xs text-left text-(--dlg-group-fg) outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <span className="text-[14px] font-semibold">{name}</span>
          <span className="text-[12px] text-(--dlg-body)">({cameras.length}台)</span>
          <ChevronUp
            aria-hidden="true"
            className={cn(
              "ml-auto size-3.5 transition-[rotate] duration-300 ease-standard motion-reduce:transition-none",
              !open && "rotate-180",
            )}
          />
        </button>
      </div>
      {/* 0fr↔1fr 讓高度跟著內容走；開 300 減速、收 200 加速，與 Accordion 同一組節奏。 */}
      <div
        className={cn(
          "grid transition-[grid-template-rows] motion-reduce:transition-none",
          open ? "grid-rows-[1fr] duration-300 ease-decelerate" : "grid-rows-[0fr] duration-200 ease-accelerate",
        )}
      >
        <div id={regionId} inert={!open} className="min-h-0 overflow-hidden">
          <div className="grid grid-cols-2 items-start gap-x-4 gap-y-2 pt-3 pl-6 sm:grid-cols-4">
            {cameras.map((cam) => (
              <label key={cam} className="flex items-center gap-2 py-2 text-[14px] text-(--text-primary)">
                <Checkbox checked={picked.has(cam)} onCheckedChange={(v) => onPick([cam], v === true)} />
                {cam}
              </label>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function PanelDemo({ dark }: { dark?: boolean }) {
  const scope = useScope(dark);
  const [picked, setPicked] = React.useState<Set<string>>(
    () => new Set([...cameraGroups[0].cameras.slice(0, 2), ...cameraGroups[1].cameras]),
  );
  const pick = (cams: string[], on: boolean) =>
    setPicked((prev) => {
      const next = new Set(prev);
      for (const cam of cams) {
        if (on) next.add(cam);
        else next.delete(cam);
      }
      return next;
    });
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="secondary">Open Dialog</Button>
      </DialogTrigger>
      <DialogContent size="panel" {...scope} overlayClassName={scope.className}>
        <DialogHeader>
          <DialogTitle>選擇套用攝影機</DialogTitle>
          <DialogDescription>此類型可選擇多台攝影機</DialogDescription>
        </DialogHeader>
        {/* 1412:654 — 工具列在 body 外面，捲動時留在原地。 */}
        <div className="flex items-center justify-between px-5 py-3 text-[13px] text-(--text-secondary)">
          <div className="flex items-center gap-4">
            <button
              type="button"
              className="cursor-pointer text-(--dlg-action-fg) outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
              onClick={() => setPicked(new Set(allCameras))}
            >
              全選
            </button>
            <span aria-hidden="true">|</span>
            <button
              type="button"
              className="cursor-pointer outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
              onClick={() => setPicked(new Set())}
            >
              取消全選
            </button>
          </div>
          <span aria-live="polite">
            已選擇 {picked.size} / {allCameras.length} 台
          </span>
        </div>
        <DialogBody className="gap-4">
          {cameraGroups.map((group) => (
            <CameraGroup key={group.name} {...group} picked={picked} onPick={pick} />
          ))}
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="secondary">取消</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button>確認選擇</Button>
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

const panelCode = `<DialogContent size="panel">
  <DialogHeader>
    <DialogTitle>選擇套用攝影機</DialogTitle>
    <DialogDescription>此類型可選擇多台攝影機</DialogDescription>
  </DialogHeader>

  {/* 工具列放在 body 外，捲動時不動 */}
  <div className="flex justify-between px-5 py-3">全選 | 取消全選 … 已選擇 N / M 台</div>

  {/* 只有 body 會捲動；每個區域：可勾選、標出台數、可收合的分組列，下面 4 欄攝影機 */}
  <DialogBody className="gap-4">…</DialogBody>

  <DialogFooter>
    <DialogClose asChild><Button variant="secondary">取消</Button></DialogClose>
    <DialogClose asChild><Button>確認選擇</Button></DialogClose>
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

          <Reveal>
            <ShowcaseSection
              title="03. Panel"
              code={panelCode}
              codeFooter="選取型對話框：800 × 720。header、工具列、可捲動的 body、footer；分組列可整區勾選（部分選取顯示半選）並收合。"
            >
              <PreviewPanel className="min-h-[180px] items-center justify-center">
                <PanelDemo />
              </PreviewPanel>
              <PreviewPanel dark className="min-h-[180px] items-center justify-center">
                <PanelDemo dark />
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>
        </div>
      </BrandScope>

      <Reveal>
        <PropsTable of={["Dialog", "DialogContent", "DialogBody"]} />
      </Reveal>
    </div>
  );
}
