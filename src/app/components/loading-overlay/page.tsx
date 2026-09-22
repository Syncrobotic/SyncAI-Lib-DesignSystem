"use client";

import * as React from "react";
import { Button } from "@/registry/syncai/ui/button";
import { LoadingOverlay, type LoadingOverlayState } from "@/registry/syncai/ui/loading-overlay";
import { BrandScope, useBrand } from "@/components/components/brand-tabs";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

/* ---------------------------------------------------------------------------
 * Website 678:8430 — one composition, 01 Ungrouped: a Show button, and the
 * block it raises over the whole window.
 *
 * The overlay is the point, so it runs the full arc the library draws
 * (670:75): the rings hold for as long as the work would, the tick answers
 * them, and then it lets the page go. It portals to the body, which is outside
 * the preview's forced palette, so it carries that scope with it.
 * ------------------------------------------------------------------------- */

/** How long the demo pretends to work, and how long it lets the tick stand.
 *  Two full cycles of the indicator before the tick answers: one pass is over
 *  almost as soon as it has been read. */
const WORK = 8000;
const SETTLE = 1400;

function useScope(dark?: boolean) {
  const brand = useBrand();
  return { className: dark ? "dark" : "light", "data-brand": brand } as const;
}

function ShowcaseDemo({ dark }: { dark?: boolean }) {
  const scope = useScope(dark);
  const [state, setState] = React.useState<LoadingOverlayState | null>(null);
  const timers = React.useRef<ReturnType<typeof setTimeout>[]>([]);

  React.useEffect(() => {
    const pending = timers.current;
    return () => {
      pending.forEach(clearTimeout);
      pending.length = 0;
    };
  }, []);

  const run = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setState("loading");
    timers.current.push(setTimeout(() => setState("complete"), WORK));
    timers.current.push(setTimeout(() => setState(null), WORK + SETTLE));
  };

  return (
    <>
      <Button onClick={run}>Show</Button>
      <LoadingOverlay
        open={state !== null}
        state={state ?? "loading"}
        {...scope}
        className={cn("font-sans", scope.className)}
      />
    </>
  );
}

/* ---------------------------------- Page ------------------------------------- */

const showcaseCode = `const [state, setState] = React.useState<LoadingOverlayState | null>(null);

<Button onClick={() => {
  setState("loading");
  // 工作完成後換成 complete，讓打勾停一下再放開畫面
  save().then(() => {
    setState("complete");
    setTimeout(() => setState(null), 1400);
  });
}}>Show</Button>

<LoadingOverlay open={state !== null} state={state ?? "loading"} />`;

export default function LoadingOverlayPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-6xl font-black tracking-[2px] text-(--fc-anchor-grey)">Loading Overlay</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Loading Overlay
            用於在高風險或不可中斷的長時間非同步操作中，暫時阻斷全站使用者操作的強阻斷式安全元件，透過一層帶有模糊效果的半透明遮罩壁壘與中央旋轉指示器，強制鎖定使用者的滑鼠與鍵盤事件，以維持數據安全性並防止重複提交
            API。
          </p>
        </header>
      </Reveal>

      {/* Brand switcher + the previews it re-themes */}
      <BrandScope>
        <div className="flex flex-col gap-32">
          <Reveal>
            <ShowcaseSection
              title="01. Ungrouped"
              code={showcaseCode}
              codeFooter="點 Show 會鎖住整個畫面：卡片浮起、三圈各自掃過一輪、字淡下來，一個 4 秒的循環；工作結束後換成打勾與「完成」，停一下才放開。"
            >
              <PreviewPanel className="min-h-[194px] items-center justify-center">
                <ShowcaseDemo />
              </PreviewPanel>
              <PreviewPanel dark className="min-h-[194px] items-center justify-center">
                <ShowcaseDemo dark />
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>
        </div>
      </BrandScope>
    </div>
  );
}
