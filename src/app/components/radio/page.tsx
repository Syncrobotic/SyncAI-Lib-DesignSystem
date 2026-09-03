"use client";

import { RadioGroup, RadioGroupItem } from "@/registry/syncai/ui/radio-group";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

const brandTabs = [
  { label: "SYNCROBOTIC", active: true },
  { label: "ORBIE", active: false },
  { label: "LOCALMIND", active: false },
];

/* ------------------------------- 01. Default States ------------------------------- */

function StateRow({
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
    <label className={cn("flex w-full items-center gap-4", disabled && "opacity-40")}>
      <RadioGroupItem value={value} disabled={disabled} aria-invalid={invalid || undefined} />
      <span className={cn("font-sans text-sm", invalid ? "text-destructive" : "text-foreground")}>{label}</span>
    </label>
  );
}

function DefaultStatesDemo() {
  return (
    <RadioGroup defaultValue="selected" className="flex w-full flex-col gap-6">
      <StateRow value="unselected" label="Unselected" />
      <StateRow value="selected" label="Selected" />
      <StateRow value="disabled" label="Disabled" disabled />
      <StateRow value="error" label="Error State" invalid />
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
        "flex w-full items-start gap-5 rounded-xl border border-border bg-card p-[17px] shadow-e1 transition-colors",
        "has-data-[state=checked]:border-primary/40 has-data-[state=checked]:bg-primary/5",
      )}
    >
      <RadioGroupItem value={value} className="mt-0.5" />
      <span className="flex flex-col gap-2">
        <span className="font-sans text-sm font-bold text-foreground">{title}</span>
        <span className="font-sans text-xs leading-relaxed text-muted-foreground">{description}</span>
      </span>
    </label>
  );
}

function DescriptionDemo({ dark }: { dark?: boolean }) {
  const items = dark ? darkDescriptionItems : lightDescriptionItems;
  return (
    <RadioGroup defaultValue={items[0].value} className="flex w-full max-w-[360px] flex-col gap-3">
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
      <span className="font-sans text-xs text-muted-foreground peer-data-[state=checked]:font-bold peer-data-[state=checked]:text-foreground">
        {label}
      </span>
    </label>
  );
}

function LabeledRadioStack({ value, label }: { value: string; label: string }) {
  return (
    <label className="flex items-center gap-3">
      <RadioGroupItem value={value} />
      <span className="font-sans text-xs text-muted-foreground peer-data-[state=checked]:font-bold peer-data-[state=checked]:text-foreground">
        {label}
      </span>
    </label>
  );
}

function LayoutVariationsDemo() {
  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex w-full flex-col gap-3">
        <p className="font-sans text-[10px] font-bold tracking-[1px] text-muted-foreground uppercase">
          Horizontal Alignment
        </p>
        <RadioGroup defaultValue="auto" className="flex items-center gap-8 rounded-lg bg-muted/40 p-6">
          <LabeledRadio value="auto" label="Auto" />
          <LabeledRadio value="manual" label="Manual" />
          <LabeledRadio value="remote" label="Remote" />
        </RadioGroup>
      </div>
      <div className="flex w-full flex-col gap-3">
        <p className="font-sans text-[10px] font-bold tracking-[1px] text-muted-foreground uppercase">
          Vertical Stacking
        </p>
        <RadioGroup defaultValue="cloud" className="flex flex-col gap-4 rounded-lg bg-muted/40 p-6">
          <LabeledRadioStack value="cloud" label="Cloud Architecture" />
          <LabeledRadioStack value="local" label="Local Instance" />
          <LabeledRadioStack value="hybrid" label="Hybrid Gateway" />
        </RadioGroup>
      </div>
    </div>
  );
}

/* ------------------------------ 04. Server Node Selection ------------------------------ */

type NodeStatus = { label: string; dot: string };
type NodeItem = {
  value: string;
  name: string;
  location: string;
  status: NodeStatus;
  metaLabels: [string, string, string];
  metaValues: [string, string, string];
};

const lightNodes: NodeItem[] = [
  {
    value: "alpha-9",
    name: "Node Alpha-9",
    location: "Primary Cluster • San Francisco",
    status: { label: "Optimal", dot: "#22c55e" },
    metaLabels: ["Status", "Latency", "Uptime"],
    metaValues: ["Optimal", "12ms", "99.98%"],
  },
  {
    value: "zeta-2",
    name: "Node Zeta-2",
    location: "Secondary Cluster • Stockholm",
    status: { label: "Stable", dot: "#22c55e" },
    metaLabels: ["Status", "Latency", "Uptime"],
    metaValues: ["Stable", "42ms", "99.45%"],
  },
  {
    value: "gamma-4",
    name: "Node Gamma-4",
    location: "Backup Cluster • Tokyo",
    status: { label: "Standby", dot: "#f59e0b" },
    metaLabels: ["Status", "Latency", "Uptime"],
    metaValues: ["Standby", "128ms", "98.92%"],
  },
];

