"use client";

import { useRef, useState } from "react";
import { CircleAlert, Lock } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/syncai/ui/select";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

const brandTabs = [
  { label: "SYNCROBOTIC", active: true },
  { label: "ORBIE", active: false },
  { label: "LOCALMIND", active: false },
];

type Tone = "default" | "muted" | "error";

function FieldLabel({ tone = "default", children }: { tone?: Tone; children: React.ReactNode }) {
  return (
    <p
      className={cn(
        "font-ui text-xs font-bold tracking-[0.4px] uppercase",
        tone === "default" && "text-foreground",
        tone === "muted" && "text-muted-foreground",
        tone === "error" && "text-destructive",
      )}
    >
      {children}
    </p>
  );
}

function HelperText({ error, children }: { error?: boolean; children: React.ReactNode }) {
  return (
    <p className={cn("font-ui text-xs leading-relaxed", error ? "text-destructive" : "text-muted-foreground")}>
      {children}
    </p>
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
    <div className="flex w-full flex-col gap-2">
      <FieldLabel tone={tone}>{label}</FieldLabel>
      {children}
      {helper ? <HelperText error={tone === "error"}>{helper}</HelperText> : null}
    </div>
  );
}

/* -------------------------------- 01. Single Select -------------------------------- */

function SingleSelectDemo({ dark }: { dark?: boolean }) {
  return (
    <div className="flex w-full flex-col gap-7">
      <Field label="預設狀態 DEFAULT">
        <Select defaultValue={dark ? "beta" : undefined}>
          <SelectTrigger>
            <SelectValue placeholder="Select Parameters..." />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="alpha">Alpha Channel</SelectItem>
            <SelectItem value="beta">Beta Channel</SelectItem>
            <SelectItem value="gamma">Gamma Channel</SelectItem>
          </SelectContent>
        </Select>
      </Field>
      <Field label="禁用狀態 DISABLED" tone="muted">
        <Select disabled>
          <SelectTrigger>
            <Lock className="size-4 shrink-0" aria-hidden="true" />
            <SelectValue placeholder="Inaccessible Tier" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="locked">Inaccessible Tier</SelectItem>
          </SelectContent>
        </Select>
      </Field>
      <Field
        label="驗證錯誤 VALIDATION BREACH"
        tone="error"
        helper={
          dark ? "CRITICAL: REFRACTIVE SINGULARITY DETECTED" : "Refractive index out of range: expected 1.3 - 2.4"
        }
      >
        <Select defaultValue="corrupted">
          <SelectTrigger aria-invalid>
            <SelectValue placeholder="Corrupted Fragment" />
            <CircleAlert className="ml-auto size-4 shrink-0 text-destructive" aria-hidden="true" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="corrupted">Corrupted Fragment</SelectItem>
          </SelectContent>
        </Select>
      </Field>
    </div>
  );
}

/* --------------------------------- 02. Check Select --------------------------------- */

const layerOptions = [
  { value: "spectral", label: "Active Spectral Layers" },
  { value: "caustic", label: "Caustic Focus" },
  { value: "iterative", label: "Iterative Convergence" },
];

/**
 * Radix's `Select.Item` has no `onSelect` escape hatch (that's a Menu-only
 * prop): a mouse click commits via `onPointerUp` while a touch tap commits
 * via `onClick`, so intercepting only one of the two either double-toggles
 * (both fire) or lets the item close the list uncontested (neither fires
 * before Radix's own handler). This mirrors Radix's internal
 * `pointerTypeRef` gating so exactly one handler calls `preventDefault()`.
 */
function CheckableSelectItem({
  value,
  onToggle,
  children,
}: {
  value: string;
  onToggle: (value: string) => void;
  children: React.ReactNode;
}) {
  const pointerTypeRef = useRef<string>("touch");

  function pick(event: { preventDefault: () => void }) {
    event.preventDefault();
    onToggle(value);
  }

  return (
    <SelectItem
      value={value}
      onPointerDown={(event) => {
        pointerTypeRef.current = event.pointerType;
      }}
      onPointerUp={(event) => {
        if (pointerTypeRef.current === "mouse") pick(event);
      }}
      onClick={(event) => {
        if (pointerTypeRef.current !== "mouse") pick(event);
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") pick(event);
      }}
    >
      {children}
    </SelectItem>
  );
}

function LayerCheckbox({ checked, dark }: { checked: boolean; dark?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-4 shrink-0 items-center justify-center rounded-[5px] border",
        checked
          ? "border-transparent bg-primary text-primary-foreground"
          : dark
            ? "border-white/20"
            : "border-input",
      )}
    >
      {checked ? (
        <svg viewBox="0 0 14 14" className="size-2.5" fill="none" stroke="currentColor" strokeWidth={2}>
          <path d="M2.5 7.5L5.5 10.5L11.5 3.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : null}
    </span>
  );
}

