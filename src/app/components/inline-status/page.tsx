import { InlineStatus } from "@/registry/syncai/ui/inline-status";
import type { StatusGlyphStatus } from "@/registry/syncai/ui/status-glyph";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* 2678:419 — Inline Status（2678:674）：type Inline／Eyebrow × 7 種狀態。 */

const STATUSES: { status: StatusGlyphStatus; label: string }[] = [
  { status: "active", label: "Active" },
  { status: "normal", label: "Normal" },
  { status: "warning", label: "Warning" },
  { status: "danger", label: "Critical" },
  { status: "offline", label: "Offline" },
  { status: "waiting", label: "Waiting" },
  { status: "done", label: "Done" },
];

function InlineDemo() {
  return (
    <div className="flex flex-col gap-3">
      {STATUSES.map(({ status, label }) => (
        <InlineStatus key={status} status={status}>
          {label}
        </InlineStatus>
      ))}
    </div>
  );
}

function EyebrowDemo() {
  return (
    <div className="flex flex-col gap-6">
      {(["active", "warning", "danger"] as const).map((status) => (
        <div key={status} className="flex flex-col gap-1">
          <InlineStatus variant="eyebrow" status={status}>
            {STATUSES.find((s) => s.status === status)!.label}
          </InlineStatus>
          <span className="text-[16px]/6 font-medium text-(--text-primary)">Patrol Dog 7F3A</span>
        </div>
      ))}
    </div>
  );
}

export default function InlineStatusPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Inline Status</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Inline Status 是 Status Glyph 加上一個字、沒有外框的狀態標示，放在句子、表格欄位或標題上方，只有警告和嚴重會讓文字上色，其他狀態都比內文淡一階，讓旁邊的名稱成為重點。
          </p>
        </header>
      </Reveal>

      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Inline"
            code={`<InlineStatus status="active">Active</InlineStatus>\n<InlineStatus status="warning">Warning</InlineStatus>\n<InlineStatus status="danger">Critical</InlineStatus>`}
            codeFooter="14 Medium、次要文字色，圖形和字間距 8。Status Glyph 對螢幕閱讀器是隱藏的，狀態由文字說。"
          >
            <PreviewPanel>
              <InlineDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <InlineDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Eyebrow"
            code={`<InlineStatus variant="eyebrow" status="warning">Warning</InlineStatus>\n<h3>Patrol Dog 7F3A</h3>`}
            codeFooter="放在標題上方的小標：12 粗體大寫、字距 1.1，圖形縮成 12、間距 4；一般狀態用第三層文字色。"
          >
            <PreviewPanel>
              <EyebrowDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <EyebrowDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>

      <Reveal>
        <PropsTable of={["InlineStatus"]} />
      </Reveal>
    </div>
  );
}
