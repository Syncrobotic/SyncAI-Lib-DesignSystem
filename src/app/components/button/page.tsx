import { Rocket, Sparkle } from "lucide-react";
import { Button } from "@/registry/syncai/ui/button";
import { Segmented } from "@/registry/syncai/ui/segmented";
import { BrandScope } from "@/components/components/brand-tabs";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

const sizes = [
  { size: "lg" as const, label: "Large Button" },
  { size: "default" as const, label: "Medium Button" },
  { size: "sm" as const, label: "Small Button" },
];

function CompositionRow({ dark }: { dark?: boolean }) {
  const captionClass = dark ? "text-white/45" : "text-[var(--neutral-900)]/58";
  return (
    <div className="flex flex-wrap items-center justify-center gap-10">
      <div className="flex flex-col items-center gap-2">
        <Button size="icon" aria-label="Icon only">
          <Sparkle aria-hidden="true" />
        </Button>
        <span className={`font-sans text-[10px] tracking-[-0.45px] ${captionClass}`}>Icon Only</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <Button>
          <Rocket aria-hidden="true" />
          With Icon
        </Button>
        <span className={`font-sans text-[10px] tracking-[-0.45px] ${captionClass}`}>Dual Affordance</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <Button loading>Loading</Button>
        <span className={`font-sans text-[10px] tracking-[-0.45px] ${captionClass}`}>Spinner Overlay</span>
      </div>
    </div>
  );
}

// Wave texture for the hero's dark panel; see the note at its usage below.
// The thick crest is solid and the thin one dashed, so weight and continuity
// both separate them.
// The two run in phase rather than mirrored: parallel curves stay exactly 20px
// apart at every x, so the amplitude can be deep without the rows pinching
// together where a crest meets a trough.
const waveTexture = (() => {
  const svg =
    "<svg xmlns='http://www.w3.org/2000/svg' width='80' height='40' viewBox='0 0 80 40'>" +
    "<g fill='none' stroke-linecap='round'>" +
    "<path d='M0 10 q20 -18 40 0 t40 0' stroke='rgba(255,255,255,0.16)' stroke-width='1.7'/>" +
    "<path d='M0 30 q20 -18 40 0 t40 0' stroke='rgba(255,255,255,0.09)' stroke-width='0.7' stroke-dasharray='7 6'/>" +
    "</g></svg>";
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
})();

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
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Button</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Button
            是介面中承載使用者意志與觸發行為最核心的互動基礎，設計核心在於明確的意圖傳達與紮實的物理回饋，透過精密定義的色彩對比、空間高度、微互動曲線與禁用狀態，確保使用者在執行任何關鍵任務時，皆能獲得高度確定的操作反饋與流暢感。
          </p>
        </header>
      </Reveal>

      {/* Hero */}
      <section className="grid w-full grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="dark relative flex h-[276px] flex-col items-center justify-center gap-4 overflow-hidden rounded-xl bg-(--neutral-900) lg:col-span-7">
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
          {/* Frosted texture behind the glass button. A wave tile rather than the
              old straight lattice: two crests per tile in opposite phase, the upper
              solid and the lower dashed, which keeps the thick/thin alternation the
              lattice had. The tile is 80x40 with crests at y=10 and y=30, so the
              lines sit 20px apart at every point, since both run in phase. Each path
              leaves the tile edge on the tangent it entered with, so the repeat has
              no visible seam. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{ backgroundImage: waveTexture }}
          />
          <Button size="lg" className="relative w-full max-w-[286px]">
            Execute Primary Flux
          </Button>
          <Button variant="secondary" size="lg" className="relative w-full max-w-[286px]">
            Secondary Surface
          </Button>
        </div>
        <div className="flex h-[276px] flex-col justify-center gap-2 rounded-xl bg-[var(--fc-stage)] p-12 lg:col-span-5">
          <h4 className="font-sans text-lg font-bold text-(--fc-heading-strong)">Viscous Interaction</h4>
          <p className="font-sans text-sm leading-[1.625] text-(--fc-body)">
            懸停效果模擬液體受引力影響的微幅拉伸。Secondary 採用玻璃磨砂質感，模擬半透明液膜的邊緣折射。
          </p>
        </div>
      </section>

      {/* Brand switcher + the previews it re-themes */}
      <BrandScope>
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
              code={`<Segmented\n  aria-label="Billing period"\n  options={[\n    { value: "monthly", label: "Monthly" },\n    { value: "quarterly", label: "Quarterly" },\n    { value: "yearly", label: "Yearly" },\n  ]}\n/>\n\n{/* Fill: the track takes the container's width, segments split it evenly */}\n<Segmented width="fill" options={...} aria-label="Billing period" />`}
            >
              <PreviewPanel className="sm:col-span-1">
                <div className="flex w-full max-w-sm flex-col items-center gap-4">
                  <Segmented options={billingPeriods} aria-label="Billing period" />
                  <Segmented width="fill" options={billingPeriods} aria-label="Billing period, fill" />
                </div>
              </PreviewPanel>
              <PreviewPanel dark className="sm:col-span-1">
                <div className="flex w-full max-w-sm flex-col items-center gap-4">
                  <Segmented options={billingPeriods} aria-label="Billing period" />
                  <Segmented width="fill" options={billingPeriods} aria-label="Billing period, fill" />
                </div>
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
      </BrandScope>

      <Reveal>
        <PropsTable of={["Button"]} />
      </Reveal>
    </div>
  );
}
