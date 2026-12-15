import { CopyButton } from "@/registry/syncai/ui/copy-button";
import { Code } from "@/registry/syncai/ui/code";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* 2673:2 — Copy Button（2673:217）：content With label／Icon only × Idle、Hover、Focused、Copied、Failed。 */

function LabelDemo() {
  return (
    <div className="flex items-center gap-3">
      <Code>RBT-7F3A-2026</Code>
      <CopyButton value="RBT-7F3A-2026" />
    </div>
  );
}

function IconDemo() {
  return (
    <div className="flex items-center gap-3">
      <Code>25.0330, 121.5654</Code>
      <CopyButton value="25.0330, 121.5654" iconOnly aria-label="Copy coordinates" />
    </div>
  );
}

export default function CopyButtonPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Copy Button</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Copy Button 複製一段值後會在按鈕上換成勾和 Copied，同時在畫面下方跳出一則 toast，失敗時則顯示驚嘆號和 Not copied，1.5 秒後都回到原樣，適合機器人 ID、參考編號、安裝指令與座標這類要貼到別處的值。
          </p>
        </header>
      </Reveal>

      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. With label"
            code={`<CopyButton value="RBT-7F3A-2026" />`}
            codeFooter="外觀是 Button 的 Secondary Small，寬度跟著顯示的字走。剪貼簿不能用（例如沒有 HTTPS）時會顯示失敗。"
          >
            <PreviewPanel>
              <LabelDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <LabelDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Icon only"
            code={`<CopyButton value="25.0330, 121.5654" iconOnly aria-label="Copy coordinates" />`}
            codeFooter="只有圖示時一定要給 aria-label，說出複製的是什麼，不要只寫「Copy」。結果由 toast 告訴螢幕閱讀器。"
          >
            <PreviewPanel>
              <IconDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <IconDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>

      <Reveal>
        <PropsTable of={["CopyButton"]} />
      </Reveal>
    </div>
  );
}
