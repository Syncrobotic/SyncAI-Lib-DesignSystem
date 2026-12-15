"use client";

import { Marker, MarkerRow } from "@/registry/syncai/ui/marker";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* 2724:2 — Marker（2724:173）status × align，Marker Row（2724:294）status。 */

function Statuses() {
  return (
    <div className="flex w-full max-w-[400px] flex-col gap-6">
      <Marker>Today · Dec 9</Marker>
      <Marker status="warning">Operator takeover · Robot 7F3A</Marker>
      <Marker status="danger">E-stop · Robot 7F3A</Marker>
      <Marker status="unread">New</Marker>
      <Marker align="start">Yesterday · Dec 8</Marker>
    </div>
  );
}

function Log() {
  return (
    <div className="flex w-full max-w-[400px] flex-col">
      <Marker status="unread" className="py-2">
        New
      </Marker>
      <MarkerRow status="danger" title="E-stop pressed" detail="Operator Lin · Console 2" time="22:11:30" />
      <MarkerRow status="warning" title="Obstacle detected" detail="Rerouting around pallet" time="22:11:02" />
      <Marker status="warning" className="py-2">
        Operator takeover · Robot 7F3A
      </Marker>
      <MarkerRow status="active" title="Patrol started" detail="Route North loop · 12 waypoints" time="22:04:13" />
      <MarkerRow status="normal" title="Docked" detail="Charging bay 3" time="21:58:40" />
      <Marker className="py-2">Yesterday · Dec 8</Marker>
      <MarkerRow status="offline" title="Went offline" detail="No heartbeat for 60 s" time="23:40:05" />
    </div>
  );
}

export default function MarkerPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Marker</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Marker 是橫跨日誌或動態的一條帶標籤分隔線，標出換日、操作員接手、E-stop
            或未讀起點這類會改變後續閱讀方式的時刻，搭配一行一筆的 Marker Row 組成高密度的事件紀錄。
          </p>
        </header>
      </Reveal>

      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Status"
            code={`<Marker>Today · Dec 9</Marker>
<Marker status="warning">Operator takeover · Robot 7F3A</Marker>
<Marker status="danger">E-stop · Robot 7F3A</Marker>
<Marker status="unread">New</Marker>
<Marker align="start">Yesterday · Dec 8</Marker>`}
            codeFooter="只有 Warning 和 Danger 帶圖示與顏色，Unread 用品牌色。不要每個事件都加 Marker；沒有標籤的分隔用 Divider。"
          >
            <PreviewPanel>
              <Statuses />
            </PreviewPanel>
            <PreviewPanel dark>
              <Statuses />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Log"
            code={`<Marker status="unread">New</Marker>
<MarkerRow status="danger" title="E-stop pressed" detail="Operator Lin · Console 2" time="22:11:30" />
<MarkerRow status="warning" title="Obstacle detected" detail="Rerouting around pallet" time="22:11:02" />`}
            codeFooter="Marker Row 一律一行，細節太長會截斷，完整內容放到詳細面板。Warning 和 Danger 只替圖示上色，標題永遠不上色。"
          >
            <PreviewPanel>
              <Log />
            </PreviewPanel>
            <PreviewPanel dark>
              <Log />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>

      <Reveal>
        <PropsTable of={["Marker", "MarkerRow"]} />
      </Reveal>
    </div>
  );
}
