"use client";

import { useRef, useState } from "react";
import { CircleAlert, Lock } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/syncai/ui/select";
import { BrandScope } from "@/components/components/brand-tabs";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

type Tone = "default" | "muted" | "error";

function FieldLabel({ tone = "default", children }: { tone?: Tone; children: React.ReactNode }) {
  return (
    <p
      className={cn(
        "px-1 font-sans text-[14px]/[normal] font-bold",
        tone === "default" && "text-[color:var(--sel-label-fg)]",
        tone === "muted" && "text-[color:var(--sel-label-muted-fg)]",
        tone === "error" && "text-[color:var(--sel-error)]",
      )}
    >
      {children}
    </p>
  );
}

function HelperText({ error, children }: { error?: boolean; children: React.ReactNode }) {
  return (
    <p
      className={cn(
        "px-1 font-sans text-[length:var(--sel-helper-size)]/[15px] tracking-[var(--sel-helper-tracking)]",
        error ? "text-[color:var(--sel-error)]" : "text-[color:var(--sel-placeholder)]",
      )}
    >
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

/**
 * Radix portals the popup to document.body, which escapes the `.dark` class on
 * the dark PreviewPanel — the panel then renders the light palette while its
 * own trigger is dark. Mounting an empty node inside the panel and portaling
 * into it keeps the two in the same scope.
 */
function PortalHost({ children }: { children: (container: HTMLDivElement | null) => React.ReactNode }) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  return (
    <>
      {children(container)}
      <div ref={setContainer} />
    </>
  );
}

function SingleSelectDemo({ dark, container }: { dark?: boolean; container?: HTMLDivElement | null }) {
  return (
    <div className="flex w-full flex-col gap-8">
      <Field label="預設狀態 Default">
        <Select defaultValue={dark ? "beta" : undefined}>
          <SelectTrigger>
            <SelectValue placeholder="Select Parameters..." />
          </SelectTrigger>
          <SelectContent container={container}>
            <SelectItem value="alpha">Alpha Channel</SelectItem>
            <SelectItem value="beta">Beta Channel</SelectItem>
            <SelectItem value="gamma">Gamma Channel</SelectItem>
          </SelectContent>
        </Select>
      </Field>
      <Field label="禁用狀態 Disabled" tone="muted">
        <Select disabled defaultValue="locked">
          <SelectTrigger>
            <Lock className="size-3 shrink-0" aria-hidden="true" />
            <SelectValue placeholder="Inaccessible Tier" />
          </SelectTrigger>
          <SelectContent container={container}>
            <SelectItem value="locked">Inaccessible Tier</SelectItem>
          </SelectContent>
        </Select>
      </Field>
      <Field
        label="驗證錯誤 Validation Breach"
        tone="error"
        helper={
          dark ? "Critical: Refractive Singularity Detected" : "Refractive index out of range: expected 1.3 - 2.4"
        }
      >
        <Select defaultValue="corrupted">
          <SelectTrigger aria-invalid>
            <SelectValue placeholder="Corrupted Fragment" />
            <CircleAlert className="ml-auto size-5 shrink-0 text-[color:var(--sel-error)]" aria-hidden="true" />
          </SelectTrigger>
          <SelectContent container={container}>
            <SelectItem value="corrupted">Corrupted Fragment</SelectItem>
          </SelectContent>
        </Select>
      </Field>
    </div>
  );
}

/* --------------------------------- 02. Check Select --------------------------------- */

const layerOptions = [
  { value: "spectral", label: "Active Spectral Layers", caption: "High Focus" },
  { value: "caustic", label: "Caustic Focus", caption: "Internal Glow" },
  { value: "iterative", label: "Iterative Convergence", caption: "Abbe Correction" },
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
  checked,
  className,
  children,
}: {
  value: string;
  onToggle: (value: string) => void;
  checked?: boolean;
  className?: string;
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
      data-checked={checked || undefined}
      className={className}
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

function LayerCheckbox({ checked }: { checked: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-5 shrink-0 items-center justify-center rounded-sm border backdrop-blur-[2px]",
        checked
          ? "border-transparent bg-[color:var(--sel-badge-bg)] text-[color:var(--sel-badge-fg)] shadow-[var(--sel-box-checked-shadow)]"
          : "border-[color:var(--sel-box-border)] bg-[color:var(--sel-box-bg)] shadow-[var(--sel-box-shadow),var(--sel-box-inset)]",
      )}
    >
      {checked ? (
        <svg viewBox="0 0 14 14" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={2}>
          <path d="M2.5 7.5L5.5 10.5L11.5 3.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : null}
    </span>
  );
}

/** A Check Select row: 20px box, then a 14/20 title over a 10/13.5 caption. */
function LayerOption({ label, caption, checked }: { label: string; caption: string; checked: boolean }) {
  return (
    <span className="flex w-full items-center gap-3">
      <LayerCheckbox checked={checked} />
      <span className="flex min-w-0 flex-col">
        <span
          className={cn(
            "truncate font-sans text-[14px]/[20px]",
            checked
              ? "text-[color:var(--sel-check-title-active-fg)]"
              : "text-[color:var(--sel-check-title-fg)]",
          )}
        >
          {label}
        </span>
        <span
          className="truncate font-sans text-[10px]/[13.5px] text-[color:var(--sel-check-caption-fg)]"
          style={{
            opacity: checked
              ? "var(--sel-check-caption-active-opacity)"
              : "var(--sel-check-caption-opacity)",
          }}
        >
          {caption}
        </span>
      </span>
    </span>
  );
}

function CheckSelectField({
  label,
  variant,
  container,
}: {
  label: string;
  variant: "summary" | "concatenated";
  container?: HTMLDivElement | null;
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
            <span className="flex size-[var(--sel-badge-size)] shrink-0 items-center justify-center rounded-full bg-[color:var(--sel-badge-bg)] text-[length:var(--sel-badge-text)]/[var(--sel-badge-leading)] text-[color:var(--sel-badge-fg)] shadow-[var(--sel-badge-shadow)]">
              {selected.length}
            </span>
          ) : null}
          <SelectValue>{variant === "summary" ? firstLabel : selectedLabels.join(",")}</SelectValue>
        </SelectTrigger>
        <SelectContent
          container={container}
          className={cn(
            "flex flex-col gap-1 border-[color:var(--sel-check-panel-border)]",
            "backdrop-blur-[var(--sel-check-panel-blur)] shadow-[var(--sel-check-panel-shadow)]",
          )}
        >
          {layerOptions.map((option) => (
            <CheckableSelectItem
              key={option.value}
              value={option.value}
              onToggle={toggle}
              checked={selected.includes(option.value)}
              className="gap-3 not-data-[highlighted]:data-[checked]:bg-[color:var(--sel-check-item-active-bg)]"
            >
              <LayerOption
                label={option.label}
                caption={option.caption}
                checked={selected.includes(option.value)}
              />
            </CheckableSelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  );
}

function CheckSelectDemo({ dark, container }: { dark?: boolean; container?: HTMLDivElement | null }) {
  return (
    <div className="flex w-full flex-col gap-8">
      <CheckSelectField label="摺疊狀態 Collapsed (Summary)" variant="summary" container={container} />
      <CheckSelectField label="摺疊狀態 Collapsed (Concatenated)" variant="concatenated" container={container} />
      <Field label="禁用狀態 Disabled" tone="muted">
        <Select disabled defaultValue="locked">
          <SelectTrigger>
            <Lock className="size-3 shrink-0" aria-hidden="true" />
            <SelectValue placeholder="Locked Selection Layer" />
          </SelectTrigger>
          <SelectContent container={container}>
            <SelectItem value="locked">Locked Selection Layer</SelectItem>
          </SelectContent>
        </Select>
      </Field>
      <Field
        label="驗證錯誤 Validation Breach"
        tone="error"
        helper={
          dark ? "Critical: Refractive Singularity Detected" : "Refractive index out of range: expected 1.3 - 2.4"
        }
      >
        <Select defaultValue="corrupted">
          <SelectTrigger aria-invalid>
            <SelectValue placeholder="Corrupted Fragment" />
            <CircleAlert className="ml-auto size-5 shrink-0 text-[color:var(--sel-error)]" aria-hidden="true" />
          </SelectTrigger>
          <SelectContent container={container}>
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
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Select</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            選擇組件是系統中處理結構化決策的核心媒介，當輸入選項超過三項或需要節省介面空間時，選擇組件透過下拉式清單提供預定義的選項，在減少用戶的輸入負擔，同時確保輸入數據的格式高度統一，維持系統數據的一致性。
          </p>
        </header>
      </Reveal>

      {/* Brand switcher + the previews it re-themes */}
      <BrandScope>
        <div className="flex flex-col gap-32">
          <Reveal>
            <ShowcaseSection
              title="01. Single Select"
              code={`<Select>\n  <SelectTrigger>\n    <SelectValue placeholder="Select Parameters..." />\n  </SelectTrigger>\n  <SelectContent container={container}>\n    <SelectItem value="alpha">Alpha Channel</SelectItem>\n  </SelectContent>\n</Select>\n<Select disabled>...</Select>\n<Select>\n  <SelectTrigger aria-invalid>...</SelectTrigger>\n</Select>`}
            >
              <PreviewPanel className="flex-col items-stretch gap-8">
                <PortalHost>{(c) => <SingleSelectDemo container={c} />}</PortalHost>
              </PreviewPanel>
              <PreviewPanel dark className="flex-col items-stretch gap-8">
                <PortalHost>{(c) => <SingleSelectDemo dark container={c} />}</PortalHost>
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>

          <Reveal>
            <ShowcaseSection
              title="02. Check Select"
              code={`<Select value={selected[0] ?? ""} open={open} onOpenChange={setOpen}>\n  <SelectTrigger>\n    <span className="badge">{selected.length}</span>\n    <SelectValue>{firstLabel}</SelectValue>\n  </SelectTrigger>\n  <SelectContent container={container}>\n    {options.map((o) => (\n      <SelectItem value={o.value} onSelect={(e) => { e.preventDefault(); toggle(o.value); }}>\n        <LayerCheckbox checked={selected.includes(o.value)} />\n        {o.label}\n      </SelectItem>\n    ))}\n  </SelectContent>\n</Select>`}
            >
              <PreviewPanel className="flex-col items-stretch gap-8">
                <PortalHost>{(c) => <CheckSelectDemo container={c} />}</PortalHost>
              </PreviewPanel>
              <PreviewPanel dark className="flex-col items-stretch gap-8">
                <PortalHost>{(c) => <CheckSelectDemo dark container={c} />}</PortalHost>
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>
        </div>
      </BrandScope>

      <Reveal>
        <PropsTable of={["Select", "SelectTrigger", "SelectContent", "SelectItem"]} />
      </Reveal>
    </div>
  );
}
