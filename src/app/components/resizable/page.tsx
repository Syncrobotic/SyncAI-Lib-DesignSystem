"use client";

import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/registry/syncai/ui/resizable";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* 先在 code 做，再畫回 Figma 元件庫（Resizable 頁，2881:216）。分隔線是 Divider 的顏色，hover 變焦點灰，拖曳和焦點時是 --brand-accent。 */

/* 三層底色分出面板：清單用凹下去的 inset，主畫面是最亮的 surface，日誌帶一點品牌色。 */
const tone = {
  list: "bg-(--bg-inset)",
  main: "bg-(--bg-surface)",
  log: "bg-(--fill-subtle)",
} as const;

function Pane({ title, note, tint }: { title: string; note: string; tint: keyof typeof tone }) {
  return (
    <div className={`flex size-full flex-col items-center justify-center gap-1 p-4 text-center font-sans ${tone[tint]}`}>
      <span className="text-[14px]/5 font-medium text-(--text-primary)">{title}</span>
      <span className="text-[12px]/4 text-(--text-tertiary)">{note}</span>
    </div>
  );
}

const frameClass = "h-60 w-full max-w-[480px] overflow-hidden rounded-lg border border-(--card-hairline) bg-(--bg-surface) shadow-e1";

function Horizontal() {
  return (
    <div className={frameClass}>
      <ResizablePanelGroup>
        <ResizablePanel defaultSize={35} minSize={20}>
          <Pane title="Robots" tint="list" note="list" />
        </ResizablePanel>
        <ResizableHandle />
        <ResizablePanel minSize={30}>
          <Pane title="Map" tint="main" note="the selected robot" />
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}

function Vertical() {
  return (
    <div className={frameClass}>
      <ResizablePanelGroup orientation="vertical">
        <ResizablePanel defaultSize={60} minSize={25}>
          <Pane title="Camera" tint="main" note="live feed" />
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel minSize={20}>
          <Pane title="Log" tint="log" note="latest events" />
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}

function Nested() {
  return (
    <div className={frameClass}>
      <ResizablePanelGroup>
        <ResizablePanel defaultSize={30} minSize={20}>
          <Pane title="Robots" tint="list" note="list" />
        </ResizablePanel>
        <ResizableHandle />
        <ResizablePanel minSize={40}>
          <ResizablePanelGroup orientation="vertical">
            <ResizablePanel defaultSize={65} minSize={30}>
              <Pane title="Map" tint="main" note="the selected robot" />
            </ResizablePanel>
            <ResizableHandle />
            <ResizablePanel minSize={20}>
              <Pane title="Log" tint="log" note="its events" />
            </ResizablePanel>
          </ResizablePanelGroup>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}

function Collapsible() {
  return (
    <div className={frameClass}>
      <ResizablePanelGroup>
        <ResizablePanel defaultSize={30} minSize={20} collapsible collapsedSize={0}>
          <Pane title="Filters" tint="list" note="drag left to fold away" />
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel minSize={40}>
          <Pane title="Results" tint="main" note="takes the room back" />
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}

export default function ResizablePage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Resizable</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Resizable 把一塊區域切成幾個並排或上下疊的面板，拖動中間的分隔線或用方向鍵就能調整各自的大小，適合清單配地圖或畫面配日誌這種要讓使用者自己分配空間的版面。
          </p>
        </header>
      </Reveal>

      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Horizontal"
            code={`<ResizablePanelGroup>
  <ResizablePanel defaultSize={35} minSize={20}>…</ResizablePanel>
  <ResizableHandle />
  <ResizablePanel minSize={30}>…</ResizablePanel>
</ResizablePanelGroup>`}
            codeFooter="數字是整組的百分比，字串可以帶單位，例如 240px。一定要設 minSize，面板才不會被拖到不見；雙擊分隔線回到一開始的大小。滑鼠移到分隔線上或點一下，兩側會出現品牌色的箭頭，每按一下移 5%，不用拖也能調。"
          >
            <PreviewPanel>
              <Horizontal />
            </PreviewPanel>
            <PreviewPanel dark>
              <Horizontal />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Vertical with grip"
            code={`<ResizablePanelGroup orientation="vertical">
  <ResizablePanel defaultSize={60} minSize={25}>…</ResizablePanel>
  <ResizableHandle withHandle />
  <ResizablePanel minSize={20}>…</ResizablePanel>
</ResizablePanelGroup>`}
            codeFooter="orientation 設成 vertical 就上下疊。withHandle 在線上加一個看得到的握把，觸控螢幕上細線很難找時要開；觸控時可以抓的範圍是 44 寬。"
          >
            <PreviewPanel>
              <Vertical />
            </PreviewPanel>
            <PreviewPanel dark>
              <Vertical />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="03. Nested"
            code={`<ResizablePanelGroup>
  <ResizablePanel defaultSize={30}>…</ResizablePanel>
  <ResizableHandle />
  <ResizablePanel>
    <ResizablePanelGroup orientation="vertical">
      <ResizablePanel defaultSize={65}>…</ResizablePanel>
      <ResizableHandle />
      <ResizablePanel>…</ResizablePanel>
    </ResizablePanelGroup>
  </ResizablePanel>
</ResizablePanelGroup>`}
            codeFooter="面板裡可以再放一組，方向不同就能切出左邊清單、右邊上下兩塊的版面；F6 在同一組的分隔線之間跳。"
          >
            <PreviewPanel>
              <Nested />
            </PreviewPanel>
            <PreviewPanel dark>
              <Nested />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="04. Collapsible"
            code={`<ResizablePanel defaultSize={30} minSize={20} collapsible collapsedSize={0}>…</ResizablePanel>`}
            codeFooter="collapsible 的面板拖過 minSize 再往前就收起來，Enter 也能收合或展開。要記住使用者調好的大小，在群組加 autoSaveId，每個面板給 id。"
          >
            <PreviewPanel>
              <Collapsible />
            </PreviewPanel>
            <PreviewPanel dark>
              <Collapsible />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>

      <Reveal>
        <PropsTable of={["ResizablePanelGroup", "ResizablePanel", "ResizableHandle"]} />
      </Reveal>
    </div>
  );
}
