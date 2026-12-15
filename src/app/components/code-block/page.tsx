import { CodeBlock } from "@/registry/syncai/ui/code-block";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* 2685:2 — Code Block（2685:219）：type Code／Terminal／Secret。 */

const YAML = `robot:
  id: 7F3A
  zone: A-12
  max_speed: 1.2
  telemetry: true`;

const SHELL = `$ syncai robot status 7F3A
Active · Mapping
Battery 82% · Zone A-12`;

function CodeDemo() {
  return <CodeBlock title="robot.yaml" language="YAML" meta="v2.4.0 • Robot config" code={YAML} className="w-full" />;
}

function TerminalDemo() {
  return <CodeBlock variant="terminal" title="Terminal" language="Bash" meta="syncai-cli 1.8" code={SHELL} className="w-full" />;
}

function SecretDemo() {
  return (
    <CodeBlock
      variant="secret"
      title="API key"
      language="Secret"
      meta="Created Dec 1, 2026"
      code="sk_demo_4f8b2c9e1a7d6035b2e9c4f1"
      className="w-full"
    />
  );
}

export default function CodeBlockPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Code Block</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Code Block 是一個深色的小視窗，上方是檔名和語言，中間是程式碼，下方是版本資訊和複製鍵，淺色與深色主題都維持深色卡片，若只是句子裡的一個值就用 Code。
          </p>
        </header>
      </Reveal>

      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Code"
            code={`<CodeBlock\n  title="robot.yaml"\n  language="YAML"\n  meta="v2.4.0 • Robot config"\n  code={yaml}\n/>`}
            codeFooter="14/22 等寬字、內距 32，每行有行號（不會被選取或複製）。太長的行可以左右捲動，不會折行。"
          >
            <PreviewPanel>
              <CodeDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <CodeDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Terminal"
            code={`<CodeBlock variant="terminal" title="Terminal" language="Bash" code={shell} />`}
            codeFooter="沒有行號；以「$ 」開頭的行是指令，$ 會調淡，也不會被選取。"
          >
            <PreviewPanel>
              <TerminalDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <TerminalDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="03. Secret"
            code={`<CodeBlock variant="secret" title="API key" language="Secret" code={apiKey} />`}
            codeFooter="預設遮住，只留前 8 和後 4 個字；按 Show 才顯示全文。不管有沒有顯示，複製的都是完整的值。"
          >
            <PreviewPanel>
              <SecretDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <SecretDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>

      <Reveal>
        <PropsTable of={["CodeBlock"]} />
      </Reveal>
    </div>
  );
}
