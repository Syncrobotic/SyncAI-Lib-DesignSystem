"use client";

import { useState } from "react";
import { Chip } from "@/registry/syncai/ui/chip";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { Reveal } from "@/components/motion/reveal";

/* --------------------------------------- 01. Sizing --------------------------------------- */

// Interactive on purpose: Chip only takes its hover/active treatment when it has an
// onClick or a selected value, so a purely decorative demo would never show the
// states the component actually has. Secondary is the variant whose selected look
// differs, so that is where the toggle reads.
const SIZES = ["lg", "md", "sm"] as const;

function SizingDemo() {
  const [selected, setSelected] = useState<Record<string, boolean>>({ "secondary-md": true });
  const toggle = (key: string) => setSelected((s) => ({ ...s, [key]: !s[key] }));

  return (
    <div className="flex flex-col items-center gap-6">
      {SIZES.map((size) => (
        <div key={size} className="flex items-center gap-6">
          <Chip size={size} onClick={() => toggle(`primary-${size}`)}>
            Chip
          </Chip>
          <Chip
            size={size}
            variant="secondary"
            selected={selected[`secondary-${size}`] ?? false}
            onClick={() => toggle(`secondary-${size}`)}
          >
            Chip
          </Chip>
        </div>
      ))}
    </div>
  );
}

/* -------------------------------------- 02. With icon -------------------------------------- */

function WithIconDemo() {
  const [primaryVisible, setPrimaryVisible] = useState(true);
  const [secondaryVisible, setSecondaryVisible] = useState(true);

  return (
    <div className="flex items-center gap-6">
      {primaryVisible && (
        <Chip onClick={() => {}} onDismiss={() => setPrimaryVisible(false)}>
          Chip
        </Chip>
      )}
      {secondaryVisible && (
        <Chip variant="secondary" onClick={() => {}} onDismiss={() => setSecondaryVisible(false)}>
          Chip
        </Chip>
      )}
      {!primaryVisible && !secondaryVisible && (
        <button
          type="button"
          onClick={() => {
            setPrimaryVisible(true);
            setSecondaryVisible(true);
          }}
          className="font-sans text-xs font-bold text-(--fc-body) underline underline-offset-2"
        >
          重置 Reset
        </button>
      )}
    </div>
  );
}

/* ---------------------------------------- 03. Color ---------------------------------------- */

function ColorDemo() {
  return (
    <div className="flex items-center gap-6">
      {(["success", "error", "info"] as const).map((variant) => (
        <Chip key={variant} variant={variant} onClick={() => {}} onDismiss={() => {}}>
          Chip
        </Chip>
      ))}
    </div>
  );
}

export default function ChipPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <p className="font-sans text-xs font-bold uppercase tracking-[2.4px] text-(--fc-eyebrow)">
            Components &gt; <span>Chip</span>
          </p>
          <h1 className="font-brand text-6xl font-black tracking-[2px] text-(--fc-anchor-grey)">Chip</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Chip
            用於將複雜、多維度的屬性資訊封裝成清晰視覺塊的實體元件，在頁面中擁有獨立的物理空間與排版層級，通常以群組形式水平排列、自動換行，可支援純靜態展示，亦可封裝高度的互動行為，用以協助使用者進行高效率的資料分類、過濾與封裝。
          </p>
        </header>
      </Reveal>

      {/* Showcase sections */}
      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Sizing"
            code={`<Chip size="lg" onClick={handle}>Chip</Chip>\n<Chip size="lg" variant="secondary" selected={on} onClick={toggle}>\n  Chip\n</Chip>`}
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
            code={`<Chip onDismiss={() => remove(id)}>Chip</Chip>\n<Chip variant="secondary" onDismiss={() => remove(id)}>Chip</Chip>`}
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
            title="03. Color"
            code={`<Chip variant="success" onDismiss={() => remove(id)}>Chip</Chip>\n<Chip variant="error" onDismiss={() => remove(id)}>Chip</Chip>\n<Chip variant="info" onDismiss={() => remove(id)}>Chip</Chip>`}
          >
            <PreviewPanel>
              <ColorDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <ColorDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>
    </div>
  );
}
