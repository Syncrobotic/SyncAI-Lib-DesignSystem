import { Rocket, Sparkle } from "lucide-react";
import { Button } from "@/registry/syncai/ui/button";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { Reveal } from "@/components/motion/reveal";

const brandTabs = [
  { label: "SYNCROBOTIC", active: true },
  { label: "ORBIE", active: false },
  { label: "LOCALMIND", active: false },
];

const sizes = [
  { size: "lg" as const, label: "Large Button", caption: "LG: HEIGHT 48PX / FONT 16PX / PADDING 24PX" },
  { size: "default" as const, label: "Medium Button", caption: "MD (DEFAULT): HEIGHT 40PX / FONT 14PX / PADDING 20PX" },
  { size: "sm" as const, label: "Small Button", caption: "SM: HEIGHT 32PX / FONT 12PX / PADDING 20PX" },
];

function CompositionRow({ dark }: { dark?: boolean }) {
  const captionClass = dark ? "text-white/45" : "text-[#0b1120]/58";
  return (
    <div className="flex flex-wrap items-center justify-center gap-10">
      <div className="flex flex-col items-center gap-2">
        <Button size="icon" aria-label="Icon only">
          <Sparkle aria-hidden="true" />
        </Button>
        <span className={`font-ui text-[9px] tracking-[-0.45px] uppercase ${captionClass}`}>Icon Only</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <Button>
          <Rocket aria-hidden="true" />
          With Icon
        </Button>
        <span className={`font-ui text-[9px] tracking-[-0.45px] uppercase ${captionClass}`}>Dual Affordance</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <Button loading>Loading</Button>
        <span className={`font-ui text-[9px] tracking-[-0.45px] uppercase ${captionClass}`}>Spinner Overlay</span>
      </div>
    </div>
  );
}

function SegmentedDemo({ dark }: { dark?: boolean }) {
  return (
    <div
      className={`inline-flex items-center gap-1 rounded-[8px] border p-[5px] ${
        dark ? "border-white/5 bg-black/40" : "border-(--neutral-200) bg-(--neutral-100)"
      }`}
    >
      <Button size="sm" className="rounded-[6px]">
        Monthly
      </Button>
      <Button size="sm" variant="ghost" className="rounded-[6px]">
        Quarterly
      </Button>
      <Button size="sm" variant="ghost" className="rounded-[6px]">
        Yearly
      </Button>
    </div>
  );
}

