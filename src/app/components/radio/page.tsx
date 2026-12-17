"use client";

import * as React from "react";

import { RadioGroup, RadioGroupItem } from "@/registry/syncai/ui/radio-group";
import { BrandScope } from "@/components/components/brand-tabs";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

/* ------------------------------- 01. Default States ------------------------------- */

function PlanRow({
  value,
  label,
  disabled,
  invalid,
}: {
  value: string;
  label: string;
  disabled?: boolean;
  invalid?: boolean;
}) {
  return (
    <label className={cn("flex w-full items-center gap-4", !disabled && "cursor-pointer")}>
      <RadioGroupItem value={value} disabled={disabled} aria-invalid={invalid || undefined} />
      <span
        className={cn(
          "font-sans text-[14px]/[20px]",
          disabled
            ? "text-[color:var(--rd-label-disabled-fg)]"
            : invalid
              ? "text-[color:var(--rd-error-border)]"
              : "text-[color:var(--rd-title-fg)]",
        )}
      >
        {label}
      </span>
    </label>
  );
}

// Figma — website 75:3461. A real single-choice group rather than a row of
// captioned exemplars: three selectable plans, one that cannot be chosen yet,
// and one deprecated plan that reports an error once it is.
const plans = [
  { value: "standard", label: "Standard Plan" },
  { value: "premium", label: "Premium Plan" },
  { value: "enterprise", label: "Enterprise Plan" },
  { value: "beta", label: "Beta Plan (Coming Soon)", disabled: true },
  { value: "legacy", label: "Legacy Plan" },
];

function DefaultStatesDemo() {
  const [plan, setPlan] = React.useState("premium");
  return (
    <RadioGroup aria-label="Subscription plan" value={plan} onValueChange={setPlan} className="flex w-full flex-col gap-6">
      {plans.map((item) => (
        <PlanRow key={item.value} {...item} invalid={item.value === "legacy" && plan === "legacy"} />
      ))}
    </RadioGroup>
  );
}

/* ------------------------------ 02. With Description ------------------------------ */

type DescriptionItem = { value: string; title: string; description: string };

const lightDescriptionItems: DescriptionItem[] = [
  {
    value: "standard",
    title: "Standard Encryption",
    description:
      "Utilizes AES-256 protocol for standard data transmission. Recommended for internal documentation and low-priority nodes.",
  },
  {
    value: "bandwidth",
    title: "High-Bandwidth Link",
    description:
      "Optimized for massive data transfers and low-latency satellite backhauls. Standard redundancy protocols applied.",
  },
];

const darkDescriptionItems: DescriptionItem[] = [
  {
    value: "quantum",
    title: "Quantum Tunneling",
    description:
      "Implements photonic state encryption for zero-latency secure handshakes. Best for bioluminescent clusters and remote.",
  },
  {
    value: "neutrino",
    title: "Neutrino Burst",
    description: "Sub-atomic signaling for communication through high-density lunar crust. Experimental phase protocol.",
  },
];

function DescriptionCard({ value, title, description }: DescriptionItem) {
  return (
    <label
      className={cn(
        "group flex w-full cursor-pointer items-start gap-5 rounded-md border p-4 transition-colors",
        // Figma — website 489:8405, library 115:2479. Same rule as Choice Field's radio cards: a grey unpicked card reads as
        // disabled, so every card is bg/elevated and the picked one takes the
        // radio's brand edge, 2px drawn inset so nothing moves.
        "border-(--border) bg-(--bg-elevated) hover:border-(--in-hover-border)",
        "has-data-[state=checked]:border-(--rd-checked-border)",
        "has-data-[state=checked]:shadow-[inset_0_0_0_1px_var(--rd-checked-border)]",
      )}
    >
      <RadioGroupItem value={value} className="mt-1" />
      <span className="flex flex-col gap-2">
        <span className="font-sans text-[14px]/[20px] text-[color:var(--rd-title-fg)] group-has-data-[state=checked]:font-bold">
          {title}
        </span>
        <span className="font-sans text-[12px]/[19.5px] text-[color:var(--rd-desc-fg)]">{description}</span>
      </span>
    </label>
  );
}

function DescriptionDemo({ dark }: { dark?: boolean }) {
  const items = dark ? darkDescriptionItems : lightDescriptionItems;
  return (
    <RadioGroup
      aria-label="Transmission protocol"
      defaultValue={items[0].value}
      className="flex w-full max-w-[360px] flex-col gap-3"
    >
      {items.map((item) => (
        <DescriptionCard key={item.value} {...item} />
      ))}
    </RadioGroup>
  );
}

/* --------------------------------- 03. Layout Variations --------------------------------- */

function LabeledRadio({ value, label }: { value: string; label: string }) {
  return (
    <label className="flex items-center gap-2">
      <RadioGroupItem value={value} />
      <span className="font-sans text-[12px]/[16px] text-[color:var(--rd-desc-fg)] peer-data-[state=checked]:font-bold peer-data-[state=checked]:text-[color:var(--rd-title-fg)]">
        {label}
      </span>
    </label>
  );
}

