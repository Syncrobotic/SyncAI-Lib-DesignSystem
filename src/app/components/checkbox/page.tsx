"use client";

import * as React from "react";

import { Checkbox } from "@/registry/syncai/ui/checkbox";
import { BrandScope } from "@/components/components/brand-tabs";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

// Figma — website file, page 02-2-1-Components > Checkbox (75:3025).
// Demo colours come from the --cb-* token block in globals.css, which is scoped
// per :root/.dark/.light so one markup serves both preview panels.

/* ------------------------------- 01. Default States ------------------------------- */

// Figma 75:3122 (light) / 75:3155 (dark). The disabled row is faded twice over in
// the design — once on the box, once on its label. The component already fades a
// disabled box, so only the label needs the second pass here.
//
// The controls are uncontrolled so each one actually toggles; the labels name
// the state a row starts in rather than pinning it. Disabled is the exception —
// it stays inert, which is the point of it.
const states = [
  { key: "unchecked", label: "Unchecked", control: <Checkbox /> },
  { key: "checked", label: "Checked", control: <Checkbox defaultChecked /> },
  { key: "indeterminate", label: "Indet.", control: <Checkbox defaultChecked="indeterminate" /> },
  { key: "disabled", label: "Disabled", control: <Checkbox disabled /> },
  { key: "error", label: "Error", control: <Checkbox aria-invalid /> },
] as const;

function DefaultStatesDemo() {
  return (
    // Figma centres a 320px block in the 456px panel rather than stretching it.
    <div className="flex w-[320px] max-w-full flex-col gap-6">
      {states.map((state) => (
        <div key={state.key} className="flex w-full items-center gap-4">
          {state.control}
          <p
            className={cn(
              "font-sans text-[12px]/[1.5] tracking-[0.5px]",
              state.key === "error"
                ? "text-(--cb-label-error-fg)"
                : state.key === "disabled"
                  ? "text-(--cb-label-muted-fg) opacity-30"
                  : "text-(--cb-label-fg)",
            )}
          >
            {state.label}
          </p>
        </div>
      ))}
    </div>
  );
}

/* ------------------------------ 02. With Description ------------------------------ */

// Figma 75:3194 (light) / 75:3208 (dark). `defaultChecked` rather than `checked`
// so Radix owns the state and the demo actually toggles.
function DescriptionDemo({ dark }: { dark?: boolean }) {
  return (
    // 面板永遠是整欄寬（成對的預覽疊在同一格，不分兩欄），所以有最大寬度的
    // 示範要自己置中 —— 不然在寬一點的畫面上它就黏在左邊，右半邊整片空的。
    // 20 的勾選框 + 16 的間距 + 301 的文字 = 337。
    <label className="mx-auto flex w-full max-w-[337px] cursor-pointer items-start gap-4">
      <span className="flex h-[22px] w-5 shrink-0 flex-col items-start pt-0.5">
        <Checkbox defaultChecked />
      </span>
      <span className="flex max-w-[301px] flex-col gap-1">
        <span className="font-sans text-sm/[20px] text-(--cb-label-fg)">
          {dark ? "Bioluminescent Telemetry" : "Enable Quantum Encryption"}
        </span>
        <span className="font-sans text-xs/[19.5px] text-(--cb-desc-fg)">
          {dark
            ? "Enables high-vis reporting modules designed for deep-layer node synchronization in total darkness."
            : "Secures data packets using crystalline lattice algorithms for impenetrable security during atmospheric transitions."}
        </span>
      </span>
    </label>
  );
}

/* --------------------------------- 03. Group Style --------------------------------- */

// Figma 75:3229 (light) / 75:3257 (dark). The header box is the roll-up of its
// children: indeterminate while the selection is mixed, and clicking it selects
// or clears the whole group — which is what makes the indeterminate state in the
// design reachable rather than merely depicted.
const groups = {
  light: {
    heading: "Select All Modules",
    items: ["Thermal Regulatory Unit", "Kinetic Buffer System", "Auxiliary Core Link"],
  },
  dark: {
    heading: "Sub-Oceanic Cluster",
    items: ["Pressure Seal V-1", "Oxygen Cycle Vent", "Luminescent Beacon"],
  },
} as const;

