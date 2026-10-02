"use client";

import { FileText, IdCard, KeyRound, Settings, Trash2 } from "lucide-react";
import {
  Menu,
  MenuItem,
  MenuLabel,
  MenuSeparator,
  MenuShortcut,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
} from "@/registry/syncai/ui/menu";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* ---------------------------------------------------------------------------
 * The four compositions 409:13345 draws — Basic, Dividers, Section Headers,
 * Sub-menu — plus the disabled and destructive rows the component carries and
 * the file does not.
 *
 * Menu shows them standing still. The file puts a button above each panel, but
 * Menu owns no trigger and no floating logic, so there is nothing here to
 * click: that is Dropdown's half of the pair, and the same four compositions
 * open from a trigger on its page. The two wear one skin, exported from
 * menu.tsx and imported by dropdown-menu.tsx.
 * ------------------------------------------------------------------------- */

/* ------------------------------------ 01. Basic ------------------------------------ */

function BasicMenu() {
  return (
    <Menu>
      <MenuItem>個人資訊</MenuItem>
      <MenuItem>通知設定</MenuItem>
      <MenuItem>API Key</MenuItem>
      <MenuItem>隱私權條款</MenuItem>
      <MenuItem>法律宣告</MenuItem>
      <MenuItem>免責聲明</MenuItem>
    </Menu>
  );
}

/* ----------------------------------- 02. Dividers ----------------------------------- */

function DividerMenu() {
  return (
    <Menu>
      <MenuItem>
        <IdCard aria-hidden="true" />
        個人資訊
      </MenuItem>
      <MenuItem>
        <Settings aria-hidden="true" />
        通知設定
      </MenuItem>
      <MenuItem>
        <KeyRound aria-hidden="true" />
        API Key
      </MenuItem>
      <MenuSeparator />
      <MenuItem>
        <FileText aria-hidden="true" />
        隱私權條款
      </MenuItem>
      <MenuItem>
        <FileText aria-hidden="true" />
        法律宣告
      </MenuItem>
      <MenuItem>
        <FileText aria-hidden="true" />
        免責聲明
      </MenuItem>
    </Menu>
  );
}

/* --------------------------------- 03. Section Headers --------------------------------- */

function SectionHeaderMenu() {
  return (
    <Menu>
      <MenuLabel>Personal</MenuLabel>
      <MenuItem>
        <IdCard aria-hidden="true" />
        個人資訊
      </MenuItem>
      <MenuItem>
        <Settings aria-hidden="true" />
        通知設定
      </MenuItem>
      <MenuItem>
        <KeyRound aria-hidden="true" />
        API Key
      </MenuItem>
      <MenuLabel>Documentation</MenuLabel>
      <MenuItem>
        <FileText aria-hidden="true" />
        隱私權條款
      </MenuItem>
      <MenuItem>
        <FileText aria-hidden="true" />
        法律宣告
      </MenuItem>
      <MenuItem>
        <FileText aria-hidden="true" />
        免責聲明
      </MenuItem>
    </Menu>
  );
}

/* ------------------------------------ 04. Sub-menu ------------------------------------ */

function SubMenu() {
  return (
    <Menu>
      <MenuItem>
        <IdCard aria-hidden="true" />
        個人資訊
      </MenuItem>
      {/* MenuSub is Menu's own nesting: it tracks open/closed and puts the
          nested panel at `left-full` with plain CSS. No portal, no popper —
          Menu does not know where its container placed it on screen. */}
      <MenuSub>
        <MenuSubTrigger>
          <Settings aria-hidden="true" />
          通知設定
        </MenuSubTrigger>
        <MenuSubContent>
          <MenuItem>應用通知</MenuItem>
          <MenuItem>推播設定</MenuItem>
          <MenuItem>團隊動態</MenuItem>
        </MenuSubContent>
      </MenuSub>
      <MenuItem>
        <KeyRound aria-hidden="true" />
        API Key
      </MenuItem>
      <MenuSeparator />
      <MenuItem>
        <FileText aria-hidden="true" />
        隱私權條款
      </MenuItem>
      <MenuItem>
        <FileText aria-hidden="true" />
        法律宣告
      </MenuItem>
      <MenuItem>
        <FileText aria-hidden="true" />
        免責聲明
      </MenuItem>
    </Menu>
  );
}

/* ------------------------------ 05. Disabled & Destructive ------------------------------ */

/** The rows the file's four compositions do not cover — the library's state
 *  matrix has no destructive style and no shortcut, so these are the code
 *  side's own and sit in a section of their own rather than being mixed into
 *  the four above. */
