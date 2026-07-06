import { Boxes, Layers, Palette, Ruler, Type } from "lucide-react";
import { SiteShell } from "@/components/site-shell";

const neutrals = [
  { step: "50", hex: "#f8fafc" },
  { step: "100", hex: "#f1f5f9" },
  { step: "200", hex: "#e2e8f0" },
  { step: "300", hex: "#cbd5e1" },
  { step: "400", hex: "#94a3b8" },
  { step: "500", hex: "#64748b" },
  { step: "600", hex: "#334155" },
  { step: "700", hex: "#1e293b" },
  { step: "800", hex: "#151d2e" },
  { step: "900", hex: "#0b1120" },
];

const brand = [
  { name: "Primary", role: "Syncrobotic", cls: "bg-primary", hex: "#5347a8" },
  { name: "Orbie", role: "Brand", cls: "bg-brand-orbie", hex: "#0047c7" },
  { name: "LocalMind", role: "Brand", cls: "bg-brand-localmind", hex: "#5662d0" },
  { name: "Success", role: "Semantic", cls: "bg-success", hex: "#4f805c" },
  { name: "Warning", role: "Semantic", cls: "bg-warning", hex: "#d4a520" },
  { name: "Destructive", role: "Semantic", cls: "bg-destructive", hex: "#af5a5a" },
  { name: "Info", role: "Semantic", cls: "bg-info", hex: "#5676ab" },
];

const typeScale = [
  { label: "Display", meta: "Smooch Sans · 60px / 900", cls: "font-brand text-6xl font-black leading-none", sample: "Sync" },
  { label: "Heading", meta: "Roboto · 24px / 700", cls: "text-2xl font-bold", sample: "The quick brown fox" },
  { label: "Body", meta: "Roboto · 16px / 400", cls: "text-base", sample: "The quick brown fox jumps over the lazy dog." },
  { label: "Label", meta: "Roboto · 10px / 700", cls: "text-xs font-bold uppercase tracking-wider", sample: "Overline label" },
];

const radii = [
  { name: "sm", meta: "8px", cls: "rounded-sm" },
  { name: "md", meta: "12px", cls: "rounded-md" },
  { name: "lg", meta: "24px", cls: "rounded-lg" },
  { name: "full", meta: "9999px", cls: "rounded-full" },
];

const shadows = [
  { name: "e1", meta: "Resting", cls: "shadow-e1" },
  { name: "e2", meta: "Raised", cls: "shadow-e2" },
  { name: "e3", meta: "Overlay", cls: "shadow-e3" },
  { name: "emax", meta: "Modal", cls: "shadow-emax" },
];

function SectionHeader({
  icon: Icon,
  eyebrow,
  title,
  desc,
}: {
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  eyebrow: string;
  title: string;
  desc: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary">
        <Icon className="size-3.5" aria-hidden={true} />
        {eyebrow}
      </span>
      <h2 className="font-brand text-3xl font-black tracking-wide">{title}</h2>
      <p className="max-w-prose text-sm text-muted-foreground">{desc}</p>
    </div>
  );
}

export default function FoundationsPage() {
  return (
    <SiteShell>
      <header className="border-b pb-8">
        <span className="text-xs font-bold uppercase tracking-wider text-primary">Design</span>
        <h1 className="mt-2 font-brand text-5xl font-black tracking-wide">Foundations</h1>
        <p className="mt-3 max-w-prose text-lg text-muted-foreground">
          The visual primitives behind every SyncAI component — color, type, radius and elevation,
          synced from Figma and exposed as design tokens.
        </p>
      </header>

      {/* Typography */}
      <section className="mt-14">
        <SectionHeader
          icon={Type}
          eyebrow="Type"
          title="Typography"
          desc="Smooch Sans anchors display moments; Roboto carries every interface text."
        />
        <div className="mt-6 divide-y overflow-hidden rounded-lg border bg-card shadow-e1">
          {typeScale.map((t) => (
            <div key={t.label} className="flex flex-col gap-2 px-6 py-5 sm:flex-row sm:items-baseline sm:gap-6">
              <div className="w-40 shrink-0">
                <p className="text-sm font-medium">{t.label}</p>
                <p className="text-xs text-muted-foreground">{t.meta}</p>
              </div>
              <p className={`min-w-0 truncate ${t.cls}`}>{t.sample}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Neutral scale */}
      <section className="mt-14">
        <SectionHeader
          icon={Palette}
          eyebrow="Color"
          title="Neutral scale"
          desc="A ten-step slate ramp powering surfaces, borders and text in both themes."
        />
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {neutrals.map((n) => (
            <div
              key={n.step}
              className="overflow-hidden rounded-lg border bg-card shadow-e1 transition-shadow hover:shadow-e2"
            >
              <div className="h-16 w-full" style={{ background: `var(--neutral-${n.step})` }} />
              <div className="flex items-center justify-between px-3 py-2">
                <span className="text-sm font-medium">{n.step}</span>
                <span className="font-mono text-xs uppercase text-muted-foreground">{n.hex}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Brand & semantic */}
      <section className="mt-14">
        <SectionHeader
          icon={Palette}
          eyebrow="Color"
          title="Brand & semantic"
          desc="Product brand hues and status colors mapped to meaningful semantic tokens."
        />
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {brand.map((b) => (
            <div
              key={b.name}
              className="overflow-hidden rounded-lg border bg-card shadow-e1 transition-shadow hover:shadow-e2"
            >
              <div className={`h-20 w-full ${b.cls}`} />
              <div className="flex items-center justify-between px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{b.name}</p>
                  <p className="text-xs text-muted-foreground">{b.role}</p>
                </div>
                <span className="font-mono text-xs uppercase text-muted-foreground">{b.hex}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Radius */}
      <section className="mt-14">
        <SectionHeader
          icon={Ruler}
          eyebrow="Shape"
          title="Radius"
          desc="A consistent corner-rounding scale from subtle cards to fully pill-shaped controls."
        />
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {radii.map((r) => (
            <div
              key={r.name}
              className="flex flex-col items-center gap-4 rounded-lg border bg-card p-6 shadow-e1"
            >
              <div className={`size-20 border-2 border-primary/40 bg-primary/10 ${r.cls}`} />
              <div className="text-center">
                <p className="text-sm font-medium">{r.name}</p>
                <p className="text-xs text-muted-foreground">{r.meta}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Elevation */}
      <section className="mt-14 mb-6">
        <SectionHeader
          icon={Layers}
          eyebrow="Depth"
          title="Elevation"
          desc="Two-layer shadows create a clear hierarchy from resting surfaces to modals."
        />
        <div className="mt-6 grid grid-cols-2 gap-4 rounded-lg border bg-muted/30 p-6 sm:grid-cols-4">
          {shadows.map((s) => (
            <div key={s.name} className="flex flex-col items-center gap-4">
              <div className={`size-20 rounded-md border bg-card ${s.cls}`} />
              <div className="text-center">
                <p className="text-sm font-medium">{s.name}</p>
                <p className="text-xs text-muted-foreground">{s.meta}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <p className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
        <Boxes className="size-4" aria-hidden="true" />
        All values are exposed as CSS custom properties and Tailwind utilities.
      </p>
    </SiteShell>
  );
}
