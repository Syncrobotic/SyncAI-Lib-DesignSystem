"use client";

import * as React from "react";
import {
  BatteryCharging,
  BookOpen,
  Briefcase,
  Building2,
  Code,
  Dog,
  Factory,
  Gauge,
  History,
  Hospital,
  Mail,
  Newspaper,
  Package,
  School,
  Video,
  Warehouse,
} from "lucide-react";

import {
  NavigationMenu,
  NavigationMenuCard,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/registry/syncai/ui/navigation-menu";
import { menuLabelClass } from "@/registry/syncai/ui/menu";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* 2872:2 — Navigation Menu（Trigger 2872:128、Link 2872:129、Card 2872:130）：頂層照 Top Bar 的連結（312:5206），面板是 Menu 的外框，卡片的圖示是 muted 的 Icon Tile（2675:315）。 */

/* 每個主選單都是同一種面板：幾欄並排，每欄一個小標題加幾個連結。欄數不同，
   面板寬度就不同，共用框換選單時的縮放才看得出來。 */
type Menu = { label: string; columns: { heading?: string; links: string[] }[] };

const MENUS: Menu[] = [
  {
    label: "Robots",
    columns: [
      { heading: "SECURITY", links: ["Patrol dog", "Inspector", "Gate guard"] },
      { heading: "LOGISTICS", links: ["Courier", "Lift link", "Dock"] },
      { heading: "FLEET", links: ["Fleet map", "Remote updates"] },
    ],
  },
  {
    label: "Solutions",
    columns: [
      { heading: "INDUSTRIES", links: ["Warehouses", "Hospitals", "Campuses", "Factories"] },
      { heading: "BY NEED", links: ["Night patrol", "Last-yard delivery", "Asset inspection"] },
    ],
  },
  {
    label: "Resources",
    columns: [
      { heading: "LEARN", links: ["Guides", "Tutorials", "Webinars"] },
      { heading: "DEVELOPERS", links: ["API reference", "SDKs", "Changelog"] },
    ],
  },
  {
    label: "Company",
    columns: [{ heading: "COMPANY", links: ["About", "Careers", "Press", "Contact"] }],
  },
];

/* 02 用的單欄清單：每個面板一排連結，沒有小標題。 */
const SIMPLE_MENUS: Menu[] = [
  { label: "Robots", columns: [{ links: ["Patrol dog", "Courier", "Inspector", "Dock"] }] },
  { label: "Solutions", columns: [{ links: ["Warehouses", "Hospitals", "Campuses"] }] },
  { label: "Resources", columns: [{ links: ["Guides", "API reference", "Changelog"] }] },
  { label: "Company", columns: [{ links: ["About", "Careers", "Contact"] }] },
];

function SiteNav({ viewport, menus = MENUS }: { viewport?: boolean; menus?: Menu[] }) {
  /* 示範不跳頁：點連結只記下目前在哪一頁，面板關上，主選單跟著換成選中。 */
  const [current, setCurrent] = React.useState("Courier");
  const go = (page: string) => (event: React.MouseEvent) => {
    event.preventDefault();
    setCurrent(page);
  };

  /* Mega menu 的面板固定從左邊掛下來，至少跟整排導覽一樣寬，換選單時才不會忽寬忽窄。 */
  const list = React.useRef<HTMLUListElement>(null);
  const [rowWidth, setRowWidth] = React.useState<number>();
  React.useLayoutEffect(() => {
    const el = list.current;
    if (!el || viewport === false) return;
    const observer = new ResizeObserver(() => setRowWidth(el.offsetWidth));
    observer.observe(el);
    return () => observer.disconnect();
  }, [viewport]);

  return (
    <NavigationMenu viewport={viewport} style={{ "--row-width": rowWidth ? `${rowWidth}px` : undefined } as React.CSSProperties}>
      <NavigationMenuList ref={list} className="flex-wrap gap-y-2">
        {menus.map((menu) => (
          <NavigationMenuItem key={menu.label}>
            <NavigationMenuTrigger active={menu.columns.some((column) => column.links.includes(current))}>
              {menu.label}
            </NavigationMenuTrigger>
            <NavigationMenuContent className="min-w-(--row-width)">
              <div className="flex gap-2">
                {menu.columns.map((column) => (
                  <div key={column.links[0]} className="flex w-40 flex-col">
                    {column.heading ? <p className={menuLabelClass}>{column.heading}</p> : null}
                    <ul className="flex flex-col gap-0.5">
                      {column.links.map((name) => (
                        <li key={name}>
                          <NavigationMenuLink href="#" active={name === current} onClick={go(name)}>
                            {name}
                          </NavigationMenuLink>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </NavigationMenuContent>
          </NavigationMenuItem>
        ))}
        <NavigationMenuItem>
          <NavigationMenuLink href="#" active={current === "Docs"} onClick={go("Docs")}>
            Docs
          </NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}

/* 03 用跟 01、02 同一組主選單，只是每個去處都換成卡片，三個示範可以對照著看。 */
const CARD_MENUS = [
  {
    label: "Robots",
    cards: [
      { icon: <Dog />, title: "Patrol dog", description: "Four-legged security patrol, day and night." },
      { icon: <Package />, title: "Courier", description: "Indoor delivery between floors and halls." },
      { icon: <Gauge />, title: "Inspector", description: "Thermal and gauge reading on fixed routes." },
      { icon: <BatteryCharging />, title: "Dock", description: "Charging and remote updates." },
    ],
  },
  {
    label: "Solutions",
    cards: [
      { icon: <Warehouse />, title: "Warehouses", description: "Night rounds and pallet moves between docks." },
      { icon: <Hospital />, title: "Hospitals", description: "Meds and linen delivered ward to ward." },
      { icon: <School />, title: "Campuses", description: "Patrols across buildings and car parks." },
      { icon: <Factory />, title: "Factories", description: "Gauge reading on the production floor." },
    ],
  },
  {
    label: "Resources",
    cards: [
      { icon: <BookOpen />, title: "Guides", description: "Set up a site from first map to first route." },
      { icon: <Code />, title: "API reference", description: "Every endpoint, with request and response." },
      { icon: <Video />, title: "Webinars", description: "Recorded walkthroughs with our engineers." },
      { icon: <History />, title: "Changelog", description: "What changed in each fleet release." },
    ],
  },
  {
    label: "Company",
    cards: [
      { icon: <Building2 />, title: "About", description: "Who we are and why we build robots." },
      { icon: <Briefcase />, title: "Careers", description: "Open roles in Taipei and remote." },
      { icon: <Newspaper />, title: "Press", description: "News, logos and media contacts." },
      { icon: <Mail />, title: "Contact", description: "Talk to sales or support." },
    ],
  },
];

function CardNav() {
  const [current, setCurrent] = React.useState("Courier");
  const go = (page: string) => (event: React.MouseEvent) => {
    event.preventDefault();
    setCurrent(page);
  };

  return (
    <NavigationMenu>
      <NavigationMenuList className="flex-wrap gap-y-2">
        {CARD_MENUS.map((menu) => (
          <NavigationMenuItem key={menu.label}>
            <NavigationMenuTrigger active={menu.cards.some((card) => card.title === current)}>
              {menu.label}
            </NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className="grid w-[min(520px,80vw)] gap-0.5 sm:grid-cols-2">
                {menu.cards.map((card) => (
                  <li key={card.title}>
                    <NavigationMenuCard href="#" active={card.title === current} onClick={go(card.title)} {...card} />
                  </li>
                ))}
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
        ))}
        <NavigationMenuItem>
          <NavigationMenuLink href="#" active={current === "Docs"} onClick={go("Docs")}>
            Docs
          </NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}

/* 面板往下展開，示範要靠上放、留出面板的高度。 */
const panelClass = "min-h-[360px] items-start";

export default function NavigationMenuPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">
            Navigation Menu
          </h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Navigation Menu 是網站最上方的導覽，一排連結裡有些會展開成一整片面板，放產品卡片或分類清單，只給對外的網站用，應用程式裡的分區放在
            Sidebar，動作放在 Dropdown。
          </p>
        </header>
      </Reveal>

      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Mega menu"
            code={`<NavigationMenu>
  <NavigationMenuList>
    <NavigationMenuItem>
      <NavigationMenuTrigger active>Robots</NavigationMenuTrigger>
      <NavigationMenuContent>
        <div className="flex gap-2">
          <div className="flex w-40 flex-col">
            <p className={menuLabelClass}>SECURITY</p>
            <ul className="flex flex-col gap-0.5">
              <li><NavigationMenuLink href="/robots/patrol-dog">Patrol dog</NavigationMenuLink></li>
              <li><NavigationMenuLink href="/robots/inspector">Inspector</NavigationMenuLink></li>
              …
            </ul>
          </div>
          <div className="flex w-40 flex-col">
            <p className={menuLabelClass}>LOGISTICS</p>
            <ul className="flex flex-col gap-0.5">
              <li><NavigationMenuLink href="/robots/courier" active>Courier</NavigationMenuLink></li>
              …
            </ul>
          </div>
          …
        </div>
      </NavigationMenuContent>
    </NavigationMenuItem>
    …
    <NavigationMenuItem>
      <NavigationMenuLink href="/docs">Docs</NavigationMenuLink>
    </NavigationMenuItem>
  </NavigationMenuList>
</NavigationMenu>`}
            codeFooter="每欄一個小標題，用 Menu 的 menuLabelClass。點一下打開面板，再點一次或點外面就關上；面板共用一個框，固定從最左邊掛下來，寬度至少跟整排導覽一樣，欄數多時再往右長。點面板裡的連結就換成那一頁，連結和它所屬的主選單都加 active，所以面板關著也看得出人在哪一區。"
          >
            <PreviewPanel className={panelClass}>
              <SiteNav />
            </PreviewPanel>
            <PreviewPanel dark className={panelClass}>
              <SiteNav />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Dropdown"
            code={`<NavigationMenu viewport={false}>
  …
</NavigationMenu>`}
            codeFooter="viewport 設成 false 時，每個面板各自掛在自己的觸發鈕底下，打開 Company 就能看出它跟第一個示範的位置不同。"
          >
            <PreviewPanel className={panelClass}>
              <SiteNav viewport={false} menus={SIMPLE_MENUS} />
            </PreviewPanel>
            <PreviewPanel dark className={panelClass}>
              <SiteNav viewport={false} menus={SIMPLE_MENUS} />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="03. Cards"
            code={`<NavigationMenuContent>
  <ul className="grid w-[520px] grid-cols-2 gap-0.5">
    <li>
      <NavigationMenuCard
        href="/robots/patrol-dog"
        icon={<Dog />}
        title="Patrol dog"
        description="Four-legged security patrol, day and night."
      />
    </li>
    …
  </ul>
</NavigationMenuContent>`}
            codeFooter="去處不多、但每一個都要先介紹時改放 NavigationMenuCard，像產品線或主要功能，圖示放進 sm 的 muted Icon Tile，標題底下一行說明，一個面板放四到六張最剛好，再多就改用 Mega menu 的分欄清單。"
          >
            <PreviewPanel className={panelClass}>
              <CardNav />
            </PreviewPanel>
            <PreviewPanel dark className={panelClass}>
              <CardNav />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>

      <Reveal>
        <PropsTable of={["NavigationMenu", "NavigationMenuCard"]} />
      </Reveal>
    </div>
  );
}