function GroupStyleDemo({ dark }: { dark?: boolean }) {
  const { heading, items } = dark ? groups.dark : groups.light;
  const [checked, setChecked] = React.useState([true, false, true]);

  const allChecked = checked.every(Boolean);
  const noneChecked = !checked.some(Boolean);

  return (
    <div className="mx-auto flex w-full max-w-[320px] flex-col gap-4">
      <label className="flex cursor-pointer items-center gap-3 border-b border-(--cb-rule) pb-3">
        <Checkbox
          checked={allChecked ? true : noneChecked ? false : "indeterminate"}
          onCheckedChange={() =>
            setChecked((prev) => {
              const all = prev.every(Boolean);
              return prev.map(() => !all);
            })
          }
        />
        <span className="font-sans text-xs/[16px] tracking-[1.2px] text-(--cb-label-fg)">
          {heading}
        </span>
      </label>
      <div className="flex flex-col gap-4 pl-8">
        {items.map((label, index) => (
          <label key={label} className="flex cursor-pointer items-center gap-3">
            <Checkbox
              checked={checked[index]}
              onCheckedChange={(next) =>
                setChecked((prev) => prev.map((v, i) => (i === index ? next === true : v)))
              }
            />
            <span className="font-sans text-sm/[20px] text-(--cb-desc-fg)">{label}</span>
          </label>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------ 04. Table Integration ----------------------------- */

// Figma 193:6988 (light) / 193:7010 (dark).
//
// The design shows two row fills: the 15% tint is selection, and the lighter 5%
// tint with a full rounded outline is *hover* — Figma just happens to draw it on
// an already-selected row. So hover is a real `:hover` rule here and overrides
// the selection fill, rather than being baked into one row.
//
// The fills and corners live on the cells, not the <tr>: with border-separate a
// row cannot clip its own rounded corners, but the end cells can. Every cell
// also carries a transparent 1px box so colouring it on hover never changes the
// row's height.
const tableIds = ["NODE-882", "NODE-882", "NODE-882", "NODE-882"];

function ActionButton({ onClick }: { onClick?: React.MouseEventHandler }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-xs p-1.5 text-(--cb-table-head-fg) transition-colors hover:text-(--cb-label-fg)"
      aria-label="Row actions"
    >
      <svg viewBox="0 0 3 12" fill="currentColor" aria-hidden="true" className="h-3 w-[3px]">
        <circle cx="1.5" cy="1.5" r="1.5" />
        <circle cx="1.5" cy="6" r="1.5" />
        <circle cx="1.5" cy="10.5" r="1.5" />
      </svg>
    </button>
  );
}

const tableColumns = [
  { key: "check", label: null, className: "w-[52px]" },
  { key: "id", label: "ID", className: "w-[160px]" },
  { key: "actions", label: "Actions", className: "w-[160px] text-center" },
];

function TableDemo() {
  const [selected, setSelected] = React.useState([false, true, true, true]);

  return (
    // 表格不收 max-w-full：table-fixed 的欄寬是寫死的 52/160/160，整張縮到比
    // 372 窄的時候欄位不會跟著縮，而是溢出被切掉（390 上 Actions 整欄不見）。
    // 讓它保持 372，外面那層才真的有東西可以捲。
    <div className="mx-auto w-full max-w-[372px] overflow-x-auto">
      <table className="w-[372px] table-fixed border-separate border-spacing-0 text-left">
        <thead>
          <tr>
            {tableColumns.map((column) => (
              <th
                key={column.key}
                className={cn(
                  "h-[46px] border-b border-(--cb-table-head-rule) px-4 align-middle",
                  "font-sans text-xs font-bold tracking-[1.5px] text-(--cb-table-head-fg)",
                  column.className,
                )}
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {tableIds.map((id, index) => {
            const isSelected = selected[index];
            // A run of selected rows reads as one block, so the rule between two
            // adjacent selected rows is dropped; the run still closes with one.
            const joinsNext = isSelected && (selected[index + 1] ?? false);
            const cell = cn(
              "h-[46px] border-y border-t-transparent px-4 align-middle",
              "font-sans text-sm text-(--cb-table-cell-fg)",
              isSelected
                ? "border-b-(--cb-table-row-border) bg-(--cb-table-row-selected-bg)"
                : "border-b-(--cb-table-rule)",
              joinsNext && "border-b-transparent",
              "group-hover:border-(--cb-table-row-border) group-hover:bg-(--cb-table-row-hover-bg)",
            );
            const toggle = () =>
              setSelected((prev) => prev.map((v, i) => (i === index ? !v : v)));

            return (
              // The row is the click target, which is what the full-width hover
              // tint promises. The checkbox and the action button stop propagation:
              // the checkbox already toggles through its own handler (letting the
              // click bubble as well would toggle twice and cancel out), and the
              // action button is a separate action, not a selection.
              <tr key={index} className="group cursor-pointer" onClick={toggle}>
                <td
                  className={cn(
                    cell,
                    "border-l border-l-transparent group-hover:rounded-l-xs group-hover:border-l-(--cb-table-row-border)",
                  )}
                >
                  <Checkbox
                    checked={isSelected}
                    onCheckedChange={toggle}
                    onClick={(event) => event.stopPropagation()}
                    aria-label={`Select ${id}`}
                  />
                </td>
                <td className={cell}>{id}</td>
                <td
                  className={cn(
                    cell,
                    "border-r border-r-transparent text-right",
                    "group-hover:rounded-r-xs group-hover:border-r-(--cb-table-row-border)",
                  )}
                >
                  <ActionButton onClick={(event) => event.stopPropagation()} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/* --------------------------------------- Page ---------------------------------------- */

export default function CheckboxPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">
            Checkbox
          </h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Checkbox
            允許使用者在一個預定義的選項集合中同時選取多個項目，或針對單一條款進行二元狀態的切換，複選框各個選項之間具備邏輯上的絕對獨立性，不會因其中一個選項的狀態變更而影響、干擾其他選項的選取。
          </p>
        </header>
      </Reveal>

      {/* Brand switcher + the previews it re-themes */}
      <BrandScope>
        <div className="flex flex-col gap-32">
          <Reveal>
            <ShowcaseSection
              title="01. Default States"
              code={`<Checkbox />\n<Checkbox defaultChecked />\n<Checkbox defaultChecked="indeterminate" />\n<Checkbox disabled />\n<Checkbox aria-invalid />`}
            >
              <PreviewPanel>
                <DefaultStatesDemo />
              </PreviewPanel>
              <PreviewPanel dark>
                <DefaultStatesDemo />
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>

          <Reveal>
            <ShowcaseSection
              title="02. With Description"
              code={`<label className="flex items-start gap-4">\n  <Checkbox checked />\n  <span className="flex flex-col gap-1">\n    <span className="text-sm/[20px]">Enable Quantum Encryption</span>\n    <span className="text-xs/[19.5px] text-muted-foreground">\n      Secures data packets using crystalline lattice algorithms…\n    </span>\n  </span>\n</label>`}
            >
              <PreviewPanel>
                <DescriptionDemo />
              </PreviewPanel>
              <PreviewPanel dark>
                <DescriptionDemo dark />
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>

          <Reveal>
            <ShowcaseSection
              title="03. Group Style"
              code={`<label className="flex items-center gap-3 border-b pb-3">\n  <Checkbox checked="indeterminate" />\n  <span>SELECT ALL MODULES</span>\n</label>\n<div className="flex flex-col gap-4 pl-8">\n  <label><Checkbox checked /> Thermal Regulatory Unit</label>\n  <label><Checkbox /> Kinetic Buffer System</label>\n  <label><Checkbox checked /> Auxiliary Core Link</label>\n</div>`}
            >
              <PreviewPanel className="flex-col items-stretch gap-8">
                <GroupStyleDemo />
              </PreviewPanel>
              <PreviewPanel dark className="flex-col items-stretch gap-8">
                <GroupStyleDemo dark />
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>

          <Reveal>
            <ShowcaseSection
              title="04. Table Integration"
              code={`<table className="border-separate border-spacing-0">\n  <thead>\n    <tr><th className="w-[52px]" /><th>ID</th><th>Actions</th></tr>\n  </thead>\n  <tbody>\n    {rows.map((row) => (\n      <tr className="cursor-pointer" onClick={toggle}>\n        <td>\n          <Checkbox checked={row.selected} onCheckedChange={toggle}\n            onClick={(e) => e.stopPropagation()} />\n        </td>\n        <td>NODE-882</td>\n        <td className="text-right">\n          <ActionButton onClick={(e) => e.stopPropagation()} />\n        </td>\n      </tr>\n    ))}\n  </tbody>\n</table>`}
            >
              <PreviewPanel className="flex-col items-stretch gap-4">
                <TableDemo />
              </PreviewPanel>
              <PreviewPanel dark className="flex-col items-stretch gap-4">
                <TableDemo />
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>
        </div>
      </BrandScope>

      <Reveal>
        <PropsTable of={["Checkbox"]} />
      </Reveal>
    </div>
  );
}
