"use client";

import { FileText, IdCard, KeyRound, Settings } from "lucide-react";
import { Button } from "@/registry/syncai/ui/button";
import {
  Menu,
  MenuItem,
  MenuLabel,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
} from "@/registry/syncai/ui/menu";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { Reveal } from "@/components/motion/reveal";

/**
 * Menu is a purely static layout component — it has no trigger, no open
 * state and no floating logic of its own. Every showcase below composes it
 * with a plain (disabled) `Button` purely to echo the Figma mock of "this is
 * what a container like Dropdown mounts inside its popover" — the button
 * itself never opens or closes anything here.
 */
function MenuTrigger() {
  return (
    <Button variant="secondary" disabled>
      Menu
    </Button>
  );
}

/* ------------------------------------ 01. Basic ------------------------------------ */

function BasicMenu() {
  return (
    <Menu className="w-44">
      <MenuItem>個人資訊</MenuItem>
      <MenuItem highlighted>通知設定</MenuItem>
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
    <Menu className="w-44">
      <MenuItem>
        <IdCard aria-hidden="true" />
        個人資訊
      </MenuItem>
      <MenuItem highlighted>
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
    <Menu className="w-44">
      <MenuLabel>Personal</MenuLabel>
      <MenuItem>
        <IdCard aria-hidden="true" />
        個人資訊
      </MenuItem>
      <MenuItem highlighted>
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
    <Menu className="w-44">
      <MenuItem>
        <IdCard aria-hidden="true" />
        個人資訊
      </MenuItem>
      <MenuSub open>
        <MenuSubTrigger highlighted>
          <Settings aria-hidden="true" />
          通知設定
        </MenuSubTrigger>
        <MenuSubContent>
          <MenuItem>應用通知</MenuItem>
          <MenuItem highlighted>推播設定</MenuItem>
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

/* --------------------------------------- Page ---------------------------------------- */

export default function MenuPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <p className="font-ui text-xs font-bold uppercase tracking-[2.4px] text-(--fc-eyebrow)">
            Components &gt; <span>Menu</span>
          </p>
          <h1 className="font-brand text-6xl font-black tracking-[2px] text-(--fc-anchor-grey)">Menu</h1>
          <p className="max-w-prose text-lg leading-[1.6] text-(--fc-body)">
            Menu
            用於縱向展示一系列具備關聯性的操作指令、跳轉連結或狀態切換。它是一個純靜態佈局元件，不自帶任何彈窗彈出邏輯，完全依賴父級容器（如
            Dropdown、Sidebar）來決定其呈現方式。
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
            <PreviewPanel className="min-h-85 items-start justify-center pt-16">
              <div className="flex flex-col items-center gap-2">
                <MenuTrigger />
                <BasicMenu />
              </div>
            </PreviewPanel>
            <PreviewPanel dark className="min-h-85 items-start justify-center pt-16">
              <div className="flex flex-col items-center gap-2">
                <MenuTrigger />
                <BasicMenu />
              </div>
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Dividers"
            code={`<Menu>\n  <MenuItem><IdCard />個人資訊</MenuItem>\n  <MenuItem><Settings />通知設定</MenuItem>\n  <MenuItem><KeyRound />API Key</MenuItem>\n  <MenuSeparator />\n  <MenuItem><FileText />隱私權條款</MenuItem>\n  <MenuItem><FileText />法律宣告</MenuItem>\n  <MenuItem><FileText />免責聲明</MenuItem>\n</Menu>`}
          >
            <PreviewPanel className="min-h-100 items-start justify-center pt-16">
              <div className="flex flex-col items-center gap-2">
                <MenuTrigger />
                <DividerMenu />
              </div>
            </PreviewPanel>
            <PreviewPanel dark className="min-h-100 items-start justify-center pt-16">
              <div className="flex flex-col items-center gap-2">
                <MenuTrigger />
                <DividerMenu />
              </div>
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="03. Section Headers"
            code={`<Menu>\n  <MenuLabel>Personal</MenuLabel>\n  <MenuItem><IdCard />個人資訊</MenuItem>\n  <MenuItem><Settings />通知設定</MenuItem>\n  <MenuItem><KeyRound />API Key</MenuItem>\n  <MenuLabel>Documentation</MenuLabel>\n  <MenuItem><FileText />隱私權條款</MenuItem>\n  <MenuItem><FileText />法律宣告</MenuItem>\n  <MenuItem><FileText />免責聲明</MenuItem>\n</Menu>`}
          >
            <PreviewPanel className="min-h-110 items-start justify-center pt-16">
              <div className="flex flex-col items-center gap-2">
                <MenuTrigger />
                <SectionHeaderMenu />
              </div>
            </PreviewPanel>
            <PreviewPanel dark className="min-h-110 items-start justify-center pt-16">
              <div className="flex flex-col items-center gap-2">
                <MenuTrigger />
                <SectionHeaderMenu />
              </div>
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="04. Sub-menu"
            code={`<Menu>\n  <MenuItem><IdCard />個人資訊</MenuItem>\n  <MenuSub>\n    <MenuSubTrigger><Settings />通知設定</MenuSubTrigger>\n    <MenuSubContent>\n      <MenuItem>應用通知</MenuItem>\n      <MenuItem>推播設定</MenuItem>\n      <MenuItem>團隊動態</MenuItem>\n    </MenuSubContent>\n  </MenuSub>\n  <MenuItem><KeyRound />API Key</MenuItem>\n  <MenuSeparator />\n  <MenuItem><FileText />隱私權條款</MenuItem>\n  <MenuItem><FileText />法律宣告</MenuItem>\n  <MenuItem><FileText />免責聲明</MenuItem>\n</Menu>`}
          >
            <PreviewPanel className="min-h-110 w-full items-start justify-center pt-16 sm:col-span-2">
              <div className="flex flex-col items-center gap-2">
                <MenuTrigger />
                <SubMenu />
              </div>
            </PreviewPanel>
            <PreviewPanel dark className="min-h-110 w-full items-start justify-center pt-16 sm:col-span-2">
              <div className="flex flex-col items-center gap-2">
                <MenuTrigger />
                <SubMenu />
              </div>
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>
    </div>
  );
}
