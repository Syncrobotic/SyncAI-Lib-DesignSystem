"use client";

import * as React from "react";
import { Globe, Moon, Sun } from "lucide-react";

import { Avatar } from "@/registry/syncai/ui/avatar";
import { Button } from "@/registry/syncai/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/registry/syncai/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import {
  TopBar,
  TopBarGroup,
  TopBarIconButton,
  TopBarLink,
  TopBarNav,
  TopBarSearch,
  TopBarTitle,
  TopBarWorkspace,
} from "@/registry/syncai/ui/top-bar";
import { BrandScope } from "@/components/components/brand-tabs";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Logo } from "@/components/home/logo";
import { Reveal } from "@/components/motion/reveal";

/**
 * The file's bell rather than the icon set's: a struck outline at 1.8 with a
 * solid nub on top, on a 21x20 box. Its own drawing carries var(--fc-anchor-grey) at 80%,
 * which is exactly --tbar-link-fg, so it takes currentColor here and fades
 * with everything else in the row instead of being faded twice.
 */
function Bell({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 21 20" fill="none" className={className} aria-hidden="true">
      <path
        d="M10.5104 1.66669C10.3914 1.63561 10.2876 1.6058 10.2141 1.58382C10.1392 1.56185 10.0912 1.5495 10.0417 1.5495C9.99212 1.5495 9.94408 1.56185 9.86917 1.58382C9.79571 1.6058 9.69187 1.63561 9.57291 1.66669C9.46874 1.69446 9.37499 1.72224 9.29166 1.75002C8.95832 1.86113 8.79166 1.97224 8.79166 2.08335C8.79166 2.47224 9.01851 2.86113 9.47221 3.25002C9.50462 3.2778 9.53818 3.30558 9.57291 3.33335C9.66075 3.40226 9.74466 3.46834 9.82141 3.51706C9.89893 3.56579 9.969 3.59316 10.0417 3.59316C10.1143 3.59316 10.1844 3.56579 10.2619 3.51706C10.3386 3.46834 10.4226 3.40226 10.5104 3.33335C10.5451 3.30558 10.5787 3.2778 10.6111 3.25002C11.0648 2.86113 11.2917 2.47224 11.2917 2.08335C11.2917 1.97224 11.125 1.86113 10.7917 1.75002C10.7083 1.72224 10.6146 1.69446 10.5104 1.66669Z"
        fill="currentColor"
      />
      <path
        d="M5.43924 8.33333C5.43924 7.11776 5.92414 5.95197 6.78726 5.09243C7.65039 4.23289 8.82103 3.75 10.0417 3.75C11.2623 3.75 12.433 4.23289 13.2961 5.09243C14.1592 5.95197 14.6441 7.11776 14.6441 8.33333C14.6441 13.3333 16.7361 15 16.7361 15H3.34723C3.34723 15 5.43924 13.3333 5.43924 8.33333Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.53125 15C7.53125 15.663 7.79574 16.2989 8.26653 16.7678C8.73733 17.2366 9.37586 17.5 10.0417 17.5C10.7075 17.5 11.346 17.2366 11.8168 16.7678C12.2876 16.2989 12.5521 15.663 12.5521 15"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * The brand SVGs are indigo files served through next/image, so they cannot
 * take a colour from the page. Inside a dark panel they are filtered to white,
 * which is what the file's dark instances draw (854:11394).
 */
const LOGO = "dark:brightness-0 dark:invert";

// 窄螢幕只留圖記：字標 88 寬，在 390 的頁首上一個人吃掉四分之一，而這幾條
// bar 上該留著的（導覽、搜尋、帳號、主要動作）都比它急。
const MARK_ONLY = "hidden sm:block";

// 文件站的預覽框比整頁窄得多：量到 01 那條整排要 778 的框，而面板到了 xl
// 才有 880。所以這裡把分界點往上調到 xl —— 元件本身的預設仍然是 md。
const COLLAPSE_AT = "xl" as const;

// 收起來之後漢堡與標誌之間要是 16，跟站台頁首一致（SiteNav 是 gap-4 lg:gap-10），
// 不是 bar 桌機版的 24 —— 下面那幾條 bar（與 03 的那個 group）因此都帶著
// max-xl:gap-4。class 寫死在各自的 className 上，Tailwind 掃的是原始碼。

/**
 * Radix portals a menu to `document.body`, which escapes the `.dark` class on
 * the dark panel and leaves it wearing the light palette. Mounting an anchor
 * inside the panel and portaling into that keeps it in scope.
 */
function PortalHost({ children }: { children: (container: HTMLDivElement | null) => React.ReactNode }) {
  const [container, setContainer] = React.useState<HTMLDivElement | null>(null);
  return (
    <>
      <div ref={setContainer} />
      {children(container)}
    </>
  );
}

/** Every composition's nav is live: clicking a label moves the selection. */
function useNav(items: string[], initial: string) {
  const [active, setActive] = React.useState(initial);
  const links = items.map((label) => ({
    label,
    active: label === active,
    onClick: (event: React.MouseEvent) => {
      event.preventDefault();
      setActive(label);
    },
  }));
  return links;
}

const PRODUCT_NAV = ["Foundations", "Components", "Patterns", "Templates"];

/** The nav yields by fading only — no width change, so nothing is clipped
 *  mid-word — and comes back once the field has collapsed out of the way. */
const NAV_YIELD = "transition-opacity duration-200 ease-out motion-reduce:transition-none";
const WORKSPACES = ["Cloud Core", "Edge Fleet", "Vision Lab"];
/* 389:10156 draws two; a public bar that only offers Solutions and Features is
   thin enough that the row reads as a prototype, so it carries four. */
const MARKETING_NAV = ["Solutions", "Features", "Pricing", "Resources"];

/* ----------------------------- 01. Standard Global ----------------------------- */
/* 854:11335 / 854:11394 — the full bar: brand, the workspace chip, the product
   nav, then search, notifications and the account. */

function StandardGlobalDemo({ container }: { container?: HTMLDivElement | null }) {
  const links = useNav(PRODUCT_NAV, "Components");
  const [workspace, setWorkspace] = React.useState(WORKSPACES[0]);
  const [searching, setSearching] = React.useState(false);

  return (
    <TopBar className="justify-between max-xl:gap-4">
      {/* 窄畫面上漢堡排到最前面（order），但 bar 是 justify-between —— 空白
          會平均分到每個縫隙，標誌就被推到中間。把剩下的空白全給標誌右邊，
          漢堡與標誌才貼在一起，動作那組仍然靠右。 */}
      <TopBarGroup className="max-xl:mr-auto">
        <Logo className={LOGO} wordmarkClassName={MARK_ONLY} />
        {/* 工作區膠囊在手機上收起來：這條 bar 上標誌、導覽、搜尋、通知與帳號
            都得留著，膠囊是其中最能等的一個（切換工作區不是每天做的事）。 */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <TopBarWorkspace className="hidden sm:inline-flex">{workspace}</TopBarWorkspace>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" container={container}>
            {WORKSPACES.map((name) => (
              <DropdownMenuItem key={name} onSelect={() => setWorkspace(name)}>
                {name}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </TopBarGroup>

      <TopBarNav
        collapsible
        collapseAt={COLLAPSE_AT}
        aria-label="產品導覽"
        inert={searching}
        className={cn(NAV_YIELD, searching ? "opacity-0" : "opacity-100 delay-150")}
      >
        {links.map((link) => (
          <TopBarLink key={link.label} href="#" active={link.active} onClick={link.onClick}>
            {link.label}
          </TopBarLink>
        ))}
      </TopBarNav>

      <TopBarGroup>
        <TopBarSearch open={searching} onOpenChange={setSearching} />
        <TopBarIconButton aria-label="通知">
          <Bell className="size-5" />
        </TopBarIconButton>
        <Avatar size="sm" initials="DU" />
      </TopBarGroup>
    </TopBar>
  );
}

/* ---------------------------- 02. Tabbed Navigation ---------------------------- */
/* 389:10116 — 64 tall, nothing but the brand and a nav pushed to the far edge. */

function TabbedDemo() {
  const links = useNav(PRODUCT_NAV, "Foundations");

  return (
    <TopBar size="md" className="justify-between max-xl:gap-4">
      {/* 窄畫面上漢堡排到最前面（order），但 bar 是 justify-between —— 空白
          會平均分到每個縫隙，標誌就被推到中間。把剩下的空白全給標誌右邊，
          漢堡與標誌才貼在一起，動作那組仍然靠右。 */}
      <Logo className={cn(LOGO, "max-xl:mr-auto")} wordmarkClassName={MARK_ONLY} />
      <TopBarNav collapsible collapseAt={COLLAPSE_AT} aria-label="產品導覽">
        {links.map((link) => (
          <TopBarLink key={link.label} href="#" active={link.active} onClick={link.onClick}>
            {link.label}
          </TopBarLink>
        ))}
      </TopBarNav>
    </TopBar>
  );
}

/* ---------------------------- 03. Contextual Action ---------------------------- */
/* 855:11368 — the nav sits with the brand (32 between them) and the right side
   trades the icon row for a search field and the theme control. The field
   opens the same way it does in 01, so the nav yields to it here too. */

function ContextualActionDemo() {
  const links = useNav(PRODUCT_NAV, "Components");
  const [night, setNight] = React.useState(false);
  const [searching, setSearching] = React.useState(false);

  return (
    <TopBar className="justify-between">
      <TopBarGroup className="gap-8 max-xl:gap-4">
        <Logo className={LOGO} wordmarkClassName={MARK_ONLY} />
        <TopBarNav
          collapsible
          collapseAt={COLLAPSE_AT}
          aria-label="產品導覽"
          inert={searching}
          className={cn(NAV_YIELD, searching ? "opacity-0" : "opacity-100 delay-150")}
        >
          {links.map((link) => (
            <TopBarLink key={link.label} href="#" active={link.active} onClick={link.onClick}>
              {link.label}
            </TopBarLink>
          ))}
        </TopBarNav>
      </TopBarGroup>

      <TopBarGroup>
        <TopBarSearch open={searching} onOpenChange={setSearching} />
        <TopBarIconButton
          aria-label={night ? "切換為淺色" : "切換為深色"}
          aria-pressed={night}
          onClick={() => setNight((value) => !value)}
        >
          {night ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
        </TopBarIconButton>
      </TopBarGroup>
    </TopBar>
  );
}

/* ------------------------------ 04. Workspace Bar ------------------------------ */
/* 854:11600 — a module's own inner page: no logo, an 18/Medium title holding
   the context instead. */

function WorkspaceDemo() {
  // Nothing has to yield here: the field sweeps over the empty middle of the
  // bar and stops well short of the title.
  const [searching, setSearching] = React.useState(false);

  return (
    <TopBar className="justify-between">
      <TopBarTitle>Typography Specification</TopBarTitle>
      <TopBarGroup>
        <TopBarSearch open={searching} onOpenChange={setSearching} />
        <TopBarIconButton aria-label="通知">
          <Bell className="size-5" />
        </TopBarIconButton>
      </TopBarGroup>
    </TopBar>
  );
}

/* ------------------------------ 05. Minimal Public ----------------------------- */
/* 854:11618 — the signed-out bar: a language control, a sign-in link and one
   primary call to action. */

function MinimalPublicDemo() {
  return (
    <TopBar size="md" className="justify-between">
      <Logo className={LOGO} wordmarkClassName={MARK_ONLY} />
      {/* 291:727 spaces this cluster at 24 rather than the 16 the others use */}
      <TopBarGroup className="gap-3 sm:gap-6">
        <TopBarIconButton aria-label="切換語言">
          <Globe aria-hidden="true" />
        </TopBarIconButton>
        <TopBarLink href="#" className="border-b-0 pb-0">
          Sign In
        </TopBarLink>
        <Button>Register</Button>
      </TopBarGroup>
    </TopBar>
  );
}

/* --------------------------- 06. Transparent Dynamic --------------------------- */
/* 389:10156 — transparent over the hero, frosted and stuck to the top once the
   page moves under it. The panel scrolls rather than the window so both halves
   of the variant are reachable here, and it fills the preview edge to edge —
   the point of this variant is the page underneath, so the page is the whole
   panel. What scrolls under the bar is deliberately blank, since the file draws
   no hero of its own and anything invented for one would be read as part of the
   spec. */

function TransparentDemo() {
  const [scrolled, setScrolled] = React.useState(false);

  return (
    // The ground fills the panel; the scrolling region is inset from the top
    // and bottom by the panel's own corner radius, so its scrollbar runs in
    // the straight part of the edge instead of being cut by the curve.
    /* spec-exempt（色碼）：情境用的天空漸層，讓人看得出這是一個會捲動的頁面，
    不是系統的面色。 */
    <div className="relative h-[300px] w-full bg-[linear-gradient(180deg,#e9e7f6_0%,#f4f4f9_38%,#fbfbfd_100%)] dark:bg-[linear-gradient(180deg,#1c1b3d_0%,#12152b_38%,#0b1120_100%)]">
      <div
        onScroll={(event) => setScrolled(event.currentTarget.scrollTop > 8)}
        className="absolute inset-x-0 inset-y-6 overflow-y-auto"
      >
      <div className="sticky top-0 z-10 px-5">
        <TopBar surface={scrolled ? "glass" : "transparent"} className="justify-between max-xl:gap-4">
          <Logo className={cn(LOGO, "max-xl:mr-auto")} wordmarkClassName={MARK_ONLY} />
          {/* 這排本來就是一條導覽（只是原本借了 TopBarGroup 排版），改成
              TopBarNav 之後窄螢幕會自己收成漢堡，Free Trial 留在外面 —— 行銷頁
              的主要動作不該藏進選單裡。
              直接掛在 bar 上而不是包一層 group：漢堡要排到標誌左邊，order 只在
              同一層有效。md:ml-auto 補回原本 group 的效果（標誌靠左，導覽與按鈕
              貼在右邊），bar 自己的 gap-6 就是原本 group 的 gap-6。 */}
          <TopBarNav collapsible collapseAt={COLLAPSE_AT} aria-label="產品導覽" className="xl:ml-auto">
            {MARKETING_NAV.map((label) => (
              <TopBarLink key={label} href="#" onClick={(event) => event.preventDefault()}>
                {label}
              </TopBarLink>
            ))}
          </TopBarNav>
          <Button>Free Trial</Button>
        </TopBar>
      </div>

      {/* Something to move under the bar, in the panel's own neutrals so it
          stays scenery: the blur has to have an edge to catch, or the frosted
          state looks the same as the transparent one. */}
      <div className="flex flex-col gap-4 px-8 pt-10 pb-8" aria-hidden="true">
        <div className="h-28 rounded-md bg-black/[0.04] dark:bg-white/[0.04]" />
        <div className="grid grid-cols-3 gap-4">
          <div className="h-20 rounded-md bg-black/[0.04] dark:bg-white/[0.04]" />
          <div className="h-20 rounded-md bg-black/[0.04] dark:bg-white/[0.04]" />
          <div className="h-20 rounded-md bg-black/[0.04] dark:bg-white/[0.04]" />
        </div>
      </div>
      </div>
    </div>
  );
}

/* ------------------------------------ Page ------------------------------------- */

const standardCode = `<TopBar className="justify-between">
  <TopBarGroup>
    <Logo />
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <TopBarWorkspace>Cloud Core</TopBarWorkspace>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">...</DropdownMenuContent>
    </DropdownMenu>
  </TopBarGroup>

  <TopBarNav>
    <TopBarLink href="#">Foundations</TopBarLink>
    <TopBarLink href="#" active>Components</TopBarLink>
    <TopBarLink href="#">Patterns</TopBarLink>
    <TopBarLink href="#">Templates</TopBarLink>
  </TopBarNav>

  <TopBarGroup>
    <TopBarIconButton aria-label="搜尋"><Search /></TopBarIconButton>
    <TopBarIconButton aria-label="通知"><Bell /></TopBarIconButton>
    <Avatar size="sm" initials="DU" />
  </TopBarGroup>
</TopBar>`;

const tabbedCode = `{/* 64 tall, and the nav carries the whole right side */}
<TopBar size="md" className="justify-between">
  <Logo />
  <TopBarNav>
    <TopBarLink href="#" active>Foundations</TopBarLink>
    <TopBarLink href="#">Components</TopBarLink>
    <TopBarLink href="#">Patterns</TopBarLink>
    <TopBarLink href="#">Templates</TopBarLink>
  </TopBarNav>
</TopBar>`;

const actionCode = `<TopBar className="justify-between">
  {/* 32 between the brand and the nav it sits with */}
  <TopBarGroup className="gap-8">
    <Logo />
    <TopBarNav>...</TopBarNav>
  </TopBarGroup>

  <TopBarGroup>
    {/* 放大鏡點開才展開欄位，與 01 同一組互動 */}
    <TopBarSearch open={searching} onOpenChange={setSearching} />
    <TopBarIconButton aria-label="切換為深色"><Moon /></TopBarIconButton>
  </TopBarGroup>
</TopBar>`;

const workspaceCode = `{/* 深層內頁不放 Logo，改用 18/Medium 的標題承載當前上下文 */}
<TopBar className="justify-between">
  <TopBarTitle>Typography Specification</TopBarTitle>
  <TopBarGroup>
    <TopBarSearch open={searching} onOpenChange={setSearching} />
    <TopBarIconButton aria-label="通知"><Bell /></TopBarIconButton>
  </TopBarGroup>
</TopBar>`;

const publicCode = `<TopBar size="md" className="justify-between">
  <Logo />
  <TopBarGroup>
    <TopBarIconButton aria-label="切換語言"><Globe /></TopBarIconButton>
    <TopBarLink href="#" className="border-b-0 pb-0">Sign In</TopBarLink>
    <Button>Register</Button>
  </TopBarGroup>
</TopBar>`;

const transparentCode = `const [scrolled, setScrolled] = React.useState(false);

{/* 停在頂端，捲動後從全透明轉為毛玻璃 */}
<TopBar surface={scrolled ? "glass" : "transparent"} className="justify-between">
  <Logo />
  <TopBarGroup className="gap-6">
    <TopBarLink href="#">Solutions</TopBarLink>
    <TopBarLink href="#">Features</TopBarLink>
    <TopBarLink href="#">Pricing</TopBarLink>
    <TopBarLink href="#">Resources</TopBarLink>
    <Button>Free Trial</Button>
  </TopBarGroup>
</TopBar>`;

export default function TopBarPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Top Bar</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Top Bar
            是在頁面最頂部提供恆常視覺錨點的系統框架，旨在引導使用者在不同核心模組間切換，並承載如搜尋、個人設定、通知中心等全域性操作，其視覺風格必須高度內斂、結構高度模組化，以確保不會搶奪主畫面內容的專注度。
          </p>
        </header>
      </Reveal>

      {/* Brand switcher + the previews it re-themes */}
      <BrandScope>
        <div className="flex flex-col gap-32">
          <Reveal>
            <ShowcaseSection title="01. Standard Global Top Bar" code={standardCode} previewClassName="sm:grid-cols-1">
              {/* Tall enough, and top-aligned, for the workspace menu to open
                  inside the panel: portalled into it, a menu that overhung
                  would take the page's own background through its blur. */}
              <PreviewPanel className="min-h-[260px] items-start px-4 py-10 sm:px-10">
                <PortalHost>{(container) => <StandardGlobalDemo container={container} />}</PortalHost>
              </PreviewPanel>
              <PreviewPanel dark className="min-h-[260px] items-start px-4 py-10 sm:px-10">
                <PortalHost>{(container) => <StandardGlobalDemo container={container} />}</PortalHost>
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>

          <Reveal>
            <ShowcaseSection title="02. Tabbed Navigation Top Bar" code={tabbedCode} previewClassName="sm:grid-cols-1">
              <PreviewPanel className="min-h-0 px-4 py-10 sm:px-10">
                <TabbedDemo />
              </PreviewPanel>
              <PreviewPanel dark className="min-h-0 px-4 py-10 sm:px-10">
                <TabbedDemo />
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>

          <Reveal>
            <ShowcaseSection title="03. Contextual Action Bar" code={actionCode} previewClassName="sm:grid-cols-1">
              <PreviewPanel className="min-h-0 px-4 py-10 sm:px-10">
                <ContextualActionDemo />
              </PreviewPanel>
              <PreviewPanel dark className="min-h-0 px-4 py-10 sm:px-10">
                <ContextualActionDemo />
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>

          <Reveal>
            <ShowcaseSection
              title="04. Contextual Workspace Bar"
              code={workspaceCode}
              codeFooter="各模組的深層功能內頁，不顯示 Logo，讓使用者能迅速確認當前業務上下文。"
              previewClassName="sm:grid-cols-1"
            >
              <PreviewPanel className="min-h-0 px-4 py-10 sm:px-10">
                <WorkspaceDemo />
              </PreviewPanel>
              <PreviewPanel dark className="min-h-0 px-4 py-10 sm:px-10">
                <WorkspaceDemo />
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>

          <Reveal>
            <ShowcaseSection
              title="05. Minimal Public Top Bar"
              code={publicCode}
              codeFooter="用於登入頁、註冊頁或新手引導的 Onboarding 獨立流程。"
              previewClassName="sm:grid-cols-1"
            >
              <PreviewPanel className="min-h-0 px-4 py-10 sm:px-10">
                <MinimalPublicDemo />
              </PreviewPanel>
              <PreviewPanel dark className="min-h-0 px-4 py-10 sm:px-10">
                <MinimalPublicDemo />
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>

          <Reveal>
            <ShowcaseSection
              title="06. Transparent Dynamic Top Bar"
              code={transparentCode}
              codeFooter="預設為全透明懸浮在 Hero Section 上，當頁面往下捲動時，背景動態轉為毛玻璃磨砂效果，並黏滯在頂端。"
              previewClassName="sm:grid-cols-1"
            >
              {/* Edge to edge: this variant is about a bar sitting on a page,
                  so the page it sits on is the whole panel rather than a card
                  inside one. The panel clips to its own 24 radius. */}
              <PreviewPanel className="min-h-0 overflow-hidden p-0">
                <TransparentDemo />
              </PreviewPanel>
              <PreviewPanel dark className="min-h-0 overflow-hidden p-0">
                <TransparentDemo />
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>
        </div>
      </BrandScope>

      <Reveal>
        <PropsTable of={["TopBar", "TopBarNav", "TopBarLink", "TopBarSearch"]} />
      </Reveal>
    </div>
  );
}
