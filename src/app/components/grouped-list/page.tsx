import { ChevronRight, Database, Navigation, Settings } from "lucide-react";
import {
  GroupedList,
  GroupedListRow,
  GroupedListSection,
  GroupedListStatus,
  GroupedListValue,
} from "@/registry/syncai/ui/grouped-list";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* 2713:2 — Grouped List（2713:480）與 Row（2713:219）。 */

function Demo() {
  return (
    <GroupedList className="w-90 max-w-full">
      <GroupedListSection label="Robots">
        <GroupedListRow
          title="Patrol Dog 7F3A"
          meta="Zone A-12 · Mapping"
          trailing={<GroupedListStatus status="active">Online</GroupedListStatus>}
        />
        <GroupedListRow
          title="Patrol Dog 2C91"
          meta="Dock 2 · Charging 64%"
          trailing={<GroupedListStatus status="waiting">Charging</GroupedListStatus>}
        />
        <GroupedListRow
          title="Patrol Dog 9D04"
          meta="Last seen 18 min ago"
          trailing={<GroupedListStatus status="offline">Offline</GroupedListStatus>}
        />
      </GroupedListSection>
      <GroupedListSection label="Account">
        <GroupedListRow
          icon={<Navigation aria-hidden="true" />}
          title="Network"
          meta="Wi-Fi · SyncAI-Ops"
          trailing={<GroupedListValue>Good signal</GroupedListValue>}
        />
        <GroupedListRow
          icon={<Database aria-hidden="true" />}
          title="Licence"
          meta="Pro · expires 11/19"
          trailing={<GroupedListValue>5 days left</GroupedListValue>}
        />
        <GroupedListRow
          asChild
          icon={<Settings aria-hidden="true" />}
          title="Preferences"
          meta="Language, units, alerts"
          trailing={<ChevronRight aria-hidden="true" />}
        >
          <a href="#preferences" />
        </GroupedListRow>
      </GroupedListSection>
    </GroupedList>
  );
}

export default function GroupedListPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Grouped List</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Grouped List 把機器人、任務或設定分成幾組，每組一塊底板、上面一個小標題，用在手機和側邊面板。每一列右邊可以放即時狀態、一個值，或可點列的箭頭。欄位多、要互相比較時用 Table；超過大約 50 列，改用 Data Grid 或加上搜尋。
          </p>
        </header>
      </Reveal>

      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Groups"
            code={`<GroupedList>\n  <GroupedListSection label="Robots">\n    <GroupedListRow\n      title="Patrol Dog 7F3A"\n      meta="Zone A-12 · Mapping"\n      trailing={<GroupedListStatus status="active">Online</GroupedListStatus>}\n    />\n  </GroupedListSection>\n  <GroupedListSection label="Account">\n    <GroupedListRow\n      icon={<Navigation />}\n      title="Network"\n      trailing={<GroupedListValue>Good signal</GroupedListValue>}\n    />\n    {/* 可點的列：asChild 換成連結 */}\n    <GroupedListRow asChild icon={<Settings />} title="Preferences" trailing={<ChevronRight />}>\n      <a href="/settings" />\n    </GroupedListRow>\n  </GroupedListSection>\n</GroupedList>`}
            codeFooter="底板圓角 16，列最矮 56（完整的觸控區）；標題 Medium 16、說明 12。分隔線從圖示後面開始，最後一列沒有。狀態用 Status Glyph 加文字，不只靠顏色。只有可點的列才有 hover 與聚焦框。"
          >
            <PreviewPanel>
              <Demo />
            </PreviewPanel>
            <PreviewPanel dark>
              <Demo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>

      <Reveal>
        <PropsTable of={["GroupedListSection", "GroupedListRow", "GroupedListStatus"]} />
      </Reveal>
    </div>
  );
}
