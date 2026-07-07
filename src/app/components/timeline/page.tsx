import {
  Timeline,
  TimelineItem,
  TimelineContent,
  TimelineHeader,
  TimelineTitle,
  TimelineTime,
  TimelineDescription,
} from "@/registry/syncai/ui/timeline";
import { Badge } from "@/registry/syncai/ui/badge";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

/* --------------------------------------------- 01. History --------------------------------------------- */

const historySteps = [
  {
    status: "done" as const,
    title: "Project Initiated",
    time: "Oct 12, 2025",
    description: "Initial requirements gathering and stakeholder alignment meetings completed. Project scope defined and approved.",
  },
  {
    status: "done" as const,
    title: "Brand Guidelines Defined",
    time: "Oct 15, 2025",
    description: "Visual language, color palette, and core typography system established for the new platform identity.",
  },
  {
    status: "current" as const,
    title: "Design System v1.0",
    time: "Current Step",
    description: "Constructing the foundational component library including buttons, inputs, and layout primitives.",
  },
  {
    status: "pending" as const,
    title: "High-fidelity Prototyping",
    time: "Oct 28, 2025",
    description: "Developing interactive prototypes for the user onboarding flow and dashboard experience.",
  },
  {
    status: "pending" as const,
    title: "User Testing & Refinement",
    time: "Nov 05, 2025",
    description: "Gathering feedback from beta users and iterating on UX based on observed behaviors.",
  },
];

function HistoryDemo() {
  return (
    <Timeline className="max-w-125">
      {historySteps.map((step) => (
        <TimelineItem key={step.title} status={step.status}>
          <TimelineContent className="gap-1">
            <TimelineHeader>
              <TimelineTitle>{step.title}</TimelineTitle>
              <TimelineTime>{step.time}</TimelineTime>
            </TimelineHeader>
            <TimelineDescription>{step.description}</TimelineDescription>
          </TimelineContent>
        </TimelineItem>
      ))}
    </Timeline>
  );
}

/* --------------------------------------------- 02. Version --------------------------------------------- */

function VersionPill({ version, current, dark }: { version: string; current?: boolean; dark?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex w-fit shrink-0 items-center rounded-full px-2.5 py-1 font-ui text-xs font-bold whitespace-nowrap",
        current
          ? dark
            ? "bg-white text-(--neutral-900)"
            : "bg-primary text-primary-foreground"
          : dark
            ? "bg-[#1e293b] text-[#94a3b8]"
            : "bg-[#f3f4f6] text-[#4b5563]",
      )}
    >
      {version}
    </span>
  );
}

