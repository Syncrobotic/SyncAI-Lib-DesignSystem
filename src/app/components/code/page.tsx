import { Code } from "@/registry/syncai/ui/code";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* 2640:2 — 01 Variants（2640:127）與 02 In text（2640:144）。 */

function InTextDemo() {
  return (
    <div className="flex flex-col gap-3 text-[14px] text-(--text-primary)">
      <p>
        Set <Code>ROS_DOMAIN_ID</Code> to 42 before launch.
      </p>
      <p>
        Logs are saved to <Code>/var/log/syncai/robot.log</Code>.
      </p>
      <p>
        Restart <Code>robot-7F3A</Code> from the fleet page.
      </p>
    </div>
  );
}

function SizeDemo() {
  return (
    <div className="flex flex-col gap-3 text-(--text-primary)">
      <p className="text-[12px]">
        12 的說明文字裡：<Code>robot-7F3A</Code>
      </p>
      <p className="text-[14px]">
        14 的內文裡：<Code>robot-7F3A</Code>
      </p>
      <p className="text-[18px]">
        18 的標題裡：<Code>robot-7F3A</Code>
      </p>
    </div>
  );
}

export default function CodePage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Code</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Code 把句子裡的程式值、設定名稱或機器 ID 用等寬字標出來，讓使用者知道這段文字要原封不動地照抄，而不是一般的敘述。
          </p>
        </header>
      </Reveal>

      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. In text"
            code={`<p>\n  Set <Code>ROS_DOMAIN_ID</Code> to 42 before launch.\n</p>`}
            codeFooter="等寬字放在淡灰底上，圓角 4、左右各 4。沒有內建複製；需要複製的值，旁邊另放一顆複製按鈕。"
          >
            <PreviewPanel>
              <InTextDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <InTextDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Size"
            code={`{/* 不用指定字級，跟著外層的字走 */}\n<p className="text-[18px]">\n  18 的標題裡：<Code>robot-7F3A</Code>\n</p>`}
            codeFooter="字級是外層的 0.93 倍（14 的句子裡是 13），所以放進哪種文字都不必另外調。"
          >
            <PreviewPanel>
              <SizeDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <SizeDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>

      <Reveal>
        <PropsTable of={["Code"]} />
      </Reveal>
    </div>
  );
}
