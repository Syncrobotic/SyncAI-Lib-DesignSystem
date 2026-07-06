"use client";

import { useState } from "react";
import { FileText, IdCard, KeyRound, Settings } from "lucide-react";
import { Button } from "@/registry/syncai/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/registry/syncai/ui/dropdown-menu";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

/**
 * Radix Popovers/Menus portal their content to `document.body` by default,
 * which would escape the `.dark` class scoped to the dark `PreviewPanel`
 * wrapper — breaking the CSS custom properties (`--popover`, `--background`,
 * etc.) that depend on inheriting from a `.dark` ancestor. Mounting an empty
 * anchor `<div>` *inside* the dark panel and portaling into it keeps the menu
 * content within the correct inherited scope.
 */
function PortalHost({ children }: { children: (container: HTMLDivElement | null) => React.ReactNode }) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  return (
    <>
      <div ref={setContainer} />
      {children(container)}
    </>
  );
}

/**
 * Every showcase below keeps its menu permanently open (`open` with no
 * `onOpenChange`) so the docs page can render the expanded state as a static
 * screenshot rather than requiring a click. `modal={false}` stops Radix from
 * trapping focus / disabling body pointer-events, since several of these
 * "always open" menus coexist on one page.
 */
const menuRootProps = { open: true, modal: false } as const;
const preventAutoFocus = { onCloseAutoFocus: (event: Event) => event.preventDefault() };

/** Forces the vivid "focused row" look the design calls out on one item per menu. */
function highlight(active?: boolean) {
  return active
    ? "bg-primary text-primary-foreground focus:bg-primary focus:text-primary-foreground data-[highlighted]:bg-primary data-[highlighted]:text-primary-foreground data-[state=open]:bg-primary data-[state=open]:text-primary-foreground [&_svg]:text-primary-foreground"
    : undefined;
}

function MenuTrigger() {
  return (
    <DropdownMenuTrigger asChild>
      <Button variant="secondary">Dropdown</Button>
    </DropdownMenuTrigger>
  );
}

/* ------------------------------------ 01. Basic ------------------------------------ */

