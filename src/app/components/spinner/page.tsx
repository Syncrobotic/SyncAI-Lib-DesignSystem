import { Spinner, LoadingOverlay } from "@/registry/syncai/ui/spinner";
import { Button } from "@/registry/syncai/ui/button";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { Reveal } from "@/components/motion/reveal";

/* ----------------------------------------- 01. Sizes ----------------------------------------- */

const sizes = [
  { size: "xs" as const, label: "XS · 14px" },
  { size: "sm" as const, label: "SM · 18px" },
  { size: "md" as const, label: "MD · 24px" },
  { size: "lg" as const, label: "LG · 32px" },
  { size: "xl" as const, label: "XL · 48px" },
];

function SizesDemo({ dark }: { dark?: boolean }) {
  return (
    <div className="flex w-full flex-wrap items-end justify-center gap-8">
      {sizes.map((s) => (
        <div key={s.size} className="flex flex-col items-center gap-3">
          <Spinner size={s.size} />
          <span
            className={`font-sans text-[9px] tracking-[-0.45px] uppercase ${dark ? "text-white/45" : "text-[#0b1120]/58"}`}
          >
            {s.label}
          </span>
        </div>
      ))}
    </div>
  );
}

/* ----------------------------------------- 02. Colors ----------------------------------------- */

const tones = [
  { tone: "primary" as const, label: "Primary" },
  { tone: "muted" as const, label: "Muted" },
  { tone: "success" as const, label: "Success" },
  { tone: "warning" as const, label: "Warning" },
  { tone: "error" as const, label: "Error" },
  { tone: "info" as const, label: "Info" },
];

function ColorsDemo({ dark }: { dark?: boolean }) {
  return (
    <div className="flex w-full flex-wrap items-start justify-center gap-6">
      {tones.map((t) => (
        <div key={t.tone} className="flex flex-col items-center gap-3">
          <Spinner tone={t.tone} size="lg" />
          <span
            className={`font-sans text-[9px] tracking-[-0.45px] uppercase ${dark ? "text-white/45" : "text-[#0b1120]/58"}`}
          >
            {t.label}
          </span>
        </div>
      ))}
      <div className="flex flex-col items-center gap-3">
        <div className="flex size-12 items-center justify-center rounded-full bg-primary">
          <Spinner tone="on-brand" size="md" />
        </div>
        <span
          className={`font-sans text-[9px] tracking-[-0.45px] uppercase ${dark ? "text-white/45" : "text-[#0b1120]/58"}`}
        >
          On-brand
        </span>
      </div>
    </div>
  );
}

/* --------------------------------------- 03. With Label --------------------------------------- */

function WithLabelDemo() {
  return (
    <div className="flex flex-col items-start gap-6">
      <Spinner size="md" label="Uploading files…" />
      <Spinner size="sm" tone="muted" label="Syncing changes…" />
    </div>
  );
}

/* ---------------------------------------- 04. In Button ---------------------------------------- */

function InButtonDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-6">
      <Button loading>Saving</Button>
      <Button variant="secondary" loading>
        Processing
      </Button>
      <Button variant="secondary" disabled aria-busy={true}>
        <Spinner size="xs" tone="current" />
        Manual composition
      </Button>
    </div>
  );
}

/* ------------------------------------- 05. Loading Overlay ------------------------------------- */

function LoadingOverlayDemo({ dark }: { dark?: boolean }) {
  return (
    <LoadingOverlay label="Loading" className="w-64">
      <div
        className={`flex w-64 flex-col gap-3 rounded-xl border p-5 ${
          dark ? "border-white/10 bg-white/5" : "border-(--neutral-200) bg-white"
        }`}
      >
        <div className={`h-3 w-24 rounded ${dark ? "bg-white/15" : "bg-(--neutral-200)"}`} />
        <div className={`h-2 w-full rounded ${dark ? "bg-white/10" : "bg-(--neutral-100)"}`} />
        <div className={`h-2 w-5/6 rounded ${dark ? "bg-white/10" : "bg-(--neutral-100)"}`} />
        <div className={`mt-2 h-8 w-28 rounded-md ${dark ? "bg-white/15" : "bg-(--neutral-200)"}`} />
      </div>
    </LoadingOverlay>
  );
}

/* --------------------------------------------- Page --------------------------------------------- */

export default function SpinnerPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <p className="font-sans text-xs font-bold uppercase tracking-[2.4px] text-(--fc-eyebrow)">
            Components &gt; <span>Spinner</span>
          </p>
          <h1 className="font-brand text-6xl font-black tracking-[2px] text-(--fc-anchor-grey)">Spinner</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Spinner
            用於表示一段不確定時長的載入或處理狀態，以簡潔的環形筆觸持續旋轉，替使用者建立「系統正在運作」的即時回饋。相較於
            Progress 著重呈現明確的完成百分比，Spinner
            聚焦於行內文字、按鈕內部或區塊覆蓋層等空間有限的情境，並可透過尺寸、色調與文字標籤自由組合。
          </p>
        </header>
      </Reveal>

      {/* Showcase sections */}
      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Sizes"
            code={`<Spinner size="xs" />\n<Spinner size="sm" />\n<Spinner size="md" />\n<Spinner size="lg" />\n<Spinner size="xl" />`}
          >
            <PreviewPanel>
              <SizesDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <SizesDemo dark />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Colors"
            code={`<Spinner tone="primary" />\n<Spinner tone="muted" />\n<Spinner tone="success" />\n<Spinner tone="warning" />\n<Spinner tone="error" />\n<Spinner tone="info" />\n<Spinner tone="on-brand" />`}
          >
            <PreviewPanel>
              <ColorsDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <ColorsDemo dark />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="03. With Label"
            code={`<Spinner label="Uploading files…" />\n<Spinner size="sm" tone="muted" label="Syncing changes…" />`}
          >
            <PreviewPanel>
              <WithLabelDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <WithLabelDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="04. In Button"
            code={`<Button loading>Saving</Button>\n<Button variant="secondary" loading>Processing</Button>\n<Button variant="secondary" disabled>\n  <Spinner size="xs" tone="current" />\n  Manual composition\n</Button>`}
          >
            <PreviewPanel>
              <InButtonDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <InButtonDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="05. Loading Overlay"
            code={`<LoadingOverlay label="Loading">\n  <Card>...</Card>\n</LoadingOverlay>`}
          >
            <PreviewPanel>
              <LoadingOverlayDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <LoadingOverlayDemo dark />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>
    </div>
  );
}
