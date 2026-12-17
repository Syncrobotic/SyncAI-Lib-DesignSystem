"use client";

import * as React from "react";
import { Compass, Cpu, LayoutDashboard } from "lucide-react";
import {
  ProjectSwitcher,
  type ProjectSwitcherLabels,
  type SwitcherProject,
} from "@/registry/syncai/ui/project-switcher";
import {
  Sidebar,
  SidebarGroup,
  SidebarHeader,
  SidebarNav,
  SidebarSection,
  SidebarToggle,
} from "@/registry/syncai/ui/sidebar";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* 2918:2 — Project Switcher（2918:447），從程式碼畫回 Figma；面板是 Popover，清單照 Command / Item。 */

const PROJECTS: SwitcherProject[] = [
  { id: "tpe", name: "Taipei DC", detail: "Warehouse · 42 robots" },
  { id: "khh", name: "Kaohsiung Port", detail: "Yard · 18 robots" },
  { id: "tch", name: "Taichung Plant", detail: "Assembly · 65 robots" },
  { id: "hsc", name: "Hsinchu Lab", detail: "Testing · 6 robots" },
  { id: "tny", name: "Tainan Yard", detail: "Yard · 12 robots" },
];

const PROJECTS_ZH: SwitcherProject[] = [
  { id: "tpe", name: "台北物流中心", detail: "倉儲 · 42 台" },
  { id: "khh", name: "高雄港", detail: "堆場 · 18 台" },
  { id: "tch", name: "台中廠", detail: "組裝 · 65 台" },
];
const LABELS_ZH: Partial<ProjectSwitcherLabels> = {
  trigger: "切換專案",
  search: "搜尋專案",
  recent: "最近使用",
  projects: "專案",
  empty: "沒有符合的專案",
  viewAll: "檢視全部專案",
  create: "新增專案",
  current: "目前",
  open: "開啟",
};

/* The popover portals into this, inside the preview panel, so it keeps the panel's theme. */
function PortalHost({ children }: { children: (container: HTMLDivElement | null) => React.ReactNode }) {
  const [container, setContainer] = React.useState<HTMLDivElement | null>(null);
  return (
    <>
      <div ref={setContainer} />
      {children(container)}
    </>
  );
}

function Basic({ container, zh }: { container: HTMLDivElement | null; zh?: boolean }) {
  const list = zh ? PROJECTS_ZH : PROJECTS;
  const [current, setCurrent] = React.useState(list[0]);
  return (
    <div className="w-full max-w-[256px]">
      <ProjectSwitcher
        projects={list}
        current={current}
        recent={[list[1]]}
        onSelect={setCurrent}
        onViewAll={() => {}}
        onCreate={() => {}}
        labels={zh ? LABELS_ZH : undefined}
        container={container}
      />
    </div>
  );
}

/* A server search: the matches arrive after a short wait, and the list filters nothing itself. */
function ServerSearch({ container }: { container: HTMLDivElement | null }) {
  const [current, setCurrent] = React.useState(PROJECTS[0]);
  const [search, setSearch] = React.useState("");
  const [found, setFound] = React.useState(PROJECTS);
  const [loading, setLoading] = React.useState(false);
  React.useEffect(() => {
    const timer = setTimeout(() => {
      const q = search.trim().toLowerCase();
      setFound(PROJECTS.filter((p) => p.name.toLowerCase().includes(q)));
      setLoading(false);
    }, 600);
    return () => clearTimeout(timer);
  }, [search]);
  return (
    <div className="w-full max-w-[256px]">
      <ProjectSwitcher
        projects={found}
        current={current}
        onSelect={setCurrent}
        search={search}
        onSearchChange={(next) => {
          setSearch(next);
          setLoading(true);
        }}
        loading={loading}
        container={container}
      />
    </div>
  );
}

function InSidebar({ container }: { container: HTMLDivElement | null }) {
  const [current, setCurrent] = React.useState(PROJECTS[0]);
  const [collapsed, setCollapsed] = React.useState(false);
  return (
    <Sidebar collapsed={collapsed} className="h-[360px]">
      <SidebarHeader className="items-center">
        <ProjectSwitcher
          projects={PROJECTS}
          current={current}
          recent={[PROJECTS[2]]}
          onSelect={setCurrent}
          onCreate={() => {}}
          container={container}
        />
        {collapsed ? null : <SidebarToggle onClick={() => setCollapsed(true)} />}
      </SidebarHeader>
      <SidebarNav>
        <SidebarSection>
          <SidebarGroup icon={LayoutDashboard} label="Overview" active />
          <SidebarGroup icon={Cpu} label="Robots" />
          <SidebarGroup icon={Compass} label="Missions" />
        </SidebarSection>
      </SidebarNav>
      {collapsed ? (
        <div className="mt-auto flex justify-center pb-4">
          <SidebarToggle onClick={() => setCollapsed(false)} />
        </div>
      ) : null}
    </Sidebar>
  );
}

const SECTIONS = [
  {
    title: "01. Default",
    code: `<ProjectSwitcher\n  projects={projects}\n  current={current}\n  recent={recent}\n  onSelect={(project) => router.push(\`/p/\${project.id}\`)}\n  onViewAll={() => router.push("/projects")}\n  onCreate={openNewProject}\n/>`,
    footer: "沒有打字時最近使用排在最前面；打字後在本地篩選，↑ ↓ 移動、Enter 切換、Esc 關閉並回到按鈕，640 以下改成從底部拉出。",
    demo: (container: HTMLDivElement | null) => <Basic container={container} />,
  },
  {
    title: "02. In sidebar",
    code: `<SidebarHeader>\n  <ProjectSwitcher … />\n  <SidebarToggle />\n</SidebarHeader>`,
    footer: "放在 SidebarHeader；側欄收成窄條時只留標誌，清單改從右邊打開。",
    demo: (container: HTMLDivElement | null) => <InSidebar container={container} />,
  },
  {
    title: "03. Server search",
    code: `<ProjectSwitcher projects={matches} search={search} onSearchChange={setSearch} loading={loading} … />`,
    footer: "給了 onSearchChange 就由伺服器搜尋，清單照 projects 原樣顯示不再自己篩，loading 時搜尋列右邊轉圈。",
    demo: (container: HTMLDivElement | null) => <ServerSearch container={container} />,
  },
  {
    title: "04. Zh tw",
    code: `<ProjectSwitcher labels={{ search: "搜尋專案", recent: "最近使用", … }} … />`,
    footer: "所有文字都從 labels 換掉，標誌預設取名稱的第一個字。",
    demo: (container: HTMLDivElement | null) => <Basic container={container} zh />,
  },
];

export default function ProjectSwitcherPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">
            Project Switcher
          </h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Project Switcher 顯示目前的專案，點開後可以從最近使用或搜尋結果切換到另一個專案。
          </p>
        </header>
      </Reveal>

      <div className="flex flex-col gap-32">
        {SECTIONS.map((s) => (
          <Reveal key={s.title}>
            <ShowcaseSection title={s.title} code={s.code} codeFooter={s.footer}>
              <PreviewPanel>
                <PortalHost>{(container) => s.demo(container)}</PortalHost>
              </PreviewPanel>
              <PreviewPanel dark>
                <PortalHost>{(container) => s.demo(container)}</PortalHost>
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>
        ))}
      </div>

      <Reveal>
        <PropsTable of={["ProjectSwitcher"]} />
      </Reveal>
    </div>
  );
}
