"use client";

import { MoreVertical } from "lucide-react";
import { Checkbox } from "@/registry/syncai/ui/checkbox";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

const brandTabs = [
  { label: "SYNCROBOTIC", active: true },
  { label: "ORBIE", active: false },
  { label: "LOCALMIND", active: false },
];

/* ------------------------------- 01. Default States ------------------------------- */

type CheckboxState = "unchecked" | "checked" | "indeterminate" | "disabled" | "error";

function StateRow({ state, label }: { state: CheckboxState; label: string }) {
  return (
    <div className={cn("flex w-full items-center gap-4", state === "disabled" && "opacity-30")}>
      {state === "checked" && <Checkbox checked />}
      {state === "indeterminate" && <Checkbox checked="indeterminate" />}
      {state === "disabled" && <Checkbox disabled />}
      {state === "error" && <Checkbox aria-invalid />}
      {state === "unchecked" && <Checkbox />}
      <p
        className={cn(
          "font-sans text-[10px] font-bold tracking-[0.5px] uppercase",
          state === "error" ? "text-destructive" : "text-muted-foreground",
        )}
      >
        {label}
      </p>
    </div>
  );
}

function DefaultStatesDemo() {
  return (
    <div className="flex w-full flex-col gap-6">
      <StateRow state="unchecked" label="Unchecked" />
      <StateRow state="checked" label="Checked" />
      <StateRow state="indeterminate" label="Indet." />
      <StateRow state="disabled" label="Disabled" />
      <StateRow state="error" label="Error" />
    </div>
  );
}

/* ------------------------------ 02. With Description ------------------------------ */

function DescriptionDemo({ dark }: { dark?: boolean }) {
  return (
    <label className="flex w-full max-w-[320px] items-start gap-3">
      <Checkbox checked className="mt-0.5" />
      <span className="flex flex-col gap-1.5">
        <span className="font-sans text-sm font-bold text-foreground">
          {dark ? "Bioluminescent Telemetry" : "Enable Quantum Encryption"}
        </span>
        <span className="font-sans text-xs leading-relaxed text-muted-foreground">
          {dark
            ? "Enables high-vis reporting modules designed for deep-layer node synchronization in total darkness."
            : "Secures data packets using crystalline lattice algorithms for impenetrable security during atmospheric transitions."}
        </span>
      </span>
    </label>
  );
}

/* --------------------------------- 03. Group Style --------------------------------- */

function GroupItem({ label, checked }: { label: string; checked: boolean }) {
  return (
    <label className="flex items-center gap-3">
      <Checkbox checked={checked} />
      <span className="font-sans text-sm text-foreground">{label}</span>
    </label>
  );
}

function GroupStyleDemo({ dark }: { dark?: boolean }) {
  const heading = dark ? "SUB-OCEANIC CLUSTER" : "SELECT ALL MODULES";
  const items = dark
    ? [
        { label: "Pressure Seal V-1", checked: true },
        { label: "Oxygen Cycle Vent", checked: false },
        { label: "Luminescent Beacon", checked: true },
      ]
    : [
        { label: "Thermal Regulatory Unit", checked: true },
        { label: "Kinetic Buffer System", checked: false },
        { label: "Auxiliary Core Link", checked: true },
      ];

  return (
    <div className="flex w-full max-w-[320px] flex-col gap-4">
      <label className="flex items-center gap-3 border-b border-border pb-3.5">
        <Checkbox checked="indeterminate" />
        <span className="font-sans text-xs font-bold tracking-[1.2px] text-foreground uppercase">{heading}</span>
      </label>
      <div className="flex flex-col gap-4 pl-8">
        {items.map((item) => (
          <GroupItem key={item.label} label={item.label} checked={item.checked} />
        ))}
      </div>
    </div>
  );
}

/* ------------------------------- 04. Table Integration ------------------------------ */

const tableRows = [{ checked: false }, { checked: true }, { checked: true }, { checked: true }];

function TableDemo() {
  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full min-w-[360px] border-collapse">
        <thead>
          <tr className="border-b border-border text-left">
            <th className="w-10 py-3" />
            <th className="py-3 font-sans text-xs font-bold tracking-[1.5px] text-muted-foreground uppercase">ID</th>
            <th className="py-3 text-center font-sans text-xs font-bold tracking-[1.5px] text-muted-foreground uppercase">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {tableRows.map((row, index) => (
            <tr
              key={index}
              className={cn(
                "border-b border-border/60",
                row.checked && "bg-primary/5",
              )}
            >
              <td className="py-3 pl-1">
                <Checkbox checked={row.checked} />
              </td>
              <td className="py-3 font-sans text-sm text-foreground">NODE-882</td>
              <td className="py-3 text-right">
                <button
                  type="button"
                  className="rounded p-1.5 text-muted-foreground transition-colors hover:text-foreground"
                  aria-label="Row actions"
                >
                  <MoreVertical className="size-4" aria-hidden="true" />
                </button>
              </td>
            </tr>
          ))}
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
          <p className="font-sans text-xs font-bold uppercase tracking-[2.4px] text-(--fc-eyebrow)">
            Components &gt; <span>Checkbox</span>
          </p>
          <h1 className="font-brand text-6xl font-black tracking-[2px] text-(--fc-anchor-grey)">Checkbox</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            複選框允許用戶在一個預定義的選項集合中同時選取多項，或針對單一條款進行二元狀態（開啟/關閉）的切換，與單選按鈕（Radio）不同，複選框各個選項之間具備邏輯上的獨立性，不會因其中一項的變動而影響其他選項。
          </p>
        </header>
      </Reveal>

      {/* Brand switcher */}
      <div className="inline-flex w-fit items-start rounded-[8px] border border-(--neutral-200) bg-(--neutral-100) p-[5px]">
        {brandTabs.map((tab) => (
          <span
            key={tab.label}
            className={`rounded-[4px] px-6 py-2 font-sans text-xs font-bold tracking-[1.2px] uppercase ${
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
            title="01. Default States"
            code={`<Checkbox />\n<Checkbox checked />\n<Checkbox checked="indeterminate" />\n<Checkbox disabled />\n<Checkbox aria-invalid />`}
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
            code={`<label className="flex items-start gap-3">\n  <Checkbox checked />\n  <span>\n    <span className="font-bold">Enable Quantum Encryption</span>\n    <span className="text-muted-foreground">Secures data packets using crystalline lattice algorithms...</span>\n  </span>\n</label>`}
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
            code={`<label className="flex items-center gap-3 border-b pb-3.5">\n  <Checkbox checked="indeterminate" />\n  <span>SELECT ALL MODULES</span>\n</label>\n<div className="flex flex-col gap-4 pl-8">\n  <label><Checkbox checked />Thermal Regulatory Unit</label>\n  <label><Checkbox />Kinetic Buffer System</label>\n  <label><Checkbox checked />Auxiliary Core Link</label>\n</div>`}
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
            code={`<table>\n  <thead>\n    <tr><th /><th>ID</th><th>Actions</th></tr>\n  </thead>\n  <tbody>\n    {rows.map((row) => (\n      <tr>\n        <td><Checkbox checked={row.checked} /></td>\n        <td>NODE-882</td>\n        <td><MoreVertical /></td>\n      </tr>\n    ))}\n  </tbody>\n</table>`}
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
    </div>
  );
}
