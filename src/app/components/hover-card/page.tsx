"use client";

import { useState } from "react";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/registry/syncai/ui/hover-card";
import { Meter } from "@/registry/syncai/ui/meter";
import { StatusGlyph } from "@/registry/syncai/ui/status-glyph";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* 2648:2 — Hover Card（2648:179）：Robot 280 寬、Log 320 寬。浮層掛進面板裡的 PortalHost，才吃得到該面板的主題。 */

function PortalHost({ children }: { children: (container: HTMLDivElement | null) => React.ReactNode }) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  return (
    <>
      <div ref={setContainer} />
      {children(container)}
    </>
  );
}

const linkClass =
  "rounded-xs text-[14px] font-medium text-(--text-primary) underline decoration-dotted underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus-outline)";

function RobotCard({ container }: { container: HTMLDivElement | null }) {
  return (
    <HoverCard>
      <HoverCardTrigger href="#" className={linkClass} onClick={(event) => event.preventDefault()}>
        RBT-07
      </HoverCardTrigger>
      <HoverCardContent container={container}>
        <div className="flex flex-col gap-0.5">
          <p className="text-[14px]/5 font-bold text-(--text-primary)">RBT-07</p>
          <p className="text-[12px]/4 text-(--text-secondary)">AMR-200 · Warehouse B</p>
        </div>
        <p className="flex items-center gap-2 text-[13px]/5 text-(--text-primary)">
          <StatusGlyph status="active" />
          Active · Mapping
        </p>
        <Meter label="Battery" value={72} />
        <p className="text-[12px]/4 text-(--text-secondary)">Last seen 2 min ago</p>
      </HoverCardContent>
    </HoverCard>
  );
}

const LOG = [
  { time: "14:02", message: "Docked for charging", robot: "RBT-07" },
  { time: "13:48", message: "Path blocked, rerouted", robot: "RBT-12" },
  { time: "13:31", message: "Mission completed", robot: "RBT-03" },
];

function LogCard({ container }: { container: HTMLDivElement | null }) {
  return (
    <HoverCard>
      <HoverCardTrigger href="#" className={linkClass} onClick={(event) => event.preventDefault()}>
        3 recent events
      </HoverCardTrigger>
      <HoverCardContent container={container} className="w-[320px]">
        {LOG.map((row) => (
          <div key={row.time} className="flex items-baseline gap-3">
            <span className="text-[12px]/4 text-(--text-secondary) tabular-nums">{row.time}</span>
            <span className="flex-1 text-[13px]/5 text-(--text-primary)">{row.message}</span>
            <span className="text-[12px]/4 font-medium text-(--brand-accent)">{row.robot}</span>
          </div>
        ))}
      </HoverCardContent>
    </HoverCard>
  );
}

export default function HoverCardPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Hover Card</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Hover Card
            是滑鼠停在機器人名稱或連結上半秒後浮出的預覽卡，讓人不用點進去就能看到狀態、電量與最近事件，但卡片裡的資訊在點進去的頁面上都要找得到，因為觸控裝置沒有懸停。
          </p>
        </header>
      </Reveal>

      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Robot"
            code={`<HoverCard>
  <HoverCardTrigger href="/robots/rbt-07">RBT-07</HoverCardTrigger>
  <HoverCardContent>
    <p>RBT-07</p>
    <p>AMR-200 · Warehouse B</p>
    <p><StatusGlyph status="active" />Active · Mapping</p>
    <Meter label="Battery" value={72} />
    <p>Last seen 2 min ago</p>
  </HoverCardContent>
</HoverCard>`}
            codeFooter="停 500ms 才開、離開 300ms 才關，滑過去不會閃。鍵盤聚焦到連結也會打開，但卡片裡不要放按鈕，要操作就點進頁面。"
          >
            <PreviewPanel className="min-h-[280px] items-start pt-12">
              <PortalHost>{(container) => <RobotCard container={container} />}</PortalHost>
            </PreviewPanel>
            <PreviewPanel dark className="min-h-[280px] items-start pt-12">
              <PortalHost>{(container) => <RobotCard container={container} />}</PortalHost>
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Log"
            code={`<HoverCardContent className="w-[320px]">
  {log.map((row) => (
    <div className="flex items-baseline gap-3">
      <span>{row.time}</span>
      <span>{row.message}</span>
      <span className="text-(--brand-accent)">{row.robot}</span>
    </div>
  ))}
</HoverCardContent>`}
            codeFooter="事件列表版寬 320，時間、訊息、機器人 ID 三欄，ID 用品牌色好掃讀。"
          >
            <PreviewPanel className="min-h-[240px] items-start pt-12">
              <PortalHost>{(container) => <LogCard container={container} />}</PortalHost>
            </PreviewPanel>
            <PreviewPanel dark className="min-h-[240px] items-start pt-12">
              <PortalHost>{(container) => <LogCard container={container} />}</PortalHost>
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>

      <Reveal>
        <PropsTable of={["HoverCard", "HoverCardContent"]} />
      </Reveal>
    </div>
  );
}
