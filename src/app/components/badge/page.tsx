import { Bell, Eye, Mail } from "lucide-react";
import { Badge } from "@/registry/syncai/ui/badge";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* --------------------------------------- 01. Sizing --------------------------------------- */

function SizingDemo() {
  return (
    <div className="flex flex-col items-center gap-6">
      {(
        [
          ["lg", "Large"],
          ["md", "Medium"],
          ["sm", "Small"],
        ] as const
      ).map(([size, label]) => (
        <div key={size} className="flex items-start gap-6">
          <Badge size={size}>{label}</Badge>
          <Badge size={size} tone="soft">
            {label}
          </Badge>
        </div>
      ))}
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

/* --------------------------------------- 03. Rounded --------------------------------------- */

function RoundedDemo() {
  return (
    <div className="flex items-center gap-6">
      <Badge shape="rounded">v2.4.0</Badge>
      <Badge shape="rounded" tone="soft">
        v2.4.0
      </Badge>
    </div>
  );
}

/* --------------------------------------- 04. Numeric --------------------------------------- */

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

/* --------------------------------- 05. Notification Dots --------------------------------- */

function NotificationDotsDemo({ dark }: { dark?: boolean }) {
  const iconClass = `size-5 ${dark ? "text-white" : "text-(--fc-body)"}`;
  return (
    <div className="flex items-start gap-8">
      <div className="relative">
        <Bell className={iconClass} aria-hidden="true" />
        <Badge dot className="absolute -top-0.5 -right-0.5 bg-[var(--semantic-error)]" aria-label="有新通知" />
      </div>
      <div className="relative">
        <Mail className={iconClass} aria-hidden="true" />
        <Badge dot className="absolute -top-0.5 -right-0.5 bg-[var(--semantic-error)]" aria-label="有新郵件" />
      </div>
    </div>
  );
}

/* ------------------------------------ 06. Semantic Indicators ------------------------------------ */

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
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Badge</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Badge
            用於提供即時狀態提示與數量標示的緊湊型元件，主要分為兩大應用變體：一是獨立存在、帶有文字且與語意色綁定的獨立標籤，專門用於屬性分類；二是絕對定位於其他容器右上角的依附徽章，專門用於數字通知或輕量化的紅點提示，旨在引導視覺焦點而避免造成資訊干擾。
          </p>
        </header>
      </Reveal>

      {/* Showcase sections */}
      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Sizing"
            code={`<Badge size="lg">Large</Badge>\n<Badge size="lg" tone="soft">Large</Badge>\n<Badge size="md">Medium</Badge>\n<Badge size="sm">Small</Badge>`}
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
            title="03. Rounded"
            code={`<Badge shape="rounded">v2.4.0</Badge>\n<Badge shape="rounded" tone="soft">v2.4.0</Badge>`}
          >
            <PreviewPanel>
              <RoundedDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <RoundedDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="04. Numeric"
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
            title="05. Notification Dots"
            code={`<div className="relative">\n  <Bell />\n  <Badge dot className="absolute -top-0.5 -right-0.5 bg-[var(--semantic-error)]" />\n</div>`}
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
            title="06. Semantic Indicators"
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

      <Reveal>
        <PropsTable of={["Badge"]} />
      </Reveal>
    </div>
  );
}
