"use client";

import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/registry/syncai/ui/alert-dialog";
import { Button } from "@/registry/syncai/ui/button";
import { Input } from "@/registry/syncai/ui/input";
import { BrandScope, useBrand } from "@/components/components/brand-tabs";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* 2718:2 — Alert Dialog（2718:627）：Confirm 與 Type to confirm。對話框蓋整個視窗，所以把面板的主題和品牌帶到 body 上，跟 Dialog 頁一樣。 */

function useScope(dark?: boolean) {
  const brand = useBrand();
  return { className: dark ? "dark" : "light", "data-brand": brand } as const;
}

function ConfirmDemo({ dark }: { dark?: boolean }) {
  const scope = useScope(dark);
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="destructive">Delete route</Button>
      </AlertDialogTrigger>
      <AlertDialogContent {...scope} overlayClassName={scope.className}>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete route North loop?</AlertDialogTitle>
          <AlertDialogDescription>
            4 robots assigned to this route will stop at their next waypoint. This can’t be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep Route</AlertDialogCancel>
          <AlertDialogAction>Delete Route</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

const PHRASE = "North loop";

function TypeToConfirmDemo({ dark }: { dark?: boolean }) {
  const scope = useScope(dark);
  const [typed, setTyped] = useState("");
  const id = `confirm-${dark ? "dark" : "light"}`;
  return (
    <AlertDialog onOpenChange={() => setTyped("")}>
      <AlertDialogTrigger asChild>
        <Button variant="destructive">Stop all robots</Button>
      </AlertDialogTrigger>
      <AlertDialogContent {...scope} overlayClassName={scope.className}>
        <AlertDialogHeader>
          <AlertDialogTitle>Stop 14 robots in North loop?</AlertDialogTitle>
          <AlertDialogDescription>
            Every robot halts in place and drops its current mission. Restarting needs an operator on site.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="flex flex-col gap-2">
          <label htmlFor={id} className="text-[12px]/[18px] text-(--text-secondary)">
            Type <strong className="font-medium text-(--text-primary)">{PHRASE}</strong> to confirm
          </label>
          <Input id={id} value={typed} onChange={(event) => setTyped(event.target.value)} autoComplete="off" />
        </div>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep Running</AlertDialogCancel>
          <AlertDialogAction disabled={typed !== PHRASE}>Stop 14 Robots</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export default function AlertDialogPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">
            Alert Dialog
          </h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Alert Dialog
            只在刪除路線或停下整支車隊這類無法復原的動作前跳出，要使用者明確選擇保留或執行，能復原的動作應該直接做完並在
            Toast 裡提供 Undo。
          </p>
        </header>
      </Reveal>

      <BrandScope>
        <div className="flex flex-col gap-32">
          <Reveal>
            <ShowcaseSection
              title="01. Confirm"
              code={`<AlertDialog>
  <AlertDialogTrigger asChild>
    <Button variant="destructive">Delete route</Button>
  </AlertDialogTrigger>
  <AlertDialogContent>
    <AlertDialogHeader>
      <AlertDialogTitle>Delete route North loop?</AlertDialogTitle>
      <AlertDialogDescription>…This can’t be undone.</AlertDialogDescription>
    </AlertDialogHeader>
    <AlertDialogFooter>
      <AlertDialogCancel>Keep Route</AlertDialogCancel>
      <AlertDialogAction>Delete Route</AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>`}
              codeFooter="沒有右上角的關閉鈕，也不能點遮罩關掉，只能按 Esc 或取消。打開時焦點先落在取消；兩顆按鈕都寫出結果，不寫 OK 和 Cancel。"
            >
              <PreviewPanel>
                <ConfirmDemo />
              </PreviewPanel>
              <PreviewPanel dark>
                <ConfirmDemo dark />
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>

          <Reveal>
            <ShowcaseSection
              title="02. Type to confirm"
              code={`const [typed, setTyped] = useState("");

<AlertDialogContent>
  …
  <label htmlFor="confirm">Type <strong>North loop</strong> to confirm</label>
  <Input id="confirm" value={typed} onChange={(e) => setTyped(e.target.value)} />
  <AlertDialogFooter>
    <AlertDialogCancel>Keep Running</AlertDialogCancel>
    <AlertDialogAction disabled={typed !== "North loop"}>Stop 14 Robots</AlertDialogAction>
  </AlertDialogFooter>
</AlertDialogContent>`}
              codeFooter="影響範圍大的動作要求打出名稱，完全相符前確認鈕保持停用；關掉再打開會清空。"
            >
              <PreviewPanel>
                <TypeToConfirmDemo />
              </PreviewPanel>
              <PreviewPanel dark>
                <TypeToConfirmDemo dark />
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>
        </div>
      </BrandScope>

      <Reveal>
        <PropsTable of={["AlertDialogContent", "AlertDialogCancel", "AlertDialogAction"]} />
      </Reveal>
    </div>
  );
}