function LabeledRadioStack({ value, label }: { value: string; label: string }) {
  return (
    <label className="flex items-center gap-3">
      <RadioGroupItem value={value} />
      <span className="font-sans text-[12px]/[16px] text-[color:var(--rd-desc-fg)] peer-data-[state=checked]:font-bold peer-data-[state=checked]:text-[color:var(--rd-title-fg)]">
        {label}
      </span>
    </label>
  );
}

function LayoutVariationsDemo() {
  // The captions are already on screen, so each group points at its own rather
  // than repeating the text in an aria-label.
  const horizontalId = React.useId();
  const verticalId = React.useId();
  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex w-full flex-col gap-3">
        <p
          id={horizontalId}
          className="font-sans text-[12px] font-bold tracking-[1px] text-[color:var(--rd-desc-fg)]"
        >
          Horizontal Alignment
        </p>
        <RadioGroup
          aria-labelledby={horizontalId}
          defaultValue="auto"
          className="flex items-center gap-8 rounded-xl bg-[color:var(--rd-card-idle-bg)] p-6"
        >
          <LabeledRadio value="auto" label="Auto" />
          <LabeledRadio value="manual" label="Manual" />
          <LabeledRadio value="remote" label="Remote" />
        </RadioGroup>
      </div>
      <div className="flex w-full flex-col gap-3">
        <p
          id={verticalId}
          className="font-sans text-[12px] font-bold tracking-[1px] text-[color:var(--rd-desc-fg)]"
        >
          Vertical Stacking
        </p>
        <RadioGroup
          aria-labelledby={verticalId}
          defaultValue="cloud"
          className="flex flex-col gap-4 rounded-xl bg-[color:var(--rd-card-idle-bg)] p-6"
        >
          <LabeledRadioStack value="cloud" label="Cloud Architecture" />
          <LabeledRadioStack value="local" label="Local Instance" />
          <LabeledRadioStack value="hybrid" label="Hybrid Gateway" />
        </RadioGroup>
      </div>
    </div>
  );
}

/* --------------------------------------- Page ---------------------------------------- */

export default function RadioPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Radio</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            單選按鈕用來在兩個以上的選項中選出唯一一個結果，跟可以多選的 Checkbox 不同，它強調選項之間互相排斥，讓使用者做出一個明確的決定。
          </p>
        </header>
      </Reveal>

      {/* Brand switcher + the previews it re-themes */}
      <BrandScope>
        <div className="flex flex-col gap-32">
          <Reveal>
            <ShowcaseSection
              title="01. Default States"
              code={`<RadioGroup defaultValue="selected">\n  <RadioGroupItem value="unselected" />\n  <RadioGroupItem value="selected" />\n  <RadioGroupItem value="disabled" disabled />\n  <RadioGroupItem value="error" aria-invalid />\n</RadioGroup>`}
            >
              <PreviewPanel className="flex-col items-stretch gap-8">
                <DefaultStatesDemo />
              </PreviewPanel>
              <PreviewPanel dark className="flex-col items-stretch gap-8">
                <DefaultStatesDemo />
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>

          <Reveal>
            <ShowcaseSection
              title="02. With Description"
              code={`<RadioGroup defaultValue="standard">\n  <label>\n    <RadioGroupItem value="standard" />\n    <span className="font-bold">Standard Encryption</span>\n    <span className="text-muted-foreground">Utilizes AES-256 protocol...</span>\n  </label>\n  <label>\n    <RadioGroupItem value="bandwidth" />\n    <span className="font-bold">High-Bandwidth Link</span>\n    <span className="text-muted-foreground">Optimized for massive data transfers...</span>\n  </label>\n</RadioGroup>`}
            >
              <PreviewPanel className="items-start">
                <DescriptionDemo />
              </PreviewPanel>
              <PreviewPanel dark className="items-start">
                <DescriptionDemo dark />
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>

          <Reveal>
            <ShowcaseSection
              title="03. Layout Variations"
              code={`{/* Horizontal Alignment */}\n<RadioGroup defaultValue="auto" className="flex items-center gap-8">\n  <RadioGroupItem value="auto" />Auto\n  <RadioGroupItem value="manual" />Manual\n  <RadioGroupItem value="remote" />Remote\n</RadioGroup>\n\n{/* Vertical Stacking */}\n<RadioGroup defaultValue="cloud" className="flex flex-col gap-4">\n  <RadioGroupItem value="cloud" />Cloud Architecture\n  <RadioGroupItem value="local" />Local Instance\n  <RadioGroupItem value="hybrid" />Hybrid Gateway\n</RadioGroup>`}
            >
              <PreviewPanel className="flex-col items-stretch gap-8">
                <LayoutVariationsDemo />
              </PreviewPanel>
              <PreviewPanel dark className="flex-col items-stretch gap-8">
                <LayoutVariationsDemo />
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>
        </div>
      </BrandScope>

      <Reveal>
        <PropsTable of={["RadioGroup"]} />
      </Reveal>
    </div>
  );
}
