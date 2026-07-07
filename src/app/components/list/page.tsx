import { Package, ChevronRight } from "lucide-react";
import {
  List,
  ListItem,
  ListItemLeading,
  ListItemContent,
  ListItemTitle,
  ListItemDescription,
  ListItemMeta,
  ListItemTrailing,
} from "@/registry/syncai/ui/list";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

/* -------------------------------------- 01. Divided Style -------------------------------------- */

const dividedRows = [
  { title: "Security Breach Detected", description: "Unauthorized access attempt", meta: "2 min ago" },
  { title: "Security Breach Detected", description: "Unauthorized access attempt", meta: "2 min ago" },
];

function DividedDemo({ dark }: { dark?: boolean }) {
  return (
    <List variant="divided" className="max-w-105">
      {dividedRows.map((row, i) => (
        <ListItem key={i} variant="divided" interactive>
          <ListItemLeading>
            <Package className={cn("size-4.5", dark ? "text-white" : "text-primary")} aria-hidden="true" />
          </ListItemLeading>
          <ListItemContent>
            <ListItemTitle>{row.title}</ListItemTitle>
            <ListItemDescription>{row.description}</ListItemDescription>
            <ListItemMeta>{row.meta}</ListItemMeta>
          </ListItemContent>
          <ListItemTrailing>
            <ChevronRight className="size-3.5 text-muted-foreground" aria-hidden="true" />
          </ListItemTrailing>
        </ListItem>
      ))}
    </List>
  );
}

/* ---------------------------------------- 02. Card Style ---------------------------------------- */

const cardRows = [
  { title: "Security Breach Detected", description: "Unauthorized access attempt in Sector-G.", meta: "2 min ago" },
  { title: "Core Sync Initiated", description: "Database clusters synchronizing with backup.", meta: "15 min ago" },
  { title: "Core Sync Initiated", description: "Database clusters synchronizing with backup.", meta: "15 min ago" },
];

function CardStyleDemo() {
  return (
    <List variant="card" className="max-h-62.5 max-w-105 overflow-hidden">
      {cardRows.map((row, i) => (
        <ListItem key={i} variant="card">
          <ListItemContent>
            <ListItemTitle>{row.title}</ListItemTitle>
            <ListItemDescription>{row.description}</ListItemDescription>
            <ListItemMeta>{row.meta}</ListItemMeta>
          </ListItemContent>
        </ListItem>
      ))}
    </List>
  );
}

/* --------------------------------------------- Page --------------------------------------------- */

export default function ListPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <p className="font-ui text-xs font-bold uppercase tracking-[2.4px] text-(--fc-eyebrow)">
            Components &gt; <span>List</span>
          </p>
          <h1 className="font-brand text-6xl font-black tracking-[2px] text-(--fc-anchor-grey)">List</h1>
          <p className="max-w-prose text-lg leading-[1.6] text-(--fc-body)">
            List 專注於快速縱向掃描、輕量級資訊分層、以及直覺性的功能導航，根據各式應用情境，自由置入任何所需的按鈕、圖示、勾選框或數據，達成萬物皆可嵌入的彈性。
          </p>
        </header>
      </Reveal>

      {/* Showcase sections */}
      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Divided Style"
            code={`<List variant="divided">\n  <ListItem interactive>\n    <ListItemLeading>\n      <Package />\n    </ListItemLeading>\n    <ListItemContent>\n      <ListItemTitle>Security Breach Detected</ListItemTitle>\n      <ListItemDescription>Unauthorized access attempt</ListItemDescription>\n      <ListItemMeta>2 min ago</ListItemMeta>\n    </ListItemContent>\n    <ListItemTrailing>\n      <ChevronRight />\n    </ListItemTrailing>\n  </ListItem>\n  <ListItem interactive>...</ListItem>\n</List>`}
          >
            <PreviewPanel className="flex-col items-stretch">
              <DividedDemo />
            </PreviewPanel>
            <PreviewPanel dark className="flex-col items-stretch">
              <DividedDemo dark />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Card Style"
            code={`<List variant="card">\n  <ListItem variant="card">\n    <ListItemContent>\n      <ListItemTitle>Security Breach Detected</ListItemTitle>\n      <ListItemDescription>Unauthorized access attempt in Sector-G.</ListItemDescription>\n      <ListItemMeta>2 min ago</ListItemMeta>\n    </ListItemContent>\n  </ListItem>\n  <ListItem variant="card">...</ListItem>\n</List>`}
          >
            <PreviewPanel className="flex-col items-stretch">
              <CardStyleDemo />
            </PreviewPanel>
            <PreviewPanel dark className="flex-col items-stretch">
              <CardStyleDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>
    </div>
  );
}