export default function ButtonPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <p className="font-ui text-xs font-bold uppercase tracking-[2.4px] text-(--fc-eyebrow)">
            Components &gt; <span>Button</span>
          </p>
          <h1 className="font-brand text-6xl font-black tracking-[2px] text-(--fc-anchor-grey)">Button</h1>
          <p className="max-w-prose text-lg leading-[1.6] text-(--fc-body)">
            按鈕是介面中最重要的互動基礎，在 SyncAI
            系統中，按鈕的設計核心在於明確的意圖傳達與紮實的物理回饋，透過精密定義的色彩對比、空間高度與互動曲線，確保使用者在執行關鍵任務時，能獲得高度確定的操作感。
          </p>
        </header>
      </Reveal>

      {/* Hero */}
      <section className="grid w-full grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="relative flex h-[276px] flex-col items-center justify-center gap-4 overflow-hidden rounded-[24px] bg-(--neutral-900) lg:col-span-7">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-60"
            style={{ background: "radial-gradient(circle at 30% 20%, rgba(83,71,168,0.25) 0%, transparent 60%)" }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                "repeating-linear-gradient(135deg, rgba(255,255,255,0.02) 0 1px, transparent 1px 24px), radial-gradient(circle at 70% 80%, rgba(255,255,255,0.02), transparent 40%)",
              mixBlendMode: "overlay",
              opacity: 0.8,
            }}
          />
          <Button size="lg" className="relative w-full max-w-[286px]">
            Execute Primary Flux
          </Button>
          <Button variant="secondary" size="lg" className="relative w-full max-w-[286px] text-white/90">
            Secondary Surface
          </Button>
        </div>
        <div className="flex h-[276px] flex-col justify-center gap-2 rounded-[24px] bg-[#ebeaf2] p-12 lg:col-span-5">
          <h4 className="font-ui text-lg font-bold text-(--fc-heading-strong)">Viscous Interaction</h4>
          <p className="font-ui text-sm leading-[1.625] text-(--neutral-500)">
            懸停效果模擬液體受引力影響的微幅拉伸。Secondary 採用玻璃磨砂質感，模擬半透明液膜的邊緣折射。
          </p>
        </div>
      </section>

      {/* Brand switcher */}
      <div className="inline-flex w-fit items-start rounded-[8px] border border-(--neutral-200) bg-(--neutral-100) p-[5px]">
        {brandTabs.map((tab) => (
          <span
            key={tab.label}
            className={`rounded-[4px] px-6 py-2 font-ui text-xs font-bold tracking-[1.2px] uppercase ${
              tab.active
                ? "border-b-2 border-(--fc-eyebrow) bg-primary/10 text-(--fc-eyebrow)"
                : "text-(--neutral-400)"
            }`}
          >
            {tab.label}
          </span>
        ))}
      </div>

      {/* Showcase sections */}
      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection title="01. Primary (Default)" code={'<Button>Primary Flux</Button>'}>
            <PreviewPanel>
              <Button size="lg">Primary Flux</Button>
            </PreviewPanel>
            <PreviewPanel dark>
              <Button size="lg">Primary Flux</Button>
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection title="02. Secondary" code={'<Button variant="secondary">Secondary Flux</Button>'}>
            <PreviewPanel>
              <Button variant="secondaryLight" size="lg">
                Secondary Flux
              </Button>
            </PreviewPanel>
            <PreviewPanel dark>
              <Button variant="secondary" size="lg">
                Secondary Flux
              </Button>
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection title="03. Ghost" code={'<Button variant="ghost">Ghost Flux</Button>'}>
            <PreviewPanel>
              <Button variant="ghost" size="lg" className="text-primary">
                Ghost Flux
              </Button>
            </PreviewPanel>
            <PreviewPanel dark>
              <Button variant="ghost" size="lg" className="text-white">
                Ghost Flux
              </Button>
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection title="04. Destructive" code={'<Button variant="destructive">Destructive Flux</Button>'}>
            <PreviewPanel>
              <Button variant="destructive" size="lg">
                Destructive Flux
              </Button>
            </PreviewPanel>
            <PreviewPanel dark>
              <Button variant="destructive" size="lg">
                Destructive Flux
              </Button>
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection title="05. Link Interaction" code={'<Button variant="link">Link Interaction</Button>'}>
            <PreviewPanel>
              <Button variant="link">Link Interaction</Button>
            </PreviewPanel>
            <PreviewPanel dark>
              <Button variant="link">Link Interaction</Button>
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="06. Composition"
            code={`<Button size="icon" aria-label="Icon only"><Sparkle /></Button>\n<Button><Rocket /> With Icon</Button>\n<Button loading>Loading</Button>`}
          >
            <PreviewPanel>
              <CompositionRow />
            </PreviewPanel>
            <PreviewPanel dark>
              <CompositionRow dark />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="07. Layout (Segmented)"
            code={`<div className="inline-flex gap-1 rounded-lg border p-1">\n  <Button size="sm">Monthly</Button>\n  <Button size="sm" variant="ghost">Quarterly</Button>\n  <Button size="sm" variant="ghost">Yearly</Button>\n</div>`}
          >
            <PreviewPanel className="sm:col-span-1">
              <SegmentedDemo />
            </PreviewPanel>
            <PreviewPanel dark className="sm:col-span-1">
              <SegmentedDemo dark />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="08. Sizing"
            code={`<Button size="lg">Large Button</Button>\n<Button>Medium Button</Button>\n<Button size="sm">Small Button</Button>`}
          >
            <PreviewPanel className="flex-col gap-10">
              {sizes.map((s) => (
                <div key={s.size} className="flex w-full flex-col items-center gap-2">
                  <Button size={s.size}>{s.label}</Button>
                  <span className="font-ui text-[9px] tracking-[-0.45px] text-[#0b1120]/58 uppercase">
                    {s.caption}
                  </span>
                </div>
              ))}
            </PreviewPanel>
            <PreviewPanel dark className="flex-col gap-10">
              {sizes.map((s) => (
                <div key={s.size} className="flex w-full flex-col items-center gap-2">
                  <Button size={s.size}>{s.label}</Button>
                  <span className="font-ui text-[9px] tracking-[-0.45px] text-white/45 uppercase">{s.caption}</span>
                </div>
              ))}
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>
    </div>
  );
}
