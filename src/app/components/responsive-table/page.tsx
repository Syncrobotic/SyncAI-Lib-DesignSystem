"use client";

import { useState } from "react";
import { MoreVertical, Bot } from "lucide-react";
import { ResponsiveTable, type ResponsiveTableColumn } from "@/registry/syncai/ui/responsive-table";
import { InlineStatus } from "@/registry/syncai/ui/inline-status";
import { Button } from "@/registry/syncai/ui/button";
import { EmptyState } from "@/registry/syncai/ui/empty-state";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/registry/syncai/ui/dropdown-menu";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* 2930:388 — Responsive Table（2930:1031），從程式碼畫回 Figma；表格用 Table Header、Table Cell，清單用 Grouped List / Row，狀態是 Inline Status。 */

type C = HTMLElement | null;

function PortalHost({ children }: { children: (container: C) => React.ReactNode }) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  return (
    <>
      {children(container)}
      <div ref={setContainer} />
    </>
  );
}

type Robot = {
  id: string;
  name: string;
  status: "active" | "warning" | "danger" | "normal";
  state: string;
  site: string;
  battery: number;
  missions: number;
  seen: string;
};

const ROBOTS: Robot[] = [
  { id: "7f3a", name: "Patrol dog 7F3A", status: "active", state: "Patrolling", site: "North gate", battery: 82, missions: 1284, seen: "Now" },
  { id: "2b19", name: "Courier 2B19", status: "warning", state: "Low battery", site: "Hall B", battery: 12, missions: 9876, seen: "1 min ago" },
  { id: "4d21", name: "Courier 4D21", status: "danger", state: "Stopped", site: "Floor 3", battery: 64, missions: 135287, seen: "4 min ago" },
  { id: "9c44", name: "Patrol dog 9C44", status: "normal", state: "Charging", site: "Dock 2", battery: 47, missions: 312, seen: "Now" },
];

const COLUMNS: ResponsiveTableColumn<Robot>[] = [
  { key: "name", header: "Robot", cell: (r) => r.name },
  { key: "status", header: "Status", cell: (r) => <InlineStatus status={r.status}>{r.state}</InlineStatus>, phone: "trailing" },
  { key: "site", header: "Site", cell: (r) => r.site, phone: "meta" },
  { key: "battery", header: "Battery", cell: (r) => `${r.battery} %`, align: "end", phone: "meta" },
  { key: "missions", header: "Missions", cell: (r) => r.missions.toLocaleString("en-US"), align: "end", phone: "hidden" },
  { key: "seen", header: "Last seen", cell: (r) => r.seen, phone: "hidden" },
];

function RowMenu({ robot, container }: { robot: Robot; container: C }) {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={`More for ${robot.name}`} className="size-7 rounded-xs">
          <MoreVertical aria-hidden="true" className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent container={container} align="end">
        <DropdownMenuItem>Send to dock</DropdownMenuItem>
        <DropdownMenuItem>Rename</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function Opened({ children }: { children: (open: (r: Robot) => void) => React.ReactNode }) {
  const [opened, setOpened] = useState<string | null>(null);
  return (
    <div className="flex w-full flex-col gap-3">
      {children((r) => setOpened(r.name))}
      <p role="status" className="text-[12px]/[18px] text-(--text-tertiary)">
        {opened ? `Opened ${opened}.` : "Open a robot by its name."}
      </p>
    </div>
  );
}

const SECTIONS = [
  {
    title: "01. Fleet",
    code: `<ResponsiveTable label="Robots" rows={robots} rowKey={(r) => r.id} columns={[
  { key: "name", header: "Robot", cell: (r) => r.name },
  { key: "status", header: "Status", cell: (r) => <InlineStatus …/>, phone: "trailing" },
  { key: "site", header: "Site", cell: (r) => r.site, phone: "meta" },
  { key: "battery", header: "Battery", cell: (r) => \`\${r.battery} %\`, align: "end", phone: "meta" },
  { key: "missions", header: "Missions", cell: …, align: "end", phone: "hidden" },
]} />`,
    footer: "同一份欄位，元件自己寬過 36rem 時是表格，窄於它就變成分組清單；第一欄當標題，phone 決定其他欄在窄版放到標題下、列尾，或不顯示。",
    demo: () => <ResponsiveTable label="Robots" rows={ROBOTS} columns={COLUMNS} rowKey={(r) => r.id} />,
  },
  {
    title: "02. With actions",
    code: `<ResponsiveTable … onRowClick={openRobot} rowActions={(r) => <RowMenu robot={r} />} />`,
    footer: "onRowClick 讓表格的標題格變成按鈕、窄版整列變成帶箭頭的按鈕；rowActions 的選單放在整列按鈕外面，不會巢狀。",
    demo: (c: C) => (
      <Opened>
        {(open) => (
          <ResponsiveTable
            label="Robots"
            rows={ROBOTS}
            columns={COLUMNS}
            rowKey={(r) => r.id}
            onRowClick={open}
            rowActions={(r) => <RowMenu robot={r} container={c} />}
          />
        )}
      </Opened>
    ),
  },
  {
    title: "03. Narrow column",
    code: `<div className="max-w-[340px]"><ResponsiveTable … /></div>`,
    footer: "看的是元件自己的寬度而不是視窗，放進儀表板裡的窄欄時，大螢幕上也會是清單。",
    demo: () => (
      <div className="w-full max-w-[340px]">
        <ResponsiveTable label="Robots" rows={ROBOTS} columns={COLUMNS} rowKey={(r) => r.id} />
      </div>
    ),
  },
  {
    title: "04. Empty",
    code: `<ResponsiveTable … rows={[]} empty={<EmptyState size="sm" title="No robots yet" … />} />`,
    footer: "沒有資料時兩種版型都不畫，只顯示 empty。",
    demo: () => (
      <ResponsiveTable
        label="Robots"
        rows={[]}
        columns={COLUMNS}
        rowKey={(r) => r.id}
        empty={
          <EmptyState
            size="sm"
            icon={<Bot />}
            title="No robots yet"
            description="Robots appear here once they are paired with this site."
          />
        }
      />
    ),
  },
  {
    title: "05. Sticky first column",
    code: `<ResponsiveTable … stickyFirstColumn />`,
    footer: "欄位多到要橫向捲動時，機器人名稱留在原地；窄版沒有欄位，這個設定不影響它。",
    demo: () => (
      <div className="w-full max-w-[640px]">
        <ResponsiveTable
          label="Robots"
          rows={ROBOTS}
          rowKey={(r) => r.id}
          stickyFirstColumn
          columns={[
            ...COLUMNS,
            { key: "firmware", header: "Firmware", cell: () => "4.12.0", phone: "hidden" },
            { key: "uptime", header: "Uptime", cell: () => "12 d 4 h", align: "end", phone: "hidden" },
          ]}
        />
      </div>
    ),
  },
];

export default function ResponsiveTablePage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Responsive Table</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Responsive Table 用同一份欄位，在自己夠寬時畫成表格、不夠寬時畫成分組清單，一次只出現其中一種。
          </p>
        </header>
      </Reveal>

      <div className="flex flex-col gap-32">
        {SECTIONS.map((s) => (
          <Reveal key={s.title}>
            <ShowcaseSection title={s.title} code={s.code} codeFooter={s.footer}>
              <PreviewPanel>
                <PortalHost>{s.demo}</PortalHost>
              </PreviewPanel>
              <PreviewPanel dark>
                <PortalHost>{s.demo}</PortalHost>
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>
        ))}
      </div>

      <Reveal>
        <PropsTable of={["ResponsiveTable"]} />
      </Reveal>
    </div>
  );
}