function BasicMenu({ container }: { container?: HTMLDivElement | null }) {
  return (
    <DropdownMenu {...menuRootProps}>
      <MenuTrigger />
      <DropdownMenuContent container={container} align="start" className="w-44" {...preventAutoFocus}>
        <DropdownMenuItem>個人資訊</DropdownMenuItem>
        <DropdownMenuItem className={highlight(true)}>通知設定</DropdownMenuItem>
        <DropdownMenuItem>API Key</DropdownMenuItem>
        <DropdownMenuItem>隱私權條款</DropdownMenuItem>
        <DropdownMenuItem>法律宣告</DropdownMenuItem>
        <DropdownMenuItem>免責聲明</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/* ----------------------------------- 02. Dividers ----------------------------------- */

function DividerMenu({ container }: { container?: HTMLDivElement | null }) {
  return (
    <DropdownMenu {...menuRootProps}>
      <MenuTrigger />
      <DropdownMenuContent container={container} align="start" className="w-44" {...preventAutoFocus}>
        <DropdownMenuItem>
          <IdCard aria-hidden="true" />
          個人資訊
        </DropdownMenuItem>
        <DropdownMenuItem className={highlight(true)}>
          <Settings aria-hidden="true" />
          通知設定
        </DropdownMenuItem>
        <DropdownMenuItem>
          <KeyRound aria-hidden="true" />
          API Key
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem>
          <FileText aria-hidden="true" />
          隱私權條款
        </DropdownMenuItem>
        <DropdownMenuItem>
          <FileText aria-hidden="true" />
          法律宣告
        </DropdownMenuItem>
        <DropdownMenuItem>
          <FileText aria-hidden="true" />
          免責聲明
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/* --------------------------------- 03. Section Headers --------------------------------- */

function SectionHeaderMenu({ container }: { container?: HTMLDivElement | null }) {
  return (
    <DropdownMenu {...menuRootProps}>
      <MenuTrigger />
      <DropdownMenuContent container={container} align="start" className="w-44" {...preventAutoFocus}>
        <DropdownMenuLabel>Personal</DropdownMenuLabel>
        <DropdownMenuItem>
          <IdCard aria-hidden="true" />
          個人資訊
        </DropdownMenuItem>
        <DropdownMenuItem className={highlight(true)}>
          <Settings aria-hidden="true" />
          通知設定
        </DropdownMenuItem>
        <DropdownMenuItem>
          <KeyRound aria-hidden="true" />
          API Key
        </DropdownMenuItem>
        <DropdownMenuLabel>Documentation</DropdownMenuLabel>
        <DropdownMenuItem>
          <FileText aria-hidden="true" />
          隱私權條款
        </DropdownMenuItem>
        <DropdownMenuItem>
          <FileText aria-hidden="true" />
          法律宣告
        </DropdownMenuItem>
        <DropdownMenuItem>
          <FileText aria-hidden="true" />
          免責聲明
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/* ------------------------------------ 04. Sub-menu ------------------------------------ */

function SubMenu({ container }: { container?: HTMLDivElement | null }) {
  return (
    <DropdownMenu {...menuRootProps}>
      <MenuTrigger />
      <DropdownMenuContent container={container} align="start" className="w-44" {...preventAutoFocus}>
        <DropdownMenuItem>
          <IdCard aria-hidden="true" />
          個人資訊
        </DropdownMenuItem>
        <DropdownMenuSub open>
          <DropdownMenuSubTrigger className={highlight(true)}>
            <Settings aria-hidden="true" />
            通知設定
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent container={container} {...preventAutoFocus}>
            <DropdownMenuItem>應用通知</DropdownMenuItem>
            <DropdownMenuItem className={highlight(true)}>推播設定</DropdownMenuItem>
            <DropdownMenuItem>團隊動態</DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuItem>
          <KeyRound aria-hidden="true" />
          API Key
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem>
          <FileText aria-hidden="true" />
          隱私權條款
        </DropdownMenuItem>
        <DropdownMenuItem>
          <FileText aria-hidden="true" />
          法律宣告
        </DropdownMenuItem>
        <DropdownMenuItem>
          <FileText aria-hidden="true" />
          免責聲明
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/* --------------------------------------- Page ---------------------------------------- */

export default function DropdownPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <p className="font-ui text-xs font-bold uppercase tracking-[2.4px] text-(--fc-eyebrow)">
            Components &gt; <span>Dropdown</span>
          </p>
          <h1 className="font-brand text-6xl font-black tracking-[2px] text-(--fc-anchor-grey)">Dropdown</h1>
          <p className="max-w-prose text-lg leading-[1.6] text-(--fc-body)">
            Dropdown
            用於在有限的空間內收納一組操作命令或多個目標跳轉連結，屬於非恆常浮動實體，它不佔用常態畫布空間，擁有極高的空間利用率，通常在完成操作或點擊空白處時自動關閉。
          </p>
        </header>
      </Reveal>

      {/* Showcase sections */}
      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Basic"
            code={`<DropdownMenu>\n  <DropdownMenuTrigger asChild>\n    <Button variant="secondary">Dropdown</Button>\n  </DropdownMenuTrigger>\n  <DropdownMenuContent align="start">\n    <DropdownMenuItem>個人資訊</DropdownMenuItem>\n    <DropdownMenuItem>通知設定</DropdownMenuItem>\n    <DropdownMenuItem>API Key</DropdownMenuItem>\n    <DropdownMenuItem>隱私權條款</DropdownMenuItem>\n    <DropdownMenuItem>法律宣告</DropdownMenuItem>\n    <DropdownMenuItem>免責聲明</DropdownMenuItem>\n  </DropdownMenuContent>\n</DropdownMenu>`}
          >
            <PreviewPanel className="min-h-85 items-start justify-center pt-16">
              <BasicMenu />
            </PreviewPanel>
            <PreviewPanel dark className="min-h-85 items-start justify-center pt-16">
              <PortalHost>{(container) => <BasicMenu container={container} />}</PortalHost>
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Dividers"
            code={`<DropdownMenuContent align="start">\n  <DropdownMenuItem><IdCard />個人資訊</DropdownMenuItem>\n  <DropdownMenuItem><Settings />通知設定</DropdownMenuItem>\n  <DropdownMenuItem><KeyRound />API Key</DropdownMenuItem>\n  <DropdownMenuSeparator />\n  <DropdownMenuItem><FileText />隱私權條款</DropdownMenuItem>\n  <DropdownMenuItem><FileText />法律宣告</DropdownMenuItem>\n  <DropdownMenuItem><FileText />免責聲明</DropdownMenuItem>\n</DropdownMenuContent>`}
          >
            <PreviewPanel className="min-h-100 items-start justify-center pt-16">
              <DividerMenu />
            </PreviewPanel>
            <PreviewPanel dark className="min-h-100 items-start justify-center pt-16">
              <PortalHost>{(container) => <DividerMenu container={container} />}</PortalHost>
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="03. Section Headers"
            code={`<DropdownMenuContent align="start">\n  <DropdownMenuLabel>Personal</DropdownMenuLabel>\n  <DropdownMenuItem><IdCard />個人資訊</DropdownMenuItem>\n  <DropdownMenuItem><Settings />通知設定</DropdownMenuItem>\n  <DropdownMenuItem><KeyRound />API Key</DropdownMenuItem>\n  <DropdownMenuLabel>Documentation</DropdownMenuLabel>\n  <DropdownMenuItem><FileText />隱私權條款</DropdownMenuItem>\n  <DropdownMenuItem><FileText />法律宣告</DropdownMenuItem>\n  <DropdownMenuItem><FileText />免責聲明</DropdownMenuItem>\n</DropdownMenuContent>`}
          >
            <PreviewPanel className="min-h-110 items-start justify-center pt-16">
              <SectionHeaderMenu />
            </PreviewPanel>
            <PreviewPanel dark className="min-h-110 items-start justify-center pt-16">
              <PortalHost>{(container) => <SectionHeaderMenu container={container} />}</PortalHost>
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="04. Sub-menu"
            code={`<DropdownMenuContent align="start">\n  <DropdownMenuItem><IdCard />個人資訊</DropdownMenuItem>\n  <DropdownMenuSub>\n    <DropdownMenuSubTrigger><Settings />通知設定</DropdownMenuSubTrigger>\n    <DropdownMenuSubContent>\n      <DropdownMenuItem>應用通知</DropdownMenuItem>\n      <DropdownMenuItem>推播設定</DropdownMenuItem>\n      <DropdownMenuItem>團隊動態</DropdownMenuItem>\n    </DropdownMenuSubContent>\n  </DropdownMenuSub>\n  <DropdownMenuItem><KeyRound />API Key</DropdownMenuItem>\n  <DropdownMenuSeparator />\n  <DropdownMenuItem><FileText />隱私權條款</DropdownMenuItem>\n  <DropdownMenuItem><FileText />法律宣告</DropdownMenuItem>\n  <DropdownMenuItem><FileText />免責聲明</DropdownMenuItem>\n</DropdownMenuContent>`}
          >
            <PreviewPanel className={cn("min-h-110 w-full items-start justify-center pt-16 sm:col-span-2")}>
              <SubMenu />
            </PreviewPanel>
            <PreviewPanel dark className="min-h-110 w-full items-start justify-center pt-16 sm:col-span-2">
              <PortalHost>{(container) => <SubMenu container={container} />}</PortalHost>
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>
    </div>
  );
}
