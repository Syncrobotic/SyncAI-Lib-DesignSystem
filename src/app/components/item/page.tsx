import { Activity, ChevronRight, MoreHorizontal } from "lucide-react";
import {
  Item,
  ItemActions,
  ItemCard,
  ItemCardBody,
  ItemCardFooter,
  ItemCardHeader,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemMeta,
  ItemTitle,
} from "@/registry/syncai/ui/item";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* 2711:2 — Item（2711:283）與 Item / Card（2711:488）。 */

function TypesDemo() {
  return (
    <div className="flex w-90 max-w-full flex-col gap-1">
      <Item>
        <ItemMedia>
          <Activity />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Night patrol · North gate</ItemTitle>
          <ItemDescription>Runs every night at 22:00</ItemDescription>
        </ItemContent>
        <ItemActions>
          <ItemMeta>22:00</ItemMeta>
        </ItemActions>
      </Item>
      <Item asChild>
        <a href="#types">
          <ItemMedia>
            <Activity />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Night patrol · North gate</ItemTitle>
            <ItemDescription>Runs every night at 22:00</ItemDescription>
          </ItemContent>
          <ItemActions>
            <ChevronRight aria-hidden="true" />
          </ItemActions>
        </a>
      </Item>
      <Item>
        <ItemMedia>
          <Activity />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Night patrol · North gate</ItemTitle>
          <ItemDescription>Runs every night at 22:00</ItemDescription>
        </ItemContent>
        <ItemActions>
          <button
            type="button"
            aria-label="更多動作"
            className="flex size-9 cursor-pointer items-center justify-center rounded-sm hover:bg-(--fill-muted) focus-visible:outline-2 focus-visible:outline-(--focus-outline)"
          >
            <MoreHorizontal className="size-5" aria-hidden="true" />
          </button>
        </ItemActions>
      </Item>
    </div>
  );
}

function CompactDemo() {
  return (
    <div className="flex w-90 max-w-full flex-col gap-1">
      <Item size="compact">
        <ItemMedia>
          <Activity />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Integrations</ItemTitle>
        </ItemContent>
        <ItemActions>
          <ItemMeta>12</ItemMeta>
        </ItemActions>
      </Item>
      <Item size="compact" asChild>
        <a href="#compact">
          <ItemMedia>
            <Activity />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Integrations</ItemTitle>
          </ItemContent>
          <ItemActions>
            <ChevronRight aria-hidden="true" />
          </ItemActions>
        </a>
      </Item>
    </div>
  );
}

function CardDemo() {
  return (
    <div className="flex w-90 max-w-full flex-col gap-4">
      <ItemCard asChild>
        <a href="#card">
          <ItemCardHeader>
            <span>Mission · Zone A</span>
            <span>Tonight</span>
          </ItemCardHeader>
          <ItemCardBody>
            <ItemMedia>
              <Activity />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>Night patrol · North gate</ItemTitle>
              <ItemDescription>Runs every night at 22:00</ItemDescription>
            </ItemContent>
            <ItemActions>
              <ChevronRight aria-hidden="true" />
            </ItemActions>
          </ItemCardBody>
          <ItemCardFooter>Last run 2 h ago · 3 robots</ItemCardFooter>
        </a>
      </ItemCard>
    </div>
  );
}

export default function ItemPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Item</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Item 是一列內容，左邊一個圖示塊，中間是標題和說明，右邊放時間、數量、箭頭或選單，適合人員、檔案、整合服務與設定連結這類清單，機器人的即時狀態改用 Grouped List，需要排序的欄位用 Table，成組的名稱與數值則用 Description List。
          </p>
        </header>
      </Reveal>

      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Types"
            code={`{/* 靜態：沒有 hover */}\n<Item>\n  <ItemMedia><Activity /></ItemMedia>\n  <ItemContent>\n    <ItemTitle>Night patrol · North gate</ItemTitle>\n    <ItemDescription>Runs every night at 22:00</ItemDescription>\n  </ItemContent>\n  <ItemActions><ItemMeta>22:00</ItemMeta></ItemActions>\n</Item>\n\n{/* 整列是連結：asChild 換成 a */}\n<Item asChild>\n  <a href="/missions/7">\n    …\n    <ItemActions><ChevronRight /></ItemActions>\n  </a>\n</Item>\n\n{/* 後方選單按鈕 */}\n<ItemActions>\n  <button aria-label="更多動作"><MoreHorizontal /></button>\n</ItemActions>`}
            codeFooter="高 62、內距 12、圓角 8；圖示塊是 32 的 muted Icon Tile。只有用 asChild 換成連結或按鈕的列才有 hover 底色與聚焦框，靜態的列不會假裝可以點。"
          >
            <PreviewPanel>
              <TypesDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <TypesDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Compact"
            code={`<Item size="compact">\n  <ItemMedia><Activity /></ItemMedia>\n  <ItemContent><ItemTitle>Integrations</ItemTitle></ItemContent>\n  <ItemActions><ItemMeta>12</ItemMeta></ItemActions>\n</Item>`}
            codeFooter="高 48、上下內距 8，只有標題沒有說明，右邊常放數量。"
          >
            <PreviewPanel>
              <CompactDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <CompactDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="03. Card"
            code={`<ItemCard asChild>\n  <a href="/missions/7">\n    <ItemCardHeader>\n      <span>Mission · Zone A</span>\n      <span>Tonight</span>\n    </ItemCardHeader>\n    <ItemCardBody>\n      <ItemMedia><Activity /></ItemMedia>\n      <ItemContent>…</ItemContent>\n      <ItemActions><ChevronRight /></ItemActions>\n    </ItemCardBody>\n    <ItemCardFooter>Last run 2 h ago · 3 robots</ItemCardFooter>\n  </a>\n</ItemCard>`}
            codeFooter="精簡的卡片式紀錄：上方資訊列、中間一個 Item、下方資訊列隔一條線。圓角 16、內距 16。整張卡是連結時才有 hover 與聚焦框。"
          >
            <PreviewPanel>
              <CardDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <CardDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>

      <Reveal>
        <PropsTable of={["Item", "ItemCard"]} />
      </Reveal>
    </div>
  );
}
