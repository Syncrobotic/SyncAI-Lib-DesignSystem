import { Bell, Eye, Mail } from "lucide-react";
import { Badge } from "@/registry/syncai/ui/badge";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { Reveal } from "@/components/motion/reveal";

/* --------------------------------------- 01. Sizing --------------------------------------- */

function SizingDemo() {
  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex items-start gap-6">
        <Badge size="lg">Large (32px)</Badge>
        <Badge size="lg" tone="soft">
          Large (32px)
        </Badge>
      </div>
      <div className="flex items-start gap-6">
        <Badge size="md">Medium (24px)</Badge>
        <Badge size="md" tone="soft">
          Medium (24px)
        </Badge>
      </div>
      <div className="flex items-start gap-6">
        <Badge size="sm">Small (20px)</Badge>
        <Badge size="sm" tone="soft">
          Small (20px)
        </Badge>
      </div>
    </div>
  );
}

/* -------------------------------------- 02. With Icon -------------------------------------- */

function WithIconDemo() {
  return (
    <div className="flex items-start gap-6">
      <Badge>
        <Eye />
        2.4k
      </Badge>
      <Badge tone="soft">
        <Eye />
        2.4k
      </Badge>
    </div>
  );
}

/* --------------------------------------- 03. Numeric --------------------------------------- */

function NumericDemo() {
  return (
    <div className="flex items-center gap-4">
      <Badge shape="circle" size="sm">
        12
      </Badge>
      <Badge shape="circle" size="sm" tone="soft">
        5
      </Badge>
    </div>
  );
}

/* --------------------------------- 04. Notification Dots --------------------------------- */

function NotificationDotsDemo({ dark }: { dark?: boolean }) {
  const iconClass = `size-5 ${dark ? "text-white" : "text-(--fc-body)"}`;
  return (
    <div className="flex items-start gap-8">
      <div className="relative">
        <Bell className={iconClass} aria-hidden="true" />
        <Badge dot className="absolute -top-0.5 -right-0.5 bg-[#ba1a1a]" aria-label="有新通知" />
      </div>
      <div className="relative">
        <Mail className={iconClass} aria-hidden="true" />
        <Badge dot className="absolute -top-0.5 -right-0.5 bg-[#ba1a1a]" aria-label="有新郵件" />
      </div>
    </div>
  );
}

/* ------------------------------------ 05. Semantic Indicators ------------------------------------ */

const semantics = [
  { variant: "success" as const, label: "Success" },
  { variant: "warning" as const, label: "Warning" },
  { variant: "error" as const, label: "Error" },
  { variant: "info" as const, label: "Info" },
];

function SemanticIndicatorsDemo() {
  return (
    <div className="flex flex-col items-center gap-6">
      {semantics.map((s) => (
        <div key={s.variant} className="flex items-start gap-8">
          <Badge variant={s.variant}>{s.label}</Badge>
          <Badge variant={s.variant} tone="soft">
            {s.label}
          </Badge>
        </div>
      ))}
    </div>
  );
}

/* --------------------------------------------- Page --------------------------------------------- */

export default function BadgePage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <p className="font-ui text-xs font-bold uppercase tracking-[2.4px] text-(--fc-eyebrow)">
            Components &gt; <span>Badge</span>
          </p>
          <h1 className="font-brand text-6xl font-black tracking-[2px] text-(--fc-anchor-grey)">Badge</h1>
          <p className="max-w-prose text-lg leading-[1.6] text-(--fc-body)">
            Badge用於提供即時的視覺回饋，以緊湊的背景填色膠囊形狀或小紅點形式，標示物件的數量、狀態或分類屬性，主要分為兩大應用類別：一是獨立存在且帶有文字、專門用來標示狀態或分類的獨立標籤；二是絕對定位於其他元件（如
            Icon、頭像）右上角，專門用於數字通知或輕量提示紅點的依附徽章。
          </p>
        </header>
      </Reveal>

      {/* Showcase sections */}
      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Sizing"
            code={`<Badge size="lg">Large (32px)</Badge>\n<Badge size="lg" tone="soft">Large (32px)</Badge>\n<Badge size="md">Medium (24px)</Badge>\n<Badge size="sm">Small (20px)</Badge>`}
          >
            <PreviewPanel>
              <SizingDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <SizingDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. With icon"
            code={`<Badge>\n  <Eye />\n  2.4k\n</Badge>\n<Badge tone="soft">\n  <Eye />\n  2.4k\n</Badge>`}
          >
            <PreviewPanel>
              <WithIconDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <WithIconDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="03. Numeric"
            code={`<Badge shape="circle" size="sm">12</Badge>\n<Badge shape="circle" size="sm" tone="soft">5</Badge>`}
          >
            <PreviewPanel>
              <NumericDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <NumericDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="04. Notification Dots"
            code={`<div className="relative">\n  <Bell />\n  <Badge dot className="absolute -top-0.5 -right-0.5 bg-[#ba1a1a]" />\n</div>`}
          >
            <PreviewPanel>
              <NotificationDotsDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <NotificationDotsDemo dark />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="05. Semantic Indicators"
            code={`<Badge variant="success">Success</Badge>\n<Badge variant="warning">Warning</Badge>\n<Badge variant="error">Error</Badge>\n<Badge variant="info">Info</Badge>`}
          >
            <PreviewPanel>
              <SemanticIndicatorsDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <SemanticIndicatorsDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>
    </div>
  );
}
