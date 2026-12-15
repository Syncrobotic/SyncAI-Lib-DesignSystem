"use client";

import { useState } from "react";
import { Copy, FileDown, Navigation, Pencil, Trash2 } from "lucide-react";
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "@/registry/syncai/ui/context-menu";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* 2646:2 — Context Menu（2646:484）。浮層掛進面板裡的 PortalHost，才吃得到該面板的主題。 */

function PortalHost({ children }: { children: (container: HTMLDivElement | null) => React.ReactNode }) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  return (
    <>
      <div ref={setContainer} />
      {children(container)}
    </>
  );
}

function RobotMenu({ container }: { container: HTMLDivElement | null }) {
  const [showPath, setShowPath] = useState(true);
  const [camera, setCamera] = useState("follow");
  return (
    <ContextMenu modal={false}>
      <ContextMenuTrigger className="flex h-40 w-full max-w-sm items-center justify-center rounded-sm border border-dashed border-(--border) text-[14px] text-(--text-secondary) select-none">
        在這裡按右鍵（觸控裝置長按）
      </ContextMenuTrigger>
      <ContextMenuContent container={container}>
        <ContextMenuItem>
          <Pencil />
          Edit
          <ContextMenuShortcut>E</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuItem>
          <Copy />
          Duplicate
          <ContextMenuShortcut>D</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuItem>
          <Copy />
          Copy ID
          <ContextMenuShortcut>C</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuLabel>View</ContextMenuLabel>
        <ContextMenuCheckboxItem checked={showPath} onCheckedChange={setShowPath}>
          Show path
        </ContextMenuCheckboxItem>
        <ContextMenuRadioGroup value={camera} onValueChange={setCamera}>
          <ContextMenuRadioItem value="follow">Follow robot</ContextMenuRadioItem>
          <ContextMenuRadioItem value="free">Free camera</ContextMenuRadioItem>
        </ContextMenuRadioGroup>
        <ContextMenuSub>
          <ContextMenuSubTrigger>
            <Navigation />
            Move to zone
          </ContextMenuSubTrigger>
          <ContextMenuSubContent container={container}>
            <ContextMenuItem>Zone A</ContextMenuItem>
            <ContextMenuItem>Zone B</ContextMenuItem>
            <ContextMenuItem>Zone C</ContextMenuItem>
          </ContextMenuSubContent>
        </ContextMenuSub>
        <ContextMenuItem disabled>
          <FileDown />
          Export log
          <ContextMenuShortcut>E</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem variant="destructive">
          <Trash2 />
          Delete robot
          <ContextMenuShortcut>⌫</ContextMenuShortcut>
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}

export default function ContextMenuPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Context Menu</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Context Menu 是在某個東西上按右鍵（觸控裝置長按 700 毫秒，或按 Shift+F10、選單鍵）跳出的動作清單，讓熟手不必移到工具列就能操作。它是捷徑，不是唯一的入口：裡面的每個動作，畫面上都要另有看得見的按鈕。
          </p>
        </header>
      </Reveal>

      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Robot actions"
            code={`<ContextMenu>\n  <ContextMenuTrigger>…</ContextMenuTrigger>\n  <ContextMenuContent>\n    <ContextMenuItem>\n      <Pencil />Edit<ContextMenuShortcut>E</ContextMenuShortcut>\n    </ContextMenuItem>\n    <ContextMenuSeparator />\n    <ContextMenuLabel>View</ContextMenuLabel>\n    <ContextMenuCheckboxItem checked={showPath} onCheckedChange={setShowPath}>\n      Show path\n    </ContextMenuCheckboxItem>\n    <ContextMenuRadioGroup value={camera} onValueChange={setCamera}>\n      <ContextMenuRadioItem value="follow">Follow robot</ContextMenuRadioItem>\n      <ContextMenuRadioItem value="free">Free camera</ContextMenuRadioItem>\n    </ContextMenuRadioGroup>\n    <ContextMenuSub>\n      <ContextMenuSubTrigger><Navigation />Move to zone</ContextMenuSubTrigger>\n      <ContextMenuSubContent>…</ContextMenuSubContent>\n    </ContextMenuSub>\n    <ContextMenuSeparator />\n    <ContextMenuItem variant="destructive">\n      <Trash2 />Delete robot<ContextMenuShortcut>⌫</ContextMenuShortcut>\n    </ContextMenuItem>\n  </ContextMenuContent>\n</ContextMenu>`}
            codeFooter="外觀跟 Dropdown 一模一樣：列高 28、同一種玻璃面板。快捷鍵用 Kbd，排在最右邊一欄；刪除這類動作放最後、前面隔一條線。子選單只有一層。"
          >
            <PreviewPanel>
              <PortalHost>{(container) => <RobotMenu container={container} />}</PortalHost>
            </PreviewPanel>
            <PreviewPanel dark>
              <PortalHost>{(container) => <RobotMenu container={container} />}</PortalHost>
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>

      <Reveal>
        <PropsTable of={["ContextMenuContent", "ContextMenuItem", "ContextMenuShortcut"]} />
      </Reveal>
    </div>
  );
}
