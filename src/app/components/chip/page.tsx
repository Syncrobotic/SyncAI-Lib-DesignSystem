"use client";

import { useState } from "react";
import { Chip } from "@/registry/syncai/ui/chip";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { Reveal } from "@/components/motion/reveal";

/* --------------------------------------- 01. Sizing --------------------------------------- */

function SizingDemo() {
  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex items-center gap-6">
        <Chip size="lg">Chip</Chip>
        <Chip size="lg" variant="secondary">
          Chip
        </Chip>
      </div>
      <div className="flex items-center gap-6">
        <Chip size="md">Chip</Chip>
        <Chip size="md" variant="secondary">
          Chip
        </Chip>
      </div>
      <div className="flex items-center gap-6">
        <Chip size="sm">Chip</Chip>
        <Chip size="sm" variant="secondary">
          Chip
        </Chip>
      </div>
    </div>
  );
}

/* -------------------------------------- 02. With icon -------------------------------------- */

function WithIconDemo() {
  const [primaryVisible, setPrimaryVisible] = useState(true);
  const [secondaryVisible, setSecondaryVisible] = useState(true);

  return (
    <div className="flex items-center gap-6">
      {primaryVisible && <Chip onDismiss={() => setPrimaryVisible(false)}>Chip</Chip>}
      {secondaryVisible && (
        <Chip variant="secondary" onDismiss={() => setSecondaryVisible(false)}>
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
          className="font-ui text-xs font-bold text-(--fc-body) underline underline-offset-2"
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
      <Chip variant="success" onDismiss={() => {}}>
        Chip
      </Chip>
      <Chip variant="error" onDismiss={() => {}}>
        Chip
      </Chip>
      <Chip variant="info" onDismiss={() => {}}>
        Chip
      </Chip>
    </div>
  );
}

/* ------------------------------------- 04. Selectable -------------------------------------- */

function SelectableDemo() {
  const [selected, setSelected] = useState<Record<string, boolean>>({
    all: true,
    tokens: false,
    layout: false,
  });

  return (
    <div className="flex items-center gap-6">
      {(["all", "tokens", "layout"] as const).map((key) => (
        <Chip
          key={key}
          variant="secondary"
          selected={selected[key]}
          onClick={() => setSelected((prev) => ({ ...prev, [key]: !prev[key] }))}
        >
          {key === "all" ? "全部" : key === "tokens" ? "Tokens" : "Layout"}
        </Chip>
      ))}
    </div>
  );
}

/* ------------------------------------- 05. Disabled ----------------------------------------- */

function DisabledDemo() {
  return (
    <div className="flex items-center gap-6">
      <Chip disabled>Chip</Chip>
      <Chip variant="secondary" disabled onDismiss={() => {}}>
        Chip
      </Chip>
      <Chip variant="secondary" selected disabled onClick={() => {}}>
        Chip
      </Chip>
    </div>
  );
}

/* --------------------------------------------- Page --------------------------------------------- */

export default function ChipPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <p className="font-ui text-xs font-bold uppercase tracking-[2.4px] text-(--fc-eyebrow)">
            Components &gt; <span>Chip</span>
          </p>
          <h1 className="font-brand text-6xl font-black tracking-[2px] text-(--fc-anchor-grey)">Chip</h1>
          <p className="max-w-prose text-lg leading-[1.6] text-(--fc-body)">
            Chip用於將複雜的資訊封裝成清晰的視覺區塊，在頁面中是一個獨立存在的實體個體，擁有屬於自己的物理空間與排版層級，通常以群組形式水平排列、自動換行，可以是純粹的靜態展示，也可以包含高度的互動行為（如點擊選取、一鍵刪除
            ✕），用以協助使用者進行資料的分類、過濾與封裝。
          </p>
        </header>
      </Reveal>

      {/* Showcase sections */}
      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Sizing"
            code={`<Chip size="lg">Chip</Chip>\n<Chip size="lg" variant="secondary">Chip</Chip>\n<Chip size="md">Chip</Chip>\n<Chip size="md" variant="secondary">Chip</Chip>\n<Chip size="sm">Chip</Chip>\n<Chip size="sm" variant="secondary">Chip</Chip>`}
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

        <Reveal>
          <ShowcaseSection
            title="04. Selectable"
            code={`<Chip variant="secondary" selected={selected} onClick={() => setSelected((s) => !s)}>\n  全部\n</Chip>`}
          >
            <PreviewPanel>
              <SelectableDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <SelectableDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection title="05. Disabled" code={`<Chip disabled>Chip</Chip>\n<Chip variant="secondary" disabled onDismiss={() => {}}>Chip</Chip>`}>
            <PreviewPanel>
              <DisabledDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <DisabledDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>
    </div>
  );
}