function ChangelogGroup({
  tone,
  label,
  items,
}: {
  tone: "success" | "info" | "warning";
  label: string;
  items: string[];
}) {
  return (
    <div className="flex flex-col gap-3">
      <Badge variant={tone} tone="solid" size="sm" className="h-5 w-fit rounded-lg px-4 text-[10px] normal-case tracking-normal">
        {label}
      </Badge>
      <ul className="flex flex-col gap-2">
        {items.map((text) => (
          <li key={text} className="flex gap-2.5 text-sm text-muted-foreground">
            <span aria-hidden="true" className="text-(--neutral-400)">
              •
            </span>
            <span className="flex-1">{text}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const versionReleases = [
  {
    version: "v2.4.0",
    status: "current" as const,
    title: "Release v2.4.0",
    latest: true,
    released: "Released Today",
    groups: [
      {
        tone: "success" as const,
        label: "New",
        items: ["New Timeline component with interactive states", "Complete dark mode support across all modules"],
      },
      {
        tone: "info" as const,
        label: "Improved",
        items: ["Core performance optimizations for large datasets", "Enhanced accessibility compliance for screen readers"],
      },
    ],
  },
  {
    version: "v2.3.1",
    status: "pending" as const,
    title: "Release v2.3.1",
    latest: false,
    released: "Released 2 weeks ago",
    groups: [
      {
        tone: "warning" as const,
        label: "Improved",
        items: ["Critical authentication bypass vulnerability", "Date formatting inconsistency in regional settings"],
      },
    ],
  },
  {
    version: "v2.3.0",
    status: "pending" as const,
    title: "Release v2.3.0",
    latest: false,
    released: "Released 1 month ago",
    groups: [
      { tone: "success" as const, label: "New", items: ["Customizable dashboard widgets for workspace tracking"] },
      { tone: "info" as const, label: "Improved", items: ["Refined mobile layout for smoother navigation"] },
    ],
  },
];

function VersionDemo({ dark }: { dark?: boolean }) {
  return (
    <Timeline className="max-w-140 gap-8">
      {versionReleases.map((release) => (
        <TimelineItem
          key={release.version}
          status={release.status}
          size="compact"
          label={<VersionPill version={release.version} current={release.status === "current"} dark={dark} />}
        >
          <TimelineContent className="gap-4">
            <div className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-3">
                <TimelineTitle
                  className={cn(release.latest ? "text-lg font-bold" : "text-base font-semibold", "tracking-[-0.2px]")}
                >
                  {release.title}
                </TimelineTitle>
                {release.latest ? (
                  <Badge variant="error" tone="soft">
                    Latest
                  </Badge>
                ) : null}
              </div>
              <TimelineTime className="text-[13px]">{release.released}</TimelineTime>
            </div>
            <div className="flex flex-col gap-6">
              {release.groups.map((group) => (
                <ChangelogGroup key={group.label + group.items[0]} tone={group.tone} label={group.label} items={group.items} />
              ))}
            </div>
          </TimelineContent>
        </TimelineItem>
      ))}
    </Timeline>
  );
}

/* --------------------------------------------------- Page --------------------------------------------------- */

export default function TimelinePage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <p className="font-ui text-xs font-bold uppercase tracking-[2.4px] text-(--fc-eyebrow)">
            Components &gt; <span>Timeline</span>
          </p>
          <h1 className="font-brand text-6xl font-black tracking-[2px] text-(--fc-anchor-grey)">Timeline</h1>
          <p className="max-w-prose text-lg leading-[1.6] text-(--fc-body)">
            Timeline 元件用於將非同步的事件、任務或歷史紀錄，依據時間先後順序進行垂直或水平的鏈接呈現，能將破碎的日誌轉化為具備高易讀性的流暢故事線。
          </p>
        </header>
      </Reveal>

      {/* Showcase sections */}
      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. History"
            code={`<Timeline>\n  <TimelineItem status="done">\n    <TimelineContent>\n      <TimelineHeader>\n        <TimelineTitle>Project Initiated</TimelineTitle>\n        <TimelineTime>Oct 12, 2025</TimelineTime>\n      </TimelineHeader>\n      <TimelineDescription>\n        Initial requirements gathering and stakeholder alignment meetings completed.\n      </TimelineDescription>\n    </TimelineContent>\n  </TimelineItem>\n  <TimelineItem status="current">...</TimelineItem>\n  <TimelineItem status="pending">...</TimelineItem>\n</Timeline>`}
          >
            <PreviewPanel className="flex-col items-stretch">
              <HistoryDemo />
            </PreviewPanel>
            <PreviewPanel dark className="flex-col items-stretch">
              <HistoryDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Version"
            code={`<Timeline>\n  <TimelineItem\n    status="current"\n    size="compact"\n    label={<VersionPill>v2.4.0</VersionPill>}\n  >\n    <TimelineContent>\n      <TimelineTitle>Release v2.4.0</TimelineTitle>\n      <Badge variant="error" tone="soft">Latest</Badge>\n      <TimelineTime>Released Today</TimelineTime>\n      {/* changelog groups: New / Improved */}\n    </TimelineContent>\n  </TimelineItem>\n  <TimelineItem status="pending" size="compact" label={<VersionPill>v2.3.1</VersionPill>}>...</TimelineItem>\n</Timeline>`}
          >
            <PreviewPanel className="flex-col items-stretch">
              <VersionDemo />
            </PreviewPanel>
            <PreviewPanel dark className="flex-col items-stretch">
              <VersionDemo dark />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>
    </div>
  );
}