function CheckSelectField({
  label,
  variant,
  dark,
}: {
  label: string;
  variant: "summary" | "concatenated";
  dark?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<string[]>(
    variant === "summary" ? ["spectral", "caustic"] : ["spectral", "caustic", "iterative"],
  );

  function toggle(value: string) {
    setSelected((prev) => (prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]));
  }

  const selectedLabels = layerOptions.filter((o) => selected.includes(o.value)).map((o) => o.label);
  const firstLabel = selectedLabels[0] ?? "";

  return (
    <Field label={label}>
      {/* A sentinel (never matching a real option) keeps Radix's own
          single-value checkmark from doubling up with our custom
          `LayerCheckbox` indicators below. */}
      <Select open={open} onOpenChange={setOpen} value="__multi-select__">
        <SelectTrigger>
          {variant === "summary" ? (
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
              {selected.length}
            </span>
          ) : null}
          <SelectValue>{variant === "summary" ? firstLabel : selectedLabels.join(",")}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          {layerOptions.map((option) => (
            <CheckableSelectItem key={option.value} value={option.value} onToggle={toggle}>
              <LayerCheckbox checked={selected.includes(option.value)} dark={dark} />
              {option.label}
            </CheckableSelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  );
}

function CheckSelectDemo({ dark }: { dark?: boolean }) {
  return (
    <div className="flex w-full flex-col gap-7">
      <CheckSelectField label="摺疊狀態 COLLAPSED (SUMMARY)" variant="summary" dark={dark} />
      <CheckSelectField label="摺疊狀態 COLLAPSED (Concatenated)" variant="concatenated" dark={dark} />
      <Field label="禁用狀態 DISABLED" tone="muted">
        <Select disabled>
          <SelectTrigger>
            <Lock className="size-4 shrink-0" aria-hidden="true" />
            <SelectValue placeholder="Locked Selection Layer" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="locked">Locked Selection Layer</SelectItem>
          </SelectContent>
        </Select>
      </Field>
      <Field
        label="驗證錯誤 VALIDATION BREACH"
        tone="error"
        helper={
          dark ? "CRITICAL: REFRACTIVE SINGULARITY DETECTED" : "Refractive index out of range: expected 1.3 - 2.4"
        }
      >
        <Select defaultValue="corrupted">
          <SelectTrigger aria-invalid>
            <SelectValue placeholder="Corrupted Fragment" />
            <CircleAlert className="ml-auto size-4 shrink-0 text-destructive" aria-hidden="true" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="corrupted">Corrupted Fragment</SelectItem>
          </SelectContent>
        </Select>
      </Field>
    </div>
  );
}

/* --------------------------------------- Page ---------------------------------------- */

export default function SelectPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <p className="font-ui text-xs font-bold uppercase tracking-[2.4px] text-(--fc-eyebrow)">
            Components &gt; <span>Select</span>
          </p>
          <h1 className="font-brand text-6xl font-black tracking-[2px] text-(--fc-anchor-grey)">Select</h1>
          <p className="max-w-prose text-lg leading-[1.6] text-(--fc-body)">
            選擇組件是系統中處理結構化決策的核心媒介，當輸入選項超過三項或需要節省介面空間時，選擇組件透過下拉式清單提供預定義的選項，在減少用戶的輸入負擔，同時確保輸入數據的格式高度統一，維持系統數據的一致性。
          </p>
        </header>
      </Reveal>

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
          <ShowcaseSection
            title="01. Single Select"
            code={`<Select>\n  <SelectTrigger>\n    <SelectValue placeholder="Select Parameters..." />\n  </SelectTrigger>\n  <SelectContent>\n    <SelectItem value="alpha">Alpha Channel</SelectItem>\n  </SelectContent>\n</Select>\n<Select disabled>...</Select>\n<Select>\n  <SelectTrigger aria-invalid>...</SelectTrigger>\n</Select>`}
          >
            <PreviewPanel className="flex-col items-stretch gap-8">
              <SingleSelectDemo />
            </PreviewPanel>
            <PreviewPanel dark className="flex-col items-stretch gap-8">
              <SingleSelectDemo dark />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Check Select"
            code={`<Select value={selected[0] ?? ""} open={open} onOpenChange={setOpen}>\n  <SelectTrigger>\n    <span className="badge">{selected.length}</span>\n    <SelectValue>{firstLabel}</SelectValue>\n  </SelectTrigger>\n  <SelectContent>\n    {options.map((o) => (\n      <SelectItem value={o.value} onSelect={(e) => { e.preventDefault(); toggle(o.value); }}>\n        <LayerCheckbox checked={selected.includes(o.value)} />\n        {o.label}\n      </SelectItem>\n    ))}\n  </SelectContent>\n</Select>`}
          >
            <PreviewPanel className="flex-col items-stretch gap-8">
              <CheckSelectDemo />
            </PreviewPanel>
            <PreviewPanel dark className="flex-col items-stretch gap-8">
              <CheckSelectDemo dark />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>
    </div>
  );
}
