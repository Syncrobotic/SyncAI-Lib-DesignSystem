"use client";

import * as React from "react";
import { Blocks, SlidersHorizontal, Compass, Layers, MoreVertical, GitFork } from "lucide-react";
import {
  Sidebar,
  SidebarHeader,
  SidebarBrand,
  SidebarToggle,
  SidebarNav,
  SidebarSection,
  SidebarGroup,
  SidebarNestedItem,
  SidebarFooter,
  SidebarAction,
  SidebarUser,
} from "@/registry/syncai/ui/sidebar";
import { Avatar } from "@/registry/syncai/ui/avatar";
import { BrandScope } from "@/components/components/brand-tabs";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* --------------------------------- Shared footer --------------------------------- */

function DemoFooter() {
  return (
    <SidebarFooter>
      <SidebarAction href="#">
        <GitFork className="size-3.5" aria-hidden="true" />
        View Github
      </SidebarAction>
      <SidebarUser
        name="Demo User"
        role="資訊部主管"
        avatar={<Avatar size="sm" initials="DU" />}
        action={
          <button
            type="button"
            aria-label="帳號選單"
            className="flex size-6 shrink-0 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
          >
            <MoreVertical className="size-4" aria-hidden="true" />
          </button>
        }
      />
    </SidebarFooter>
  );
}

/* ------------------------------ 01. Standard Permanent ------------------------------ */

/** Flat, non-expandable groups — no chevron, one leaf tinted as the active
 *  selection. Clicking a row moves it; the header's toggle collapses the whole
 *  thing to the rail and back. */
function StandardSidebar() {
  // Collapsed is reachable from the header toggle, so the demo starts open
  // rather than shipping a second, frozen copy of the rail beside it.
  const [collapsed, setCollapsed] = React.useState(false);
  const [active, setActive] = React.useState("導航");

  const sections = [
    { label: "Foundations", items: [{ icon: Blocks, label: "基礎元素" }, { icon: SlidersHorizontal, label: "表單輸入" }] },
    { label: "Components", items: [{ icon: Compass, label: "導航" }, { icon: Layers, label: "反饋" }] },
  ];

  return (
    <Sidebar collapsed={collapsed} className="h-140.5">
      <SidebarHeader>
        <SidebarBrand title="Components" version="v1.0.4-alpha" />
        <SidebarToggle onClick={() => setCollapsed((c) => !c)} />
      </SidebarHeader>
      <SidebarNav>
        {sections.map((section) => (
          <SidebarSection key={section.label} label={section.label}>
            {section.items.map((item) => (
              <SidebarGroup
                key={item.label}
                icon={item.icon}
                label={item.label}
                active={active === item.label}
                onClick={(event) => {
                  // A childless <details> would still toggle its own open
                  // state on click; this row is a leaf, so it only selects.
                  event.preventDefault();
                  setActive(item.label);
                }}
              />
            ))}
          </SidebarSection>
        ))}
      </SidebarNav>
      <DemoFooter />
    </Sidebar>
  );
}

/* --------------------------------- 02. Nested Logic --------------------------------- */

/** Every group is expandable (chevron); the branch holding the current page is
 *  open and coloured, while the wash and the bar belong to the child you are
 *  actually on. Clicking a child moves the selection, and its parent opens. */
const NESTED_GROUPS = [
  { icon: Blocks, label: "基礎元素", items: ["Color", "Typography", "Spacing"] },
  { icon: SlidersHorizontal, label: "表單輸入", items: ["Input", "Select", "Checkbox"] },
  { icon: Compass, label: "導航", items: ["Top Bar", "Sidebar", "Breadcrumbs", "Pagination"] },
  { icon: Layers, label: "反饋", items: ["Toast", "Dialog"] },
];

