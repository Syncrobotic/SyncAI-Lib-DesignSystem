"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft, ChevronRight, Menu } from "lucide-react";
import { ComponentsSidebar } from "@/components/components/sidebar";
import { FoundationsSidebar } from "@/components/foundations/sidebar";
import { Logo } from "@/components/home/logo";
import { PatternsSidebar } from "@/components/patterns/sidebar";
import { TemplatesSidebar } from "@/components/templates/sidebar";
import { cn } from "@/lib/utils";
import { Drawer, DrawerContent, DrawerTitle, DrawerTrigger } from "@/registry/syncai/ui/drawer";
import { TopBarIconButton } from "@/registry/syncai/ui/top-bar";

/* --------------------------------------------------------------------------
 * 窄螢幕的導覽。
 *
 * lg 以下，導覽列那排站台連結是 hidden 的，四條側邊欄也是 hidden lg:block ——
 * 加起來，手機上從首頁走不到元件庫，區段內也換不到別的區段。這顆漢堡就是那條路。
 *
 * 一次只給一層。手機的畫面裝不下「四個區段 + 當下區段的四十五個頁面」攤在同一
 * 張清單上 —— 那是一條要捲很久、而且看不出層級的長條。所以抽屜是抽屜該有的樣
 * 子：先選區段，滑進去，再選頁面，上面那列可以退回來。
 *
 * 四個區段的側邊欄都由這裡自己載（不是 layout 傳進來），因為第二層可以是「不是
 * 當下這一段」的那一段 —— 在 Components 的頁上也要能翻 Foundations 的目錄。
 * ------------------------------------------------------------------------ */

const SECTIONS = [
  { key: "foundations", label: "Foundations", render: () => <FoundationsSidebar variant="drawer" /> },
  { key: "components", label: "Components", render: () => <ComponentsSidebar variant="drawer" /> },
  { key: "patterns", label: "Patterns", render: () => <PatternsSidebar variant="drawer" /> },
  { key: "templates", label: "Templates", render: () => <TemplatesSidebar variant="drawer" /> },
] as const;

type SectionKey = (typeof SECTIONS)[number]["key"];

export function MobileMenu() {
  const [open, setOpen] = React.useState(false);
  const [section, setSection] = React.useState<SectionKey | null>(null);
  // 退回第一層時，第二層要留在原地把滑出去的動畫演完，所以面板記的是「最後看過
  // 的那一段」，不是當下選的那一段。
  const [shown, setShown] = React.useState<SectionKey | null>(null);
  const pathname = usePathname();
  const seen = React.useRef(pathname);
  // 進出一層要把焦點也帶過去。被 inert 蓋住的那一層若還握著焦點，鍵盤與讀屏
  // 會掉回 body —— 看起來像是整個抽屜不見了。
  const backRef = React.useRef<HTMLButtonElement>(null);
  const rowRefs = React.useRef(new Map<SectionKey, HTMLButtonElement | null>());

  React.useEffect(() => {
    if (seen.current !== pathname) {
      seen.current = pathname;
      setOpen(false);
    }
  }, [pathname]);

  const enter = (key: SectionKey) => {
    setShown(key);
    setSection(key);
    requestAnimationFrame(() => backRef.current?.focus());
  };

  const back = () => {
    const key = section;
    setSection(null);
    requestAnimationFrame(() => {
      if (key) rowRefs.current.get(key)?.focus();
    });
  };

  const shownSection = SECTIONS.find((s) => s.key === shown);

  return (
    <Drawer
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        // 收在開的時候做，關的時候做會讓正在滑走的抽屜先跳回第一層。
        if (next) setSection(null);
      }}
    >
      <DrawerTrigger asChild>
        <TopBarIconButton aria-label="開啟導覽" className="lg:hidden">
          <Menu aria-hidden="true" />
        </TopBarIconButton>
      </DrawerTrigger>
      {/* 抽屜自己就是導覽，不留內距也不用抽屜的標題列。標題仍然要給 —— Radix 要
          content 有可及名稱，螢幕閱讀器靠它知道這是什麼。 */}
      <DrawerContent side="left" className="w-64 max-w-[85vw] overflow-hidden p-0">
        <DrawerTitle className="sr-only">
          {section ? `${SECTIONS.find((s) => s.key === section)?.label} 導覽` : "網站導覽"}
        </DrawerTitle>

        <div className="flex h-full min-h-0 flex-col">
          {/* 關閉鍵是 absolute top-6 right-6、高 72 —— 它的位置是照抽屜自己的 p-6
              算的，而這個抽屜把內距關掉了（整條側邊欄要貼齊邊）。所以這一列把那
              24 的上緣補回來：內容盒從 24 到 96，中線 60，剛好跟叉叉同一條線；
              沒補之前中線在 48，叉叉低了 12。 */}
          <div className="flex h-24 shrink-0 items-center border-b border-(--fc-hairline) px-6 pt-6">
            {section ? (
              <button
                type="button"
                ref={backRef}
                onClick={back}
                className="-ml-1 flex cursor-pointer items-center gap-1 rounded-xs py-1 pr-2 pl-1 font-sans text-sm font-bold text-(--sb-item-active-fg) outline-none focus-visible:ring-1 focus-visible:ring-(--sb-item-ring)"
              >
                <ChevronLeft className="size-4 shrink-0" aria-hidden="true" />
                {SECTIONS.find((s) => s.key === section)?.label}
              </button>
            ) : (
              <Link href="/" aria-label="SYNCROBOTIC home">
                <Logo variant="nav" />
              </Link>
            )}
          </div>

          {/* 兩層排成一條，整條平移 —— 兩塊各自留在原地淡入淡出的話，看不出是
              「走進去」還是「換了一張清單」。 */}
          <div className="min-h-0 flex-1 overflow-hidden">
            <div
              className={cn(
                "flex h-full w-[200%] transition-transform duration-300 ease-standard motion-reduce:transition-none",
                section && "-translate-x-1/2",
              )}
            >
              <nav
                aria-label="主要導覽"
                inert={section !== null}
                className="flex h-full w-1/2 shrink-0 flex-col gap-1 overflow-y-auto px-4 py-5"
              >
                {SECTIONS.map(({ key, label }) => {
                  const here = pathname.startsWith(`/${key}`);
                  return (
                    <button
                      key={key}
                      ref={(node) => {
                        rowRefs.current.set(key, node);
                      }}
                      type="button"
                      onClick={() => enter(key)}
                      className={cn(
                        "relative flex h-9 w-full cursor-pointer items-center justify-between overflow-hidden rounded-xs px-3 font-sans text-sm transition-colors outline-none",
                        "hover:bg-(--sb-item-bg) focus-visible:ring-1 focus-visible:ring-(--sb-item-ring)",
                        here
                          ? // 目前所在的那一段，跟側邊欄選取中的那一列同一個寫法：
                            // 底色、粗體、左邊那條 4px。
                            "bg-(--sb-item-bg) font-bold text-(--sb-item-active-fg) before:absolute before:inset-y-0 before:left-0 before:w-1 before:bg-(--brand-active) before:content-['']"
                          : "text-(--sb-item-fg)",
                      )}
                    >
                      {label}
                      <ChevronRight className="size-3.5 shrink-0 opacity-60" aria-hidden="true" />
                    </button>
                  );
                })}
              </nav>

              <div inert={section === null} className="h-full w-1/2 shrink-0">
                {shownSection ? shownSection.render() : null}
              </div>
            </div>
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
