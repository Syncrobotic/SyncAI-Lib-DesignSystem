"use client";

import { useState } from "react";
import { CircleAlert, Lock } from "lucide-react";
import { Combobox, Autocomplete, type ComboboxOption } from "@/registry/syncai/ui/combobox";
import { BrandScope } from "@/components/components/brand-tabs";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

type Tone = "default" | "muted" | "error";

// Figma — website page 335:4584. Label is 14px bold uppercase with no tracking
// (it was 12px + 0.4px here), and the helper differs by mode: 14px sentence case
// in light, 12px tracked tighter in dark. Both come from --cbx-* tokens.
function FieldLabel({ tone = "default", children }: { tone?: Tone; children: React.ReactNode }) {
  return (
    <div className="flex w-full flex-col items-start px-1">
      <p
        className={cn(
          "font-sans text-[14px]/[16px] font-bold",
          tone === "default" && "text-(--cbx-label-fg)",
          tone === "muted" && "text-(--cbx-label-disabled-fg)",
          tone === "error" && "text-(--cbx-label-error-fg)",
        )}
      >
        {children}
      </p>
    </div>
  );
}

function HelperText({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex w-full items-center px-1">
      <p className="font-sans text-[length:var(--cbx-helper-size)]/[15px] tracking-[var(--cbx-helper-tracking)] text-(--cbx-label-error-fg)">
        {children}
      </p>
    </div>
  );
}

function Field({
  label,
  tone = "default",
  helper,
  children,
}: {
  label: string;
  tone?: Tone;
  helper?: string;
  children: React.ReactNode;
}) {
  return (
    // 7.5px to the helper, 8px from label to field, and the disabled row is faded
    // as a whole — the trigger fades again on top of it, as the file has it.
    <div className={cn("flex w-full flex-col gap-2", tone === "muted" && "opacity-60")}>
      <div className="flex w-full flex-col gap-2">
        <FieldLabel tone={tone}>{label}</FieldLabel>
        {children}
      </div>
      {helper ? <HelperText>{helper}</HelperText> : null}
    </div>
  );
}

/**
 * Radix Popovers portal their content to `document.body` by default, which
 * would escape the `.dark` class scoped to the dark `PreviewPanel` wrapper —
 * breaking the CSS custom properties (`--popover`, `--background`, etc.) that
 * depend on inheriting from a `.dark` ancestor. Mounting an empty anchor
 * `<div>` *inside* the panel and portaling into it keeps the popover content
 * within the correct inherited scope.
 *
 * 亮色那一塊也要一個：這一頁包在 BrandScope 裡，data-brand 跟 .dark 一樣是掛在
 * 面板這一層的，飄到 body 的清單同樣讀不到，換品牌時只有欄位會變色。
 *
 * 錨點用 display:contents：面板是 flex-col gap-8，一個零高度的子項照樣會吃掉一
 * 個 32px 的間距 —— 深色那塊原本就因此比亮色高 32。contents 不產生盒子，也就不
 * 是 flex 項目；portal 的內容自己是 fixed 定位，不受影響。
 */
function PortalHost({ children }: { children: (container: HTMLDivElement | null) => React.ReactNode }) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  return (
    <>
      <div ref={setContainer} className="contents" />
      {children(container)}
    </>
  );
}

/* ------------------------------- Shared data ------------------------------- */

const channelOptions: ComboboxOption[] = [
  { value: "alpha", label: "Alpha Channel" },
  { value: "beta", label: "Beta Channel" },
  { value: "gamma", label: "Gamma Channel" },
  { value: "delta", label: "Delta Channel" },
  { value: "epsilon", label: "Epsilon Channel" },
  { value: "zeta", label: "Zeta Channel" },
  { value: "eta", label: "Eta Channel" },
  { value: "theta", label: "Theta Channel" },
  { value: "iota", label: "Iota Channel" },
  { value: "kappa", label: "Kappa Channel" },
];

const tierOptions: ComboboxOption[] = [
  { value: "tier-01", label: "Tier 01" },
  { value: "tier-02", label: "Tier 02" },
  { value: "tier-03", label: "Tier 03" },
  { value: "spectrum", label: "Spectrum" },
  { value: "quantum", label: "Quantum" },
  { value: "nebula", label: "Nebula" },
  { value: "vertex", label: "Vertex" },
  { value: "cipher", label: "Cipher" },
];

/* --------------------------------- 01. Combobox --------------------------------- */

