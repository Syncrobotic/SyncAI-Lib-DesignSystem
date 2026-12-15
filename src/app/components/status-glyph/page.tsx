import { StatusGlyph, type StatusGlyphStatus } from "@/registry/syncai/ui/status-glyph";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* 2638:2 — 01 Variants（2638:163）與 02 With label（2638:210）。 */

const STATUSES: { status: StatusGlyphStatus; label: string }[] = [
  { status: "active", label: "Active" },
  { status: "normal", label: "Normal" },
  { status: "warning", label: "Warning" },
  { status: "danger", label: "Stopped" },
  { status: "offline", label: "Offline" },
  { status: "none", label: "Not started" },
  { status: "waiting", label: "Waiting" },
  { status: "done", label: "Done" },
];

function VariantsDemo() {
  return (
    <div className="flex flex-wrap items-center gap-10">
      {STATUSES.map(({ status }) => (
        <StatusGlyph key={status} status={status} />
      ))}
    </div>
  );
}

function LabelDemo() {
  return (
    <ul className="flex flex-col gap-3">
      {STATUSES.map(({ status, label }) => (
        <li key={status} className="flex items-center gap-2 text-[14px]/4 text-(--text-primary)">
          <StatusGlyph status={status} />
          {label}
        </li>
      ))}
    </ul>
  );
}

export default function StatusGlyphPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Status Glyph</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Status Glyph 用形狀而不是顏色表示狀態：正常時是文字色的圓，只有異常才上色，三角形是警告、方塊是停止，色盲或黑白列印時也分得出來。
          </p>
        </header>
      </Reveal>

      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Variants"
            code={`<StatusGlyph status="active" />\n<StatusGlyph status="normal" />\n<StatusGlyph status="warning" />\n<StatusGlyph status="danger" />\n<StatusGlyph status="offline" />\n<StatusGlyph status="none" />\n<StatusGlyph status="waiting" />\n<StatusGlyph status="done" />`}
            codeFooter="active 實心圓、normal 空心圓、warning 圓角三角、danger 方塊、offline 斜線灰圓、none 虛線圓（不適用，不是故障）。工作狀態：waiting 是藍色時鐘，done 是文字色的勾 —— 不用綠色。"
          >
            <PreviewPanel>
              <VariantsDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <VariantsDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. With label"
            code={`<span className="flex items-center gap-2">\n  <StatusGlyph status="warning" />\n  Warning\n</span>`}
            codeFooter="圖形對螢幕閱讀器是隱藏的，所以一定要配文字；狀態的意思由文字說，圖形只是讓人掃一眼就找到。"
          >
            <PreviewPanel>
              <LabelDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <LabelDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>

      <Reveal>
        <PropsTable of={["StatusGlyph"]} />
      </Reveal>
    </div>
  );
}