const darkNodes: NodeItem[] = [
  {
    value: "void-01",
    name: "Void Core 01",
    location: "Quantum Fabric • Geo-Station",
    status: { label: "Active", dot: "#4ade80" },
    metaLabels: ["Status", "Ping", "Load"],
    metaValues: ["Active", "2ms", "14%"],
  },
  {
    value: "deepsea-9",
    name: "Deep Sea-9",
    location: "Benthic Array • Pacific",
    status: { label: "Offline", dot: "#ff6f63" },
    metaLabels: ["Status", "Ping", "Load"],
    metaValues: ["Offline", "512ms", "0%"],
  },
  {
    value: "nebula-07",
    name: "Nebula Core 07",
    location: "Deep Space • Lagrange Point",
    status: { label: "Syncing", dot: "#60a5fa" },
    metaLabels: ["Status", "Ping", "Load"],
    metaValues: ["Syncing", "18ms", "45%"],
  },
];

function NodeCard({ value, name, location, status, metaLabels, metaValues }: NodeItem) {
  return (
    <label
      className={cn(
        "group flex w-full flex-col gap-4 rounded-xl border border-border bg-card p-5.25 shadow-e1 transition-colors",
        "has-data-[state=checked]:border-primary/40 has-data-[state=checked]:bg-primary/5",
      )}
    >
      <div className="flex w-full items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <RadioGroupItem value={value} className="mt-0.5" />
          <div className="flex flex-col gap-0.5">
            <span className="font-sans text-sm font-bold text-foreground">{name}</span>
            <span className="font-sans text-[10px] text-muted-foreground">{location}</span>
          </div>
        </div>
        <span className="hidden shrink-0 rounded px-2 py-1 font-sans text-[9px] font-bold tracking-[0.9px] text-primary uppercase group-has-data-[state=checked]:block">
          Selected
        </span>
      </div>
      <div className="flex gap-10 border-t border-border/60 pt-3">
        {metaLabels.map((label, index) => (
          <div key={label} className="flex flex-col gap-1">
            <span className="font-sans text-[8px] tracking-[0.8px] text-muted-foreground uppercase">{label}</span>
            <span className="flex items-center gap-1 font-sans text-[10px] text-foreground">
              {index === 0 ? (
                <span className="size-1 shrink-0 rounded-full" style={{ backgroundColor: status.dot }} aria-hidden="true" />
              ) : null}
              {metaValues[index]}
            </span>
          </div>
        ))}
      </div>
    </label>
  );
}

function NodeSelectionDemo({ dark }: { dark?: boolean }) {
  const nodes = dark ? darkNodes : lightNodes;
  return (
    <RadioGroup defaultValue={nodes[0].value} className="flex w-full flex-col gap-2">
      {nodes.map((node) => (
        <NodeCard key={node.value} {...node} />
      ))}
    </RadioGroup>
  );
}

/* --------------------------------------- Page ---------------------------------------- */

export default function RadioPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <p className="font-sans text-xs font-bold uppercase tracking-[2.4px] text-(--fc-eyebrow)">
            Components &gt; <span>Radio</span>
          </p>
          <h1 className="font-brand text-6xl font-black tracking-[2px] text-(--fc-anchor-grey)">Radio</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            單選按鈕用於在兩個或多個選項中選取「唯一」的結果，確保用戶在特定的操作路徑上只有一個明確的指向，與複選框（Checkbox）的多選邏輯不同，單選按鈕強調的是選項之間的競爭關係與最終決策的唯一性。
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

        <Reveal>
          <ShowcaseSection
            title="04. Server Node Selection"
            code={`<RadioGroup defaultValue="alpha-9">\n  {nodes.map((node) => (\n    <label key={node.value}>\n      <RadioGroupItem value={node.value} />\n      <span>{node.name}</span>\n      <span>{node.location}</span>\n      <div>STATUS / LATENCY / UPTIME</div>\n    </label>\n  ))}\n</RadioGroup>`}
          >
            <PreviewPanel className="items-start">
              <NodeSelectionDemo />
            </PreviewPanel>
            <PreviewPanel dark className="items-start">
              <NodeSelectionDemo dark />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>
    </div>
  );
}
