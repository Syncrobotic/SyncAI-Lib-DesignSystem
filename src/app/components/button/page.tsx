import { Rocket, Sparkle } from "lucide-react";
import { Button } from "@/registry/syncai/ui/button";
import { Segmented } from "@/registry/syncai/ui/segmented";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { Reveal } from "@/components/motion/reveal";

const brandTabs = [
  { label: "SYNCROBOTIC", active: true },
  { label: "ORBIE", active: false },
  { label: "LOCALMIND", active: false },
];

const sizes = [
  { size: "lg" as const, label: "Large Button" },
  { size: "default" as const, label: "Medium Button" },
  { size: "sm" as const, label: "Small Button" },
];

function CompositionRow({ dark }: { dark?: boolean }) {
  const captionClass = dark ? "text-white/45" : "text-[#0b1120]/58";
  return (
    <div className="flex flex-wrap items-center justify-center gap-10">
      <div className="flex flex-col items-center gap-2">
        <Button size="icon" aria-label="Icon only">
          <Sparkle aria-hidden="true" />
        </Button>
        <span className={`font-sans text-[9px] tracking-[-0.45px] uppercase ${captionClass}`}>Icon Only</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <Button>
          <Rocket aria-hidden="true" />
          With Icon
        </Button>
        <span className={`font-sans text-[9px] tracking-[-0.45px] uppercase ${captionClass}`}>Dual Affordance</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <Button loading>Loading</Button>
        <span className={`font-sans text-[9px] tracking-[-0.45px] uppercase ${captionClass}`}>Spinner Overlay</span>
      </div>
    </div>
  );
}

const billingPeriods = [
  { value: "monthly", label: "Monthly" },
  { value: "quarterly", label: "Quarterly" },
  { value: "yearly", label: "Yearly" },
];

export default function ButtonPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <p className="font-sans text-xs font-bold uppercase tracking-[2.4px] text-(--fc-eyebrow)">
            Components &gt; <span>Button</span>
          </p>
          <h1 className="font-brand text-6xl font-black tracking-[2px] text-(--fc-anchor-grey)">Button</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Button
            是介面中承載使用者意志與觸發行為最核心的互動基礎，設計核心在於明確的意圖傳達與紮實的物理回饋，透過精密定義的色彩對比、空間高度、微互動曲線與禁用狀態，確保使用者在執行任何關鍵任務時，皆能獲得高度確定的操作反饋與流暢感。
          </p>
        </header>
      </Reveal>

      {/* Hero */}
      <section className="grid w-full grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="dark relative flex h-[276px] flex-col items-center justify-center gap-4 overflow-hidden rounded-[24px] bg-(--neutral-900) lg:col-span-7">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-60"
            style={{ background: "radial-gradient(circle at 30% 20%, rgba(83,71,168,0.25) 0%, transparent 60%)" }}
          />
          {/* Colour for the glass to bleed, under the lattice. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage: [
                "radial-gradient(circle at 74% 76%, rgba(104,89,211,0.38) 0%, transparent 45%)",
                "radial-gradient(circle at 10% 86%, rgba(241,223,255,0.12) 0%, transparent 38%)",
                "radial-gradient(circle at 88% 16%, rgba(0,163,255,0.12) 0%, transparent 40%)",
              ].join(", "),
            }}
          />
          {/* Diamond lattice on a 24px period, two perpendicular sets. The thick
              lines stay solid so the diamonds keep reading as a grid; only the thin
              lines are dashed, which is the detail that dissolves first behind the
              glass. Dashing both sets breaks the crossings and the pattern collapses
              into a field of hook shapes instead of a lattice. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage: [
                "repeating-linear-gradient(135deg, rgba(255,255,255,0.12) 0 2px, transparent 2px 24px)",
                "repeating-linear-gradient(45deg, rgba(255,255,255,0.12) 0 2px, transparent 2px 24px)",
              ].join(", "),
            }}
          />
          {/* The thin set, offset half a period and dashed. A repeating-linear-gradient
              can only alternate across the stripe, so the dashes come from a second
              gradient used as a mask running perpendicular — one layer per direction,
              since each needs its own. Both gradients are continuous, so unlike a
              tiled SVG there are no seams to align. */}
          {[135, 45].map((angle) => (
            <div
              key={angle}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                backgroundImage: `repeating-linear-gradient(${angle}deg, transparent 0 12px, rgba(255,255,255,0.07) 12px 13px, transparent 13px 24px)`,
                WebkitMaskImage: `repeating-linear-gradient(${angle - 90}deg, #000 0 8px, transparent 8px 14px)`,
                maskImage: `repeating-linear-gradient(${angle - 90}deg, #000 0 8px, transparent 8px 14px)`,
              }}
            />
          ))}
          <Button size="lg" className="relative w-full max-w-[286px]">
            Execute Primary Flux
          </Button>
          <Button variant="secondary" size="lg" className="relative w-full max-w-[286px]">
            Secondary Surface
          </Button>
        </div>
        <div className="flex h-[276px] flex-col justify-center gap-2 rounded-[24px] bg-[#ebeaf2] p-12 lg:col-span-5">
          <h4 className="font-sans text-lg font-bold text-(--fc-heading-strong)">Viscous Interaction</h4>
          <p className="font-sans text-sm leading-[1.625] text-(--neutral-500)">
            懸停效果模擬液體受引力影響的微幅拉伸。Secondary 採用玻璃磨砂質感，模擬半透明液膜的邊緣折射。
          </p>
        </div>
      </section>

      {/* Brand switcher */}
      <div className="inline-flex w-fit items-start rounded-[8px] border border-(--neutral-200) bg-(--neutral-100) p-[5px]">
        {brandTabs.map((tab) => (
          <span
            key={tab.label}
            className={`rounded-[4px] px-6 py-2 font-sans text-xs font-bold tracking-[1.2px] uppercase ${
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
              <Button variant="secondary" size="lg">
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
              <Button variant="ghost" size="lg">
                Ghost Flux
              </Button>
            </PreviewPanel>
            <PreviewPanel dark>
              <Button variant="ghost" size="lg">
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
            title="07. Segmented"
            code={`<Segmented\n  aria-label="Billing period"\n  options={[\n    { value: "monthly", label: "Monthly" },\n    { value: "quarterly", label: "Quarterly" },\n    { value: "yearly", label: "Yearly" },\n  ]}\n/>`}
          >
            <PreviewPanel className="sm:col-span-1">
              <Segmented options={billingPeriods} aria-label="Billing period" />
            </PreviewPanel>
            <PreviewPanel dark className="sm:col-span-1">
              <Segmented options={billingPeriods} aria-label="Billing period" />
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
                <Button key={s.size} size={s.size}>
                  {s.label}
                </Button>
              ))}
            </PreviewPanel>
            <PreviewPanel dark className="flex-col gap-10">
              {sizes.map((s) => (
                <Button key={s.size} size={s.size}>
                  {s.label}
                </Button>
              ))}
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>
    </div>
  );
}
