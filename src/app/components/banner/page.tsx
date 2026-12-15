"use client";

import { useState } from "react";
import { Banner } from "@/registry/syncai/ui/banner";
import { Button } from "@/registry/syncai/ui/button";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* 2644:2 — Banner（2644:279）：Neutral／Info／Warning／Danger，橫跨頁頂、只有下緣一條線。 */

const BANNERS = [
  {
    tone: "neutral",
    title: "Scheduled maintenance",
    description: "Fleet sync pauses Sunday 02:00–03:00.",
    action: "View schedule",
  },
  { tone: "info", title: "Update available", description: "Firmware 4.2 is ready for 12 robots.", action: "Review" },
  {
    tone: "warning",
    title: "Low battery",
    description: "3 robots will return to dock within 10 min.",
    action: "View robots",
  },
  { tone: "danger", title: "Connection lost", description: "Live positions are 2 min old.", action: "Retry" },
] as const;

function Tones() {
  const [hidden, setHidden] = useState<string[]>([]);
  return (
    <div className="flex w-full flex-col gap-4">
      {BANNERS.filter((banner) => !hidden.includes(banner.tone)).map((banner) => (
        <Banner
          key={banner.tone}
          tone={banner.tone}
          title={banner.title}
          description={banner.description}
          action={<Button variant="secondary">{banner.action}</Button>}
          onDismiss={() => setHidden((list) => [...list, banner.tone])}
        />
      ))}
      {hidden.length ? (
        <Button variant="ghost" size="sm" className="self-start" onClick={() => setHidden([])}>
          Show all again
        </Button>
      ) : null}
    </div>
  );
}

export default function BannerPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Banner</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Banner
            是貼在頁面最上方、橫跨整個寬度的一條通知，用來說明影響整個系統或整支車隊的狀態，例如維護排程、斷線或韌體更新，跟只管單一區塊的
            Inline Alert 分工不同。
          </p>
        </header>
      </Reveal>

      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Tones"
            code={`<Banner
  tone="warning"
  title="Low battery"
  description="3 robots will return to dock within 10 min."
  action={<Button variant="secondary">View robots</Button>}
  onDismiss={() => setShown(false)}
/>`}
            codeFooter="四種語氣都是固定 56 高，右邊一顆 Secondary 按鈕加一顆關閉鈕。Danger 用 role=alert 立刻唸出來，其餘用 role=status；不給 action 或 onDismiss 就不出現那顆按鈕，高度仍然是 56。"
          >
            <PreviewPanel>
              <Tones />
            </PreviewPanel>
            <PreviewPanel dark>
              <Tones />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>

      <Reveal>
        <PropsTable of={["Banner"]} />
      </Reveal>
    </div>
  );
}