function NestedSidebar() {
  const [collapsed, setCollapsed] = React.useState(false);
  const [active, setActive] = React.useState("Sidebar");
  const branch = NESTED_GROUPS.find((group) => group.items.includes(active))?.label;

  return (
    <Sidebar collapsed={collapsed} className="h-140.5">
      <SidebarHeader>
        <SidebarBrand title="Components" version="v1.0.4-alpha" />
        <SidebarToggle onClick={() => setCollapsed((c) => !c)} />
      </SidebarHeader>
      <SidebarNav>
        <SidebarSection>
          {NESTED_GROUPS.map((group) => (
            <SidebarGroup
              key={group.label}
              icon={group.icon}
              label={group.label}
              active={group.label === branch}
              // In the rail there is nothing to expand into, so an icon picks
              // the group instead — its first page, which is what the branch
              // is tracking.
              onClick={() => {
                if (collapsed) setActive(group.items[0]);
              }}
              // `open` follows the selection but stays uncontrolled after
              // that, so a group opened by hand does not snap shut again.
              defaultOpen={group.label === branch}
            >
              {group.items.map((item) => (
                <SidebarNestedItem
                  key={item}
                  href="#"
                  active={item === active}
                  onClick={(event) => {
                    event.preventDefault();
                    setActive(item);
                  }}
                >
                  {item}
                </SidebarNestedItem>
              ))}
            </SidebarGroup>
          ))}
        </SidebarSection>
      </SidebarNav>
      <DemoFooter />
    </Sidebar>
  );
}

/* --------------------------------------- Page ---------------------------------------- */

const standardCode = `<Sidebar collapsed={collapsed}>\n  <SidebarHeader>\n    <SidebarBrand title="Components" version="v1.0.4-alpha" />\n    <SidebarToggle />\n  </SidebarHeader>\n  <SidebarNav>\n    <SidebarSection label="Foundations">\n      <SidebarGroup icon={Blocks} label="基礎元素" />\n      <SidebarGroup icon={SlidersHorizontal} label="表單輸入" />\n    </SidebarSection>\n    <SidebarSection label="Components">\n      <SidebarGroup icon={Compass} label="導航" active />\n      <SidebarGroup icon={Layers} label="反饋" />\n    </SidebarSection>\n  </SidebarNav>\n  <SidebarFooter>\n    <SidebarAction href="#"><GitFork />View Github</SidebarAction>\n    <SidebarUser name="Demo User" role="資訊部主管" avatar={<Avatar />} />\n  </SidebarFooter>\n</Sidebar>`;

const nestedCode = `<Sidebar collapsed={collapsed}>\n  <SidebarHeader>\n    <SidebarBrand title="Components" version="v1.0.4-alpha" />\n    <SidebarToggle />\n  </SidebarHeader>\n  <SidebarNav>\n    <SidebarSection>\n      <SidebarGroup icon={Blocks} label="基礎元素">\n        <SidebarNestedItem>Color</SidebarNestedItem>\n        <SidebarNestedItem>Typography</SidebarNestedItem>\n      </SidebarGroup>\n      <SidebarGroup icon={Compass} label="導航" active defaultOpen>\n        <SidebarNestedItem>Top Bar</SidebarNestedItem>\n        <SidebarNestedItem active>Sidebar</SidebarNestedItem>\n        <SidebarNestedItem>Breadcrumbs</SidebarNestedItem>\n        <SidebarNestedItem>Pagination</SidebarNestedItem>\n      </SidebarGroup>\n      <SidebarGroup icon={Layers} label="反饋">\n        <SidebarNestedItem>Toast</SidebarNestedItem>\n      </SidebarGroup>\n    </SidebarSection>\n  </SidebarNav>\n  <SidebarFooter>...</SidebarFooter>\n</Sidebar>`;

export default function SidebarPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Sidebar</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Sidebar
            黏滯於螢幕左側，伴隨使用者整個操作生命週期，提供高密度的功能跳轉入口，設計核心在於視覺定錨與收折交互，必須確保在承載大量選單時，依然具備清晰的階層感。
          </p>
        </header>
      </Reveal>

      {/* Brand switcher + the previews it re-themes */}
      <BrandScope>
        <div className="flex flex-col gap-32">
          <Reveal>
            <ShowcaseSection title="01. Standard Permanent" code={standardCode}>
              <PreviewPanel className="min-h-165 items-center justify-center">
                <StandardSidebar />
              </PreviewPanel>
              <PreviewPanel dark className="min-h-165 items-center justify-center">
                <StandardSidebar />
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>

          <Reveal>
            <ShowcaseSection title="02. Nested Logic" code={nestedCode}>
              <PreviewPanel className="min-h-165 items-center justify-center">
                <NestedSidebar />
              </PreviewPanel>
              <PreviewPanel dark className="min-h-165 items-center justify-center">
                <NestedSidebar />
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>
        </div>
      </BrandScope>

      <Reveal>
        <PropsTable of={["Sidebar", "SidebarBrand", "SidebarSection", "SidebarGroup", "SidebarNestedItem", "SidebarUser"]} />
      </Reveal>
    </div>
  );
}
