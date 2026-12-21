"use client";

import { useState } from "react";
import { FileText, Camera } from "lucide-react";
import { Sortable, SortableHandle, SortableItem, SortablePosition, type SortableProps } from "@/registry/syncai/ui/sortable";
import { Badge } from "@/registry/syncai/ui/badge";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* 2930:1035 — Sortable（2930:2077），從程式碼畫回 Figma；卡片取 Item / Card 的樣式，移動選單是 Context Menu，把手是新增的 grip-vertical（2929:1802）。 */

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

type Row = { id: string; name: string; note?: string };

function Demo({
  initial,
  container,
  width = "max-w-[420px]",
  render,
  ...rest
}: {
  initial: Row[];
  container: C;
  width?: string;
  render: (row: Row) => React.ReactNode;
} & Partial<SortableProps<Row>>) {
  const [value, setValue] = useState(initial);
  return (
    <div className={`w-full ${width}`}>
      <Sortable value={value} onValueChange={setValue} getId={(r) => r.id} getLabel={(r) => r.name} container={container} {...rest}>
        {value.map((row) => (
          <SortableItem key={row.id} id={row.id}>
            {render(row)}
          </SortableItem>
        ))}
      </Sortable>
    </div>
  );
}

const Name = ({ children }: { children: React.ReactNode }) => (
  <span className="min-w-0 flex-1 truncate text-[14px]/5 font-medium text-(--text-primary)">{children}</span>
);
const Note = ({ children }: { children: React.ReactNode }) => (
  <span className="shrink-0 text-[12px]/[18px] text-(--text-tertiary)">{children}</span>
);

const WAYPOINTS: Row[] = [
  { id: "dock", name: "Dock A", note: "Start" },
  { id: "gate", name: "North gate", note: "30 s" },
  { id: "lot", name: "Parking lot", note: "1 min" },
  { id: "loading", name: "Loading dock", note: "45 s" },
  { id: "hall", name: "Hall B entrance", note: "30 s" },
];

const RULES: Row[] = [
  { id: "fire", name: "Fire alarm", note: "Critical" },
  { id: "intrusion", name: "Intrusion after hours", note: "High" },
  { id: "door", name: "Door left open", note: "Medium" },
  { id: "battery", name: "Battery under 20 %", note: "Low" },
];

const CAMERAS: Row[] = ["Lobby", "North gate", "Hall B", "Parking", "Dock 2", "Roof"].map((name, i) => ({ id: `cam${i}`, name }));

const FILES: Row[] = [
  { id: "f1", name: "floor-3-map.pdf", note: "2.4 MB" },
  { id: "f2", name: "patrol-route.geojson", note: "18 KB" },
  { id: "f3", name: "handover-notes.md", note: "6 KB" },
];

const QUEUE: Row[] = [
  { id: "m1", name: "Deliver parcel to Floor 3" },
  { id: "m2", name: "Night patrol, east wing" },
  { id: "m3", name: "Inspect loading dock" },
  { id: "m4", name: "Return to Dock 2" },
];

const tone = { Critical: "error", High: "warning", Medium: "info", Low: "primary" } as const;

