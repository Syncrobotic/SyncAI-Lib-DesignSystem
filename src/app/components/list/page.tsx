"use client";

import * as React from "react";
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
import { Checkbox } from "@/registry/syncai/ui/checkbox";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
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
  // Clicking anywhere on a card checks it, so the row — not the box inside it —
  // is the control: it carries role="checkbox" and the checked state, takes the
  // one tab stop, and the box is left as the visual, its clicks bubbling up.
  // Being checked also holds the row in the Active treatment 115:2324 draws.
  const [checked, setChecked] = React.useState(() => cardRows.map(() => false));
  const toggle = (index: number) =>
    setChecked((prev) => prev.map((value, i) => (i === index ? !value : value)));

  return (
    // 193:7271 is a 250 viewport holding 295 of rows, so the feed scrolls —
    // it had been overflow-hidden, which clipped the third row with no way to
    // reach it. No visible scrollbar: the file draws none, and a platform bar
    // would put a grey stripe down the card.
    <List
      variant="card"
      className={cn(
        "max-h-62.5 max-w-105 overflow-y-auto overscroll-contain",
        "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
      )}
    >
      {cardRows.map((row, i) => (
        <ListItem
          key={i}
          variant="card"
          interactive
          selected={checked[i]}
          onClick={() => toggle(i)}
          role="checkbox"
          aria-checked={checked[i]}
          aria-label={`選取 ${row.title}`}
        >
          {/* I989:11657;115:1762 — each row leads with a checkbox. */}
          <ListItemLeading>
            <Checkbox checked={checked[i]} tabIndex={-1} aria-hidden="true" />
          </ListItemLeading>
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
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">List</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            List 是專注於快速縱向掃描、輕量級資訊分層與直覺功能導航的線性容器，遵循行高度、字級與間距對齊的鋼鐵原則，並具備極高的內容包容度，可根據各式應用情境，在行內自由置入按鈕、圖示、勾選框或狀態標籤，達成萬物皆可嵌入的彈性。
          </p>
        </header>
      </Reveal>

      {/* Showcase sections */}
      <div className="flex flex-col gap-32">
        {/* 這兩段的 List 照檔案固定 420 寬（max-w-105），撐不滿面板 —— 所以是
            items-center 而不是 items-stretch，不然元件會貼在左邊、右半邊開天窗。
            其他資料展示頁的示範本來就是滿寬的，那些維持 stretch。 */}
        <Reveal>
          <ShowcaseSection
            title="01. Divided Style"
            code={`<List variant="divided">\n  <ListItem interactive>\n    <ListItemLeading>\n      <Package />\n    </ListItemLeading>\n    <ListItemContent>\n      <ListItemTitle>Security Breach Detected</ListItemTitle>\n      <ListItemDescription>Unauthorized access attempt</ListItemDescription>\n      <ListItemMeta>2 min ago</ListItemMeta>\n    </ListItemContent>\n    <ListItemTrailing>\n      <ChevronRight />\n    </ListItemTrailing>\n  </ListItem>\n  <ListItem interactive>...</ListItem>\n</List>`}
          >
            <PreviewPanel className="flex-col items-center">
              <DividedDemo />
            </PreviewPanel>
            <PreviewPanel dark className="flex-col items-center">
              <DividedDemo dark />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Card Style"
            code={`<List variant="card">\n  <ListItem variant="card" interactive selected={checked} onClick={toggle} role="checkbox" aria-checked={checked}>\n    <ListItemLeading>\n      <Checkbox checked={checked} tabIndex={-1} aria-hidden="true" />\n    </ListItemLeading>\n    <ListItemContent>\n      <ListItemTitle>Security Breach Detected</ListItemTitle>\n      <ListItemDescription>Unauthorized access attempt in Sector-G.</ListItemDescription>\n      <ListItemMeta>2 min ago</ListItemMeta>\n    </ListItemContent>\n  </ListItem>\n  <ListItem variant="card" interactive>...</ListItem>\n</List>`}
          >
            <PreviewPanel className="flex-col items-center">
              <CardStyleDemo />
            </PreviewPanel>
            <PreviewPanel dark className="flex-col items-center">
              <CardStyleDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>

      <Reveal>
        <PropsTable of={["List", "ListItem"]} />
      </Reveal>
    </div>
  );
}
