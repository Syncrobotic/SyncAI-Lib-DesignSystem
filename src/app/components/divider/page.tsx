import { Divider } from "@/registry/syncai/ui/divider";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

const weights = [
  { key: "sm" as const, label: "Small (1px)" },
  { key: "md" as const, label: "Medium (2px)" },
  { key: "lg" as const, label: "Large (4px)" },
];

function WeightLabel({ dark, children }: { dark?: boolean; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "font-ui text-[9px] tracking-[-0.45px] uppercase",
        dark ? "text-white/45" : "text-[#0b1120]/[0.58]",
      )}
    >
      {children}
    </span>
  );
}

/* --------------------------- 01. Horizontal Structural Weight --------------------------- */

function HorizontalWeightDemo({ dark }: { dark?: boolean }) {
  return (
    <div className="flex w-full flex-col items-center gap-6">
      {weights.map((w) => (
        <div key={w.key} className="flex w-full flex-col items-center gap-6">
          <WeightLabel dark={dark}>{w.label}</WeightLabel>
          <Divider weight={w.key} />
        </div>
      ))}
    </div>
  );
}

/* ---------------------------- 02. Vertical Structural Weight ---------------------------- */

function VerticalWeightDemo({ dark }: { dark?: boolean }) {
  return (
    <div className="flex items-center justify-center gap-6">
      {weights.map((w) => (
        <div key={w.key} className="flex flex-col items-center gap-6">
          <WeightLabel dark={dark}>{w.label}</WeightLabel>
          <Divider orientation="vertical" weight={w.key} className="h-[250px]" />
        </div>
      ))}
    </div>
  );
}

/* --------------------------------------------- Page --------------------------------------------- */

export default function DividerPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <p className="font-ui text-xs font-bold uppercase tracking-[2.4px] text-(--fc-eyebrow)">
            Components &gt; <span>Divider</span>
          </p>
          <h1 className="font-brand text-6xl font-black tracking-[2px] text-(--fc-anchor-grey)">Divider</h1>
          <p className="max-w-prose text-lg leading-[1.6] text-(--fc-body)">
            Divider的核心任務是在不增加視覺噪音的前提下，建立隱形的資訊秩序，透過與背景和諧呼應的弱中性色，精準梳理資訊的邊界、層級與群組關係，確保用戶在處理複雜數據時能維持流暢的閱讀動線。
          </p>
        </header>
      </Reveal>

      {/* Showcase sections */}
      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Horizontal Structural Weight"
            code={`<Divider weight="sm" />\n<Divider weight="md" />\n<Divider weight="lg" />`}
          >
            <PreviewPanel>
              <HorizontalWeightDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <HorizontalWeightDemo dark />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Vertical Structural Weight"
            code={`<Divider orientation="vertical" weight="sm" />\n<Divider orientation="vertical" weight="md" />\n<Divider orientation="vertical" weight="lg" />`}
          >
            <PreviewPanel>
              <VerticalWeightDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <VerticalWeightDemo dark />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>
    </div>
  );
}