const SECTIONS = [
  {
    title: "01. Waypoints",
    code: `<Sortable value={waypoints} onValueChange={setWaypoints} getId={(w) => w.id} getLabel={(w) => w.name}>
  {waypoints.map((w) => (
    <SortableItem key={w.id} id={w.id}>
      <SortableHandle label={\`Move \${w.name}\`} />
      <SortablePosition />
      …
    </SortableItem>
  ))}
</Sortable>`,
    footer: "只有把手能拖，其餘地方照常可點；聚焦把手後按空白鍵拿起、方向鍵移動、再按空白鍵放下、Esc 取消，每一步都用名字唸出來。",
    demo: (c: C) => (
      <Demo
        initial={WAYPOINTS}
        container={c}
        render={(w) => (
          <>
            <SortableHandle label={`Move ${w.name}`} />
            <SortablePosition />
            <Name>{w.name}</Name>
            <Note>{w.note}</Note>
          </>
        )}
      />
    ),
  },
  {
    title: "02. Priorities",
    code: `<SortablePosition format={(n) => \`P\${n}\`} />`,
    footer: "直接點一下把手會打開上移、下移選單，不用拖也能排序；最上面那一項的上移是停用的。",
    demo: (c: C) => (
      <Demo
        initial={RULES}
        container={c}
        render={(r) => (
          <>
            <SortableHandle label={`Move ${r.name}`} />
            <SortablePosition format={(n) => `P${n}`} className="min-w-7" />
            <Name>{r.name}</Name>
            <Badge variant={tone[r.note as keyof typeof tone]} tone="soft" size="sm">
              {r.note}
            </Badge>
          </>
        )}
      />
    ),
  },
  {
    title: "03. Grid",
    code: `<Sortable layout="grid" …>`,
    footer: "格狀時四個方向鍵都能移動，選單改成往前、往後。",
    demo: (c: C) => (
      <Demo
        initial={CAMERAS}
        container={c}
        layout="grid"
        width="max-w-[560px]"
        render={(cam) => (
          <>
            <SortableHandle label={`Move ${cam.name}`} />
            <Camera aria-hidden="true" className="size-4 shrink-0 text-(--text-tertiary)" />
            <Name>{cam.name}</Name>
          </>
        )}
      />
    ),
  },
  {
    title: "04. Files",
    code: `<SortableItem id={file.id}><SortableHandle … /><FileText />…</SortableItem>`,
    footer: "附件的合併順序，列上其他內容照自己的樣子放。",
    demo: (c: C) => (
      <Demo
        initial={FILES}
        container={c}
        render={(f) => (
          <>
            <SortableHandle label={`Move ${f.name}`} />
            <FileText aria-hidden="true" className="size-4 shrink-0 text-(--text-tertiary)" />
            <Name>{f.name}</Name>
            <Note>{f.note}</Note>
          </>
        )}
      />
    ),
  },
  {
    title: "05. Queue",
    code: `<SortablePosition format={(n) => (n === 1 ? "Next" : n)} />`,
    footer: "任務佇列的第一項會先執行，所以號碼改寫成 Next。",
    demo: (c: C) => (
      <Demo
        initial={QUEUE}
        container={c}
        render={(m) => (
          <>
            <SortableHandle label={`Move ${m.name}`} />
            <SortablePosition format={(n) => (n === 1 ? "Next" : n)} className="min-w-9" />
            <Name>{m.name}</Name>
          </>
        )}
      />
    ),
  },
  {
    title: "06. Zh tw",
    code: `labels={{ instructions: "…", pickedUp: (name, p, n) => \`已拿起 \${name}…\`, moveUp: "上移", … }}`,
    footer: "螢幕閱讀器聽到的話和選單文字都從 labels 進來。",
    demo: (c: C) => (
      <Demo
        initial={[
          { id: "a", name: "一號碼頭", note: "起點" },
          { id: "b", name: "北側大門", note: "30 秒" },
          { id: "c", name: "停車場", note: "1 分鐘" },
        ]}
        container={c}
        labels={{
          instructions: "按空白鍵拿起，用方向鍵移動，再按空白鍵放下，按 Esc 取消。",
          pickedUp: (name, p, n) => `已拿起 ${name}，第 ${p} 項，共 ${n} 項。`,
          moved: (name, p, n) => `${name} 移到第 ${p} 項，共 ${n} 項。`,
          dropped: (name, p, n) => `${name} 放在第 ${p} 項，共 ${n} 項。`,
          cancelled: (name) => `已取消，${name} 回到原位。`,
          moveUp: "上移",
          moveDown: "下移",
          moveEarlier: "往前",
          moveLater: "往後",
        }}
        render={(w) => (
          <>
            <SortableHandle label={`移動 ${w.name}`} />
            <SortablePosition />
            <Name>{w.name}</Name>
            <Note>{w.note}</Note>
          </>
        )}
      />
    ),
  },
];

export default function SortablePage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Sortable</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Sortable 讓人用滑鼠、手指或鍵盤拖動把手來重新排列清單或格狀項目，每一次移動都會唸給螢幕閱讀器聽。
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
        <PropsTable of={["Sortable", "SortableItem", "SortableHandle", "SortablePosition"]} />
      </Reveal>
    </div>
  );
}
