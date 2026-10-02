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
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

/* --------------------------------------------- 01. History ---------------------------------------------
 * 493:8701 — a 24 rail 16 from its content, the track held at 140 so a
 * two-line row and a three-line one keep the same rhythm, and the content
 * stacked 4 apart over 32 of breathing room. */

const historySteps = [
  {
    status: "done" as const,
    title: "Project Initiated",
    time: "Oct 12, 2025",
    description:
      "Initial requirements gathering and stakeholder alignment meetings completed. Project scope defined and approved.",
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
    // 336 is what the file's 464 panel leaves inside its 64 of side padding.
    <Timeline className="mx-auto max-w-[336px]">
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

/* --------------------------------------------- 02. Version ---------------------------------------------
 * 493:8525 — an 80 column for the version pill, the rail, then the release
 * itself. The changelog tags are the same three fills in both modes (493:8629
 * draws the dark "New" with light's own green), so they are literals here
 * rather than tokens; everything that does change by mode is a --timeline-*. */

function VersionPill({ version, current }: { version: string; current?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex w-fit shrink-0 items-center rounded-full px-2.5 py-1 font-sans text-xs font-bold whitespace-nowrap",
        current
          ? "bg-(--timeline-pill-current-bg) text-(--timeline-pill-current-fg)"
          : "bg-(--timeline-pill-bg) text-(--timeline-pill-fg)",
      )}
    >
      {version}
    </span>
  );
}

/* The three tags are Badge's own solid tones, not new colours: success is
 * var(--semantic-success), info is var(--semantic-info), and warning is var(--semantic-warning) over #333 — exactly what
 * 493:8542 / 493:8552 / 493:8575 draw. size="sm" already gives the file's 20
 * tall, 10px bold and 8 radius; only the 12 of side padding and the caps
 * tracking that comes with that size need saying. */
const tagVariant = {
  new: "success",
  improved: "info",
  fixed: "warning",
} as const;

function ChangelogGroup({
  tone,
  label,
  items,
}: {
  tone: keyof typeof tagVariant;
  label: string;
  items: string[];
}) {
  return (
    <div className="flex flex-col gap-3">
      <Badge variant={tagVariant[tone]} tone="solid" size="sm" className="px-3 tracking-normal">
        {label}
      </Badge>
      <ul className="flex flex-col gap-2">
        {items.map((text) => (
          <li key={text} className="flex items-start gap-2.5 text-sm">
            <span aria-hidden="true" className="shrink-0 text-(--timeline-bullet-fg)">
              •
            </span>
            <span className="flex-1 leading-5 text-(--timeline-body-fg)">{text}</span>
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
        tone: "new" as const,
        label: "New",
        items: ["New Timeline component with interactive states", "Complete dark mode support across all modules"],
      },
      {
        tone: "improved" as const,
        label: "Improved",
        items: [
          "Core performance optimizations for large datasets",
          "Enhanced accessibility compliance for screen readers",
        ],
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
        // 493:8575 tags this one amber where every other "Improved" is blue —
        // the row is a fix release wearing the Improved label.
        tone: "fixed" as const,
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
      { tone: "new" as const, label: "New", items: ["Customizable dashboard widgets for workspace tracking"] },
      { tone: "improved" as const, label: "Improved", items: ["Refined mobile layout for smoother navigation"] },
    ],
  },
];

function VersionDemo() {
  return (
    <Timeline className="mx-auto max-w-[832px]">
      {versionReleases.map((release) => (
        <TimelineItem
          key={release.version}
          status={release.status}
          size="compact"
          label={<VersionPill version={release.version} current={release.status === "current"} />}
        >
          <TimelineContent>
            <div className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-3">
                <TimelineTitle
                  // text-xl, not text-[20px]: 20 is a step on the scale, and
                  // spelling it as an arbitrary value also dropped the leading
                  // that came with text-sm, leaving the title to inherit 1.5.
                  // 24 is the even neighbour of the 23 the file's own text node
                  // measures at its normal leading.
                  className={
                    release.latest ? "text-xl leading-6 font-bold tracking-[-0.2px]" : "text-base font-semibold"
                  }
                >
                  {release.title}
                </TimelineTitle>
                {release.latest ? (
                  // Badge's soft error pair is the file's tag exactly — #F7E8E8
                  // light, rgba(175,90,90,.18) dark — and md is its 24/16/12.
                  // Only the light text differs: 493:8538 draws #7D3D4A where
                  // the shared token is #AF5A5A, which is the darker, readable
                  // end of the same red, so that one value stays a token here.
                  <Badge variant="error" tone="soft" className="text-(--timeline-latest-fg)">
                    Latest
                  </Badge>
                ) : null}
              </div>
              <TimelineTime>{release.released}</TimelineTime>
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
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Timeline</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Timeline
            是用於將非同步的事件、任務或歷史紀錄，依據時間先後順序進行垂直或水平鏈接呈現的追溯元件，透過節點、連線與狀態色票的緊密結合，能將破碎的系統日誌或歷史版本，轉化為具備高易讀性的流暢故事線。
          </p>
        </header>
      </Reveal>

      {/* Showcase sections */}
      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. History"
            code={`<Timeline>\n  <TimelineItem status="done">\n    <TimelineContent className="gap-1">\n      <TimelineHeader>\n        <TimelineTitle>Project Initiated</TimelineTitle>\n        <TimelineTime>Oct 12, 2025</TimelineTime>\n      </TimelineHeader>\n      <TimelineDescription>\n        Initial requirements gathering and stakeholder alignment meetings completed.\n      </TimelineDescription>\n    </TimelineContent>\n  </TimelineItem>\n  <TimelineItem status="current">...</TimelineItem>\n  <TimelineItem status="pending">...</TimelineItem>\n</Timeline>`}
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
            // 493:8523 stacks the two modes full width rather than side by
            // side — a release row is 832 wide and will not halve.
            previewClassName="sm:grid-cols-1"
            code={`<Timeline>\n  <TimelineItem\n    status="current"\n    size="compact"\n    label={<VersionPill version="v2.4.0" current />}\n  >\n    <TimelineContent>\n      <div>\n        <TimelineTitle>Release v2.4.0</TimelineTitle>\n        <span>Latest</span>\n        <TimelineTime>Released Today</TimelineTime>\n      </div>\n      {/* changelog groups: New / Improved */}\n    </TimelineContent>\n  </TimelineItem>\n  <TimelineItem status="pending" size="compact" label={<VersionPill version="v2.3.1" />}>...</TimelineItem>\n</Timeline>`}
          >
            <PreviewPanel className="flex-col items-stretch">
              <VersionDemo />
            </PreviewPanel>
            <PreviewPanel dark className="flex-col items-stretch">
              <VersionDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>

      <Reveal>
        <PropsTable of={["TimelineItem"]} />
      </Reveal>
    </div>
  );
}
