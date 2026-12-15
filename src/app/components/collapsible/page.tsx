"use client";

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/registry/syncai/ui/collapsible";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* 2684:2 — Collapsible（2684:211）：寬 320，觸發列高 40，內容三行 14/20。 */

function Details() {
  return (
    <Collapsible className="w-full max-w-[320px]">
      <CollapsibleTrigger>Advanced settings</CollapsibleTrigger>
      <CollapsibleContent>
        <p>Max speed 1.2 m/s</p>
        <p>Obstacle margin 0.4 m</p>
        <p>Return to dock below 20%</p>
      </CollapsibleContent>
    </Collapsible>
  );
}

export default function CollapsiblePage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Collapsible</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Collapsible
            是一段可以收合的內容，平常只露出一列標題，點開後才顯示進階設定或補充說明這類不是每個人都要看的細節，只有一段時用它，好幾段排在一起時改用
            Accordion。
          </p>
        </header>
      </Reveal>

      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Advanced settings"
            code={`<Collapsible>
  <CollapsibleTrigger>Advanced settings</CollapsibleTrigger>
  <CollapsibleContent>
    <p>Max speed 1.2 m/s</p>
    <p>Obstacle margin 0.4 m</p>
    <p>Return to dock below 20%</p>
  </CollapsibleContent>
</Collapsible>`}
            codeFooter="箭頭在右，展開時轉 180 度。觸發列是一顆按鈕，Enter 和空白鍵都能開關；要預設展開就給 defaultOpen。"
          >
            <PreviewPanel>
              <Details />
            </PreviewPanel>
            <PreviewPanel dark>
              <Details />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>

      <Reveal>
        <PropsTable of={["CollapsibleTrigger", "CollapsibleContent"]} />
      </Reveal>
    </div>
  );
}