function StatusMenu() {
  return (
    <Menu>
      <MenuItem>
        <KeyRound aria-hidden="true" />
        API Key
        <MenuShortcut>⌘K</MenuShortcut>
      </MenuItem>
      <MenuItem disabled>
        <FileText aria-hidden="true" />
        匯出報表
      </MenuItem>
      <MenuSeparator />
      <MenuItem variant="destructive">
        <Trash2 aria-hidden="true" />
        刪除工作區
      </MenuItem>
    </Menu>
  );
}

/* --------------------------------------- Page ---------------------------------------- */

export default function MenuPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Menu</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Menu
            用於縱向展示一系列具備關聯性的操作指令、跳轉連結或狀態切換。它是一個純靜態佈局元件，不自帶任何彈窗彈出邏輯，完全依賴父級容器（如
            Dropdown、Sidebar、Command Palette）來決定其呈現方式；Dropdown 的浮層內裝的就是這一塊，兩者共用同一套表面樣式。
          </p>
        </header>
      </Reveal>

      {/* Showcase sections */}
      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Basic"
            code={`<Menu>\n  <MenuItem>個人資訊</MenuItem>\n  <MenuItem>通知設定</MenuItem>\n  <MenuItem>API Key</MenuItem>\n  <MenuItem>隱私權條款</MenuItem>\n  <MenuItem>法律宣告</MenuItem>\n  <MenuItem>免責聲明</MenuItem>\n</Menu>`}
          >
            <PreviewPanel>
              <BasicMenu />
            </PreviewPanel>
            <PreviewPanel dark>
              <BasicMenu />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Dividers"
            code={`<Menu>\n  <MenuItem><IdCard />個人資訊</MenuItem>\n  <MenuItem><Settings />通知設定</MenuItem>\n  <MenuItem><KeyRound />API Key</MenuItem>\n  <MenuSeparator />\n  <MenuItem><FileText />隱私權條款</MenuItem>\n  <MenuItem><FileText />法律宣告</MenuItem>\n  <MenuItem><FileText />免責聲明</MenuItem>\n</Menu>`}
          >
            <PreviewPanel>
              <DividerMenu />
            </PreviewPanel>
            <PreviewPanel dark>
              <DividerMenu />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="03. Section Headers"
            code={`<Menu>\n  <MenuLabel>Personal</MenuLabel>\n  <MenuItem><IdCard />個人資訊</MenuItem>\n  <MenuItem><Settings />通知設定</MenuItem>\n  <MenuItem><KeyRound />API Key</MenuItem>\n  <MenuLabel>Documentation</MenuLabel>\n  <MenuItem><FileText />隱私權條款</MenuItem>\n  <MenuItem><FileText />法律宣告</MenuItem>\n  <MenuItem><FileText />免責聲明</MenuItem>\n</Menu>`}
          >
            <PreviewPanel>
              <SectionHeaderMenu />
            </PreviewPanel>
            <PreviewPanel dark>
              <SectionHeaderMenu />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="04. Sub-menu"
            code={`{/* 巢狀是 Menu 自己的：MenuSub 只記開合，MenuSubContent 用 left-full 定位，\n    沒有 portal、也沒有浮層計算。 */}\n<Menu>\n  <MenuItem><IdCard />個人資訊</MenuItem>\n  <MenuSub>\n    <MenuSubTrigger><Settings />通知設定</MenuSubTrigger>\n    <MenuSubContent>\n      <MenuItem>應用通知</MenuItem>\n      <MenuItem>推播設定</MenuItem>\n      <MenuItem>團隊動態</MenuItem>\n    </MenuSubContent>\n  </MenuSub>\n  <MenuItem><KeyRound />API Key</MenuItem>\n  <MenuSeparator />\n  <MenuItem><FileText />隱私權條款</MenuItem>\n  <MenuItem><FileText />法律宣告</MenuItem>\n  <MenuItem><FileText />免責聲明</MenuItem>\n</Menu>`}
          >
            <PreviewPanel>
              <SubMenu />
            </PreviewPanel>
            <PreviewPanel dark>
              <SubMenu />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="05. Disabled & Destructive"
            code={`{/* 設計稿的四組沒有涵蓋這三種列，目前是程式端的延伸。 */}\n<Menu>\n  <MenuItem>\n    <KeyRound />API Key\n    <MenuShortcut>⌘K</MenuShortcut>\n  </MenuItem>\n  <MenuItem disabled><FileText />匯出報表</MenuItem>\n  <MenuSeparator />\n  <MenuItem variant="destructive"><Trash2 />刪除工作區</MenuItem>\n</Menu>`}
          >
            <PreviewPanel>
              <StatusMenu />
            </PreviewPanel>
            <PreviewPanel dark>
              <StatusMenu />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>

      <Reveal>
        <PropsTable of={["MenuLabel", "MenuItem", "MenuSub", "MenuSubTrigger"]} />
      </Reveal>
    </div>
  );
}