function ComboboxDemo({ dark, container }: { dark?: boolean; container?: HTMLDivElement | null }) {
  return (
    <div className="flex w-full flex-col gap-8">
      <Field label="預設狀態 Default">
        <Combobox options={channelOptions} defaultValue={dark ? "beta" : undefined} container={container} />
      </Field>
      <Field label="禁用狀態 Disabled" tone="muted">
        <Combobox
          options={channelOptions}
          disabled
          placeholder="Disabled Selection"
          startAdornment={<Lock className="h-[12.25px] w-[9.333px] shrink-0" aria-hidden="true" />}
          container={container}
        />
      </Field>
      <Field
        label="驗證錯誤 Validation Breach"
        tone="error"
        helper={
          dark ? "Critical: Refractive Singularity Detected" : "Refractive index out of range: expected 1.3 - 2.4"
        }
      >
        <Combobox
          options={[{ value: "corrupted", label: "Corrupted Fragment" }]}
          defaultValue="corrupted"
          aria-invalid
          endAdornment={<CircleAlert className="size-5 shrink-0 text-(--cbx-error-fg)" aria-hidden="true" />}
          container={container}
        />
      </Field>
    </div>
  );
}

/* ------------------------------- 02. Autocomplete ------------------------------- */

function AutocompleteDemo({ dark, container }: { dark?: boolean; container?: HTMLDivElement | null }) {
  return (
    <div className="flex w-full flex-col gap-8">
      <Field label={dark ? "摺疊狀態 Collapsed (With Chips)" : "摺疊狀態 Collapsed/(WITH CHIPS)"}>
        <Autocomplete options={tierOptions} defaultValue={["tier-01", "spectrum"]} container={container} />
      </Field>
      <Field label="禁用狀態 Disabled" tone="muted">
        <Autocomplete
          options={tierOptions}
          disabled
          placeholder="Disabled Selection"
          startAdornment={<Lock className="h-[12.25px] w-[9.333px] shrink-0" aria-hidden="true" />}
          container={container}
        />
      </Field>
      <Field
        label="驗證錯誤 Validation Breach"
        tone="error"
        helper={
          dark ? "Critical: Refractive Singularity Detected" : "Refractive index out of range: expected 1.3 - 2.4"
        }
      >
        <Combobox
          options={[{ value: "corrupted", label: "Corrupted Fragment" }]}
          defaultValue="corrupted"
          aria-invalid
          endAdornment={<CircleAlert className="size-5 shrink-0 text-(--cbx-error-fg)" aria-hidden="true" />}
          container={container}
        />
      </Field>
    </div>
  );
}

/* --------------------------------------- Page ---------------------------------------- */

export default function ComboboxPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">
            Combobox / Autocomplete
          </h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Combobox
            是結合文字輸入框與下拉選單的複合型高階元件，主要用於解決海量數據在傳統下拉選單中滾動查找不易的痛點，讓使用者能透過即時鍵入打字，進行模糊搜尋、聯想推薦，甚至是自由建立與新增全新標籤。
          </p>
        </header>
      </Reveal>

      {/* Brand switcher + the previews it re-themes */}
      <BrandScope>
        <div className="flex flex-col gap-32">
          <Reveal>
            <ShowcaseSection
              title="01. Combobox"
              code={`<Combobox\n  options={channelOptions}\n  defaultValue="beta"\n  onValueChange={(value) => console.log(value)}\n/>\n<Combobox options={channelOptions} disabled placeholder="Disabled Selection" />\n<Combobox options={corruptedOption} aria-invalid />`}
            >
              <PreviewPanel className="flex-col items-stretch gap-8">
                <PortalHost>{(container) => <ComboboxDemo container={container} />}</PortalHost>
              </PreviewPanel>
              <PreviewPanel dark className="flex-col items-stretch gap-8">
                <PortalHost>{(container) => <ComboboxDemo dark container={container} />}</PortalHost>
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>

          <Reveal>
            <ShowcaseSection
              title="02. Autocomplete"
              code={`<Autocomplete\n  options={tierOptions}\n  defaultValue={["tier-01", "spectrum"]}\n  onValueChange={(values) => console.log(values)}\n  creatable\n/>\n<Autocomplete options={tierOptions} disabled placeholder="Disabled Selection" />`}
            >
              <PreviewPanel className="flex-col items-stretch gap-8">
                <PortalHost>{(container) => <AutocompleteDemo container={container} />}</PortalHost>
              </PreviewPanel>
              <PreviewPanel dark className="flex-col items-stretch gap-8">
                <PortalHost>{(container) => <AutocompleteDemo dark container={container} />}</PortalHost>
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>
        </div>
      </BrandScope>

      <Reveal>
        <PropsTable of={["Combobox", "Autocomplete"]} />
      </Reveal>
    </div>
  );
}
