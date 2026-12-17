"use client";

import { ScrollArea, ScrollFade } from "@/registry/syncai/ui/scroll-area";
import { List, ListItem, ListItemContent, ListItemDescription, ListItemMeta, ListItemTrailing } from "@/registry/syncai/ui/list";
import { Chip } from "@/registry/syncai/ui/chip";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/registry/syncai/ui/table";
import { cn } from "@/lib/utils";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* 先在 code 做，再畫回 Figma 元件庫（Scroll Area 頁，2880:326）。捲軸用整個網站共用的 --scrollbar-thumb，跟頁面本身的捲軸同一套顏色和粗細。 */

const MESSAGES = ["Waypoint reached", "Battery 64 %", "Door 3 opened", "Obstacle cleared", "Lift called · floor 4"];
const LOG = Array.from({ length: 30 }, (_, i) => {
  const seconds = i * 37;
  const time = `14:${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  return { time, message: MESSAGES[i % MESSAGES.length] };
});

/* 示範一律套現有元件：清單用 List、橫排用 Chip、表格用 Table，捲動區自己帶 List 的卡片外框。 */
const shellClass = "rounded-lg border border-(--card-hairline) bg-card shadow-e1";

function Log({ fade }: { fade?: boolean }) {
  return (
    <ScrollArea aria-label="Robot log" fade={fade} className={cn("h-56 w-full max-w-[320px]", shellClass)}>
      <List className="rounded-none border-0 shadow-none">
        {LOG.map((row) => (
          <ListItem key={row.time} className="py-2">
            <ListItemContent>
              <ListItemDescription>{row.message}</ListItemDescription>
            </ListItemContent>
            <ListItemTrailing>
              <ListItemMeta className="font-mono">{row.time}</ListItemMeta>
            </ListItemTrailing>
          </ListItem>
        ))}
      </List>
    </ScrollArea>
  );
}

const ZONES = ["Dock", "Lobby", "Hall A", "Hall B", "Lift 2", "Gate", "Roof", "Car park", "Cafeteria", "Lab"];

function ZoneStrip() {
  return (
    <ScrollArea aria-label="Zones" orientation="horizontal" className={cn("max-w-[320px]", shellClass)}>
      <div className="flex w-max gap-2 p-3">
        {ZONES.map((name, i) => (
          <Chip key={name} variant="secondary" selected={i === 0}>
            {name}
          </Chip>
        ))}
      </div>
    </ScrollArea>
  );
}

const COLUMNS = ["Robot", "Site", "Battery", "Speed", "Uptime", "Firmware", "Last seen"];
const ROWS = Array.from({ length: 12 }, (_, i) => [
  `Patrol dog ${String(i + 1).padStart(2, "0")}`,
  ["Taipei", "Hsinchu", "Taichung"][i % 3],
  `${90 - i * 5}%`,
  "1.2 m/s",
  `${12 + i}h`,
  "4.2.1",
  `${i + 1} min ago`,
]);

function Fleet() {
  return (
    <ScrollArea aria-label="Fleet" orientation="both" className={cn("h-56 max-w-[320px]", shellClass)}>
      <Table containerClassName="w-max">
        <TableHeader>
          <TableRow>
            {COLUMNS.map((c) => (
              <TableHead key={c} className="whitespace-nowrap">
                {c}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {ROWS.map((row) => (
            <TableRow key={row[0]}>
              {row.map((cell, i) => (
                <TableCell key={i} className="whitespace-nowrap">
                  {cell}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </ScrollArea>
  );
}

function Notes() {
  return (
    <ScrollFade className="max-h-40 w-full max-w-[320px] font-sans text-[14px]/6 text-(--text-secondary)">
      {LOG.slice(0, 12).map((row) => (
        <p key={row.time}>
          <span className="font-mono text-(--text-tertiary)">{row.time}</span> {row.message}
        </p>
      ))}
    </ScrollFade>
  );
}

export default function ScrollAreaPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Scroll Area</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Scroll Area 是一塊固定大小的捲動區域，內容比它長或寬時在裡面捲，捲軸跟頁面本身的捲軸用同一套顏色，日誌、橫排的篩選標籤和欄位很多的表格都放得進去。
          </p>
        </header>
      </Reveal>

      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Vertical"
            code={`<ScrollArea aria-label="Robot log" className="h-56 rounded-lg border">
  <List className="border-0 shadow-none">…</List>
</ScrollArea>`}
            codeFooter="一定要給固定高度和 aria-label。按 Tab 會停在這一區，方向鍵和 PageUp、PageDown 都能捲。捲軸就是瀏覽器自己的，跟頁面本身的捲軸一模一樣，Mac 上平常收著，捲動時才浮出來。"
          >
            <PreviewPanel>
              <Log />
            </PreviewPanel>
            <PreviewPanel dark>
              <Log />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Horizontal"
            code={`<ScrollArea aria-label="Zones" orientation="horizontal">
  <div className="flex w-max gap-2 p-3">{zones.map((z) => <Chip … />)}</div>
</ScrollArea>`}
            codeFooter="橫向時預設跟容器一樣寬，裡面那排比較寬就在裡面捲，不會把區塊撐開；內容要加 w-max 才會排成一長排。"
          >
            <PreviewPanel>
              <ZoneStrip />
            </PreviewPanel>
            <PreviewPanel dark>
              <ZoneStrip />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="03. Both"
            code={`<ScrollArea aria-label="Fleet" orientation="both" className="h-56">
  <Table containerClassName="w-max">…</Table>
</ScrollArea>`}
            codeFooter="欄位多、列也多的表格用 both，直向和橫向各有一條捲軸。"
          >
            <PreviewPanel>
              <Fleet />
            </PreviewPanel>
            <PreviewPanel dark>
              <Fleet />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="04. Fade edges"
            code={`<ScrollArea aria-label="Robot log" fade className="h-56">…</ScrollArea>

<ScrollFade className="max-h-40">…</ScrollFade>`}
            codeFooter="fade 讓還有內容藏著的那一邊淡出，捲到底那邊就不淡。ScrollFade 是不需要固定高度的版本，給 max-height 就好，內容沒超出時完全不淡。"
          >
            <PreviewPanel>
              <div className="flex w-full flex-col items-center gap-8">
                <Log fade />
                <Notes />
              </div>
            </PreviewPanel>
            <PreviewPanel dark>
              <div className="flex w-full flex-col items-center gap-8">
                <Log fade />
                <Notes />
              </div>
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>

      <Reveal>
        <PropsTable of={["ScrollArea", "ScrollFade"]} />
      </Reveal>
    </div>
  );
}
