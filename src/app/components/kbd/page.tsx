import { Kbd, KbdGroup } from "@/registry/syncai/ui/kbd";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* 2639:2 — 01 Variants（2639:135）與 02 Key combos（2639:160）。 */

function StatesDemo() {
  return (
    <div className="flex items-center gap-6">
      <Kbd>Esc</Kbd>
      <Kbd pressed>Esc</Kbd>
      <Kbd disabled>Esc</Kbd>
    </div>
  );
}

const COMBOS: { keys: string[]; hold?: boolean; label: string }[] = [
  { keys: ["⌘", "K"], label: "開啟指令面板" },
  { keys: ["⇧", "⌘", "P"], label: "切換主題" },
  { keys: ["Ctrl", "Enter"], label: "送出" },
  { keys: ["↑"], label: "上一筆" },
  { keys: ["Space"], hold: true, label: "停止所有機器人" },
];

function CombosDemo() {
  return (
    <div className="flex flex-col gap-3">
      {COMBOS.map((combo) => (
        <div key={combo.label} className="flex items-center gap-3">
          <KbdGroup>
            {combo.hold ? <span className="text-[12px] text-(--text-secondary)">Hold</span> : null}
            {combo.keys.map((key) => (
              <Kbd key={key}>{key}</Kbd>
            ))}
          </KbdGroup>
          <span className="text-[14px] text-(--text-primary)">{combo.label}</span>
        </div>
      ))}
    </div>
  );
}

export default function KbdPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Kbd</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Kbd 標示一個鍵盤按鍵，用在快捷鍵提示、選單旁的捷徑與操作說明裡，讓使用者一眼認出這是要按的鍵而不是一段文字，組合鍵就把幾個鍵並排，中間不加加號。
          </p>
        </header>
      </Reveal>

      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. States"
            code={`<Kbd>Esc</Kbd>\n{/* 快捷鍵正在執行時 */}\n<Kbd pressed>Esc</Kbd>\n{/* 它控制的東西停用時 */}\n<Kbd disabled>Esc</Kbd>`}
            codeFooter="跟 Command Palette 的按鍵是同一個樣子：高 18、圓角 4、Roboto Medium 11。按下時換成品牌淡色，停用時拿掉底色。"
          >
            <PreviewPanel>
              <StatesDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <StatesDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Key combos"
            code={`<KbdGroup>\n  <Kbd>⌘</Kbd>\n  <Kbd>K</Kbd>\n</KbdGroup>\n\n{/* 長按：前面加一個 Hold，不加符號 */}\n<KbdGroup>\n  <span>Hold</span>\n  <Kbd>Space</Kbd>\n</KbdGroup>`}
            codeFooter="鍵與鍵相隔 4、不加加號。Mac 用 ⌘，其他平台用 Ctrl。程式碼的值或 ID 請用 Code，不要用 Kbd。"
          >
            <PreviewPanel>
              <CombosDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <CombosDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>

      <Reveal>
        <PropsTable of={["Kbd"]} />
      </Reveal>
    </div>
  );
}
