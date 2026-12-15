"use client";

import { useState } from "react";
import { Button } from "@/registry/syncai/ui/button";
import { RouteProgress } from "@/registry/syncai/ui/route-progress";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* 2724:2 — Route Progress（2724:940）：Active／Complete。示範把長條關在框裡，實際使用時固定在視窗頂端。 */

function Navigation() {
  const [active, setActive] = useState(false);
  return (
    <div className="relative flex h-40 w-full max-w-[400px] flex-col items-center justify-center gap-3 overflow-hidden rounded-sm border border-(--border-divider)">
      <RouteProgress active={active} className="absolute" />
      <div className="flex gap-2">
        <Button size="sm" variant="secondary" disabled={active} onClick={() => setActive(true)}>
          Navigate
        </Button>
        <Button size="sm" variant="secondary" disabled={!active} onClick={() => setActive(false)}>
          Page arrived
        </Button>
      </div>
      <p className="text-[12px] text-(--text-secondary)">{active ? "Loading…" : "Idle"}</p>
    </div>
  );
}

export default function RouteProgressPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">
            Route Progress
          </h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Route Progress 是切換頁面時固定在視窗最上方的 3px 品牌色細條，載入超過 300ms
            才出現，載入中不會自己走到底，頁面到達時從目前位置長滿再淡出，10 秒仍未到達就放棄，頁內的工作請改用 Progress
            或 Skeleton。
          </p>
        </header>
      </Reveal>

      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Navigation"
            code={`// 在版面最外層放一個，active 跟著路由的載入狀態走
<RouteProgress active={isNavigating} />`}
            codeFooter="先按 Navigate，等一下再按 Page arrived。300ms 內就按到達的話長條根本不會出現；全螢幕頁面請把它放在安全區下方。"
          >
            <PreviewPanel>
              <Navigation />
            </PreviewPanel>
            <PreviewPanel dark>
              <Navigation />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>

      <Reveal>
        <PropsTable of={["RouteProgress"]} />
      </Reveal>
    </div>
  );
}
