"use client";

import * as React from "react";

import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/registry/syncai/ui/breadcrumb";
import { BrandScope } from "@/components/components/brand-tabs";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* --------------------------------- Shared demo copy --------------------------------- */
/* Verbatim from Figma "Breadcrumbs" (node 321:3705): both separator sections show
   the same two-row pairing — a plain "Home / Foundations / Breadcrumbs" trail, and
   the same trail with an intermediate ancestor collapsed behind an ellipsis.

   The trail is illustrative — this page is not actually under /foundations — so
   the crumbs do not navigate; without the preventDefault an href="#" would jerk
   the docs page to the top on every click. The ellipsis, though, is the one part
   of a breadcrumb that does something in place, so it is given its hidden
   ancestors and opens them. */

const hiddenAncestors = [{ label: "Design System" }, { label: "Guidelines" }];

/**
 * Radix portals menu content to document.body, which escapes the `.light`/
 * `.dark` class the PreviewPanel scopes its palette with — the ellipsis menu
 * opened from the dark panel came out white. Mounting an empty anchor inside
 * the panel and portaling into that keeps it in the right scope. Same pattern
 * as the Dropdown and Datepicker pages.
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

function CrumbRow({
  separator,
  collapsed,
  container,
}: {
  separator?: React.ReactNode;
  collapsed?: boolean;
  container?: HTMLDivElement | null;
}) {
  const sep = <BreadcrumbSeparator>{separator}</BreadcrumbSeparator>;
  const hold = (event: React.MouseEvent) => event.preventDefault();
  return (
    <Breadcrumb>
      {/* 桌機維持一行（這一段要看的是省略號怎麼收攏祖先），窄螢幕讓它換行，
          不然三層麵包屑會把整頁推寬。 */}
      <BreadcrumbList className="flex-wrap sm:flex-nowrap">
        <BreadcrumbItem>
          <BreadcrumbLink href="#" onClick={hold}>
            Home
          </BreadcrumbLink>
        </BreadcrumbItem>
        {sep}
        {collapsed ? (
          <>
            <BreadcrumbItem>
              <BreadcrumbEllipsis items={hiddenAncestors} container={container} />
            </BreadcrumbItem>
            {sep}
          </>
        ) : null}
        <BreadcrumbItem>
          <BreadcrumbLink href="#" onClick={hold}>
            Foundations
          </BreadcrumbLink>
        </BreadcrumbItem>
        {sep}
        <BreadcrumbItem>
          <BreadcrumbPage>Breadcrumbs</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}

/* --------------------------------------- 01. Slash --------------------------------------- */

function SlashDemo({ container }: { container?: HTMLDivElement | null }) {
  return (
    <div className="flex w-full flex-col items-start gap-4">
      <CrumbRow separator="/" />
      <CrumbRow separator="/" collapsed container={container} />
    </div>
  );
}

/* -------------------------------------- 02. Chevron -------------------------------------- */

function ChevronDemo({ container }: { container?: HTMLDivElement | null }) {
  return (
    // gap-4 like the slash demo: the file sets the two rows 16 apart in one
    // section and 32 in the other, which is drift rather than a distinction.
    <div className="flex w-full flex-col items-start gap-4">
      <CrumbRow />
      <CrumbRow collapsed container={container} />
    </div>
  );
}

/* --------------------------------------------- Page --------------------------------------------- */

export default function BreadcrumbsPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Breadcrumbs</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Breadcrumbs主要用於呈現當前頁面在網站整體階層中的位置，以線性、水平排列的方式展示從首頁到當前頁面的完整路徑，幫助使用者建立空間感知，並能一鍵點擊返回任何上層父網頁。
          </p>
        </header>
      </Reveal>

      {/* Brand switcher + the previews it re-themes */}
      <BrandScope>
        <div className="flex flex-col gap-32">
          <Reveal>
            <ShowcaseSection
              title="01. Slash"
              code={`<Breadcrumb>\n  <BreadcrumbList>\n    <BreadcrumbItem><BreadcrumbLink href="/">Home</BreadcrumbLink></BreadcrumbItem>\n    <BreadcrumbSeparator>/</BreadcrumbSeparator>\n    <BreadcrumbItem><BreadcrumbLink href="/foundations">Foundations</BreadcrumbLink></BreadcrumbItem>\n    <BreadcrumbSeparator>/</BreadcrumbSeparator>\n    <BreadcrumbItem><BreadcrumbPage>Breadcrumbs</BreadcrumbPage></BreadcrumbItem>\n  </BreadcrumbList>\n</Breadcrumb>\n\n{/* Collapsed ancestors — give the ellipsis the crumbs it stands for and\n    it opens them in a menu; omit items and it is decoration. */}\n<BreadcrumbItem>\n  <BreadcrumbEllipsis items={[{ label: "Design System", href: "/" }]} />\n</BreadcrumbItem>`}
            >
              <PreviewPanel className="flex-col items-stretch gap-8">
                <PortalHost>{(container) => <SlashDemo container={container} />}</PortalHost>
              </PreviewPanel>
              <PreviewPanel dark className="flex-col items-stretch gap-8">
                <PortalHost>{(container) => <SlashDemo container={container} />}</PortalHost>
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>

          <Reveal>
            <ShowcaseSection
              title="02. Chevron"
              code={`<Breadcrumb>\n  <BreadcrumbList>\n    <BreadcrumbItem><BreadcrumbLink href="/">Home</BreadcrumbLink></BreadcrumbItem>\n    <BreadcrumbSeparator />\n    <BreadcrumbItem><BreadcrumbLink href="/foundations">Foundations</BreadcrumbLink></BreadcrumbItem>\n    <BreadcrumbSeparator />\n    <BreadcrumbItem><BreadcrumbPage>Breadcrumbs</BreadcrumbPage></BreadcrumbItem>\n  </BreadcrumbList>\n</Breadcrumb>`}
            >
              <PreviewPanel className="flex-col items-stretch gap-8">
                <PortalHost>{(container) => <ChevronDemo container={container} />}</PortalHost>
              </PreviewPanel>
              <PreviewPanel dark className="flex-col items-stretch gap-8">
                <PortalHost>{(container) => <ChevronDemo container={container} />}</PortalHost>
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>
        </div>
      </BrandScope>

      <Reveal>
        <PropsTable of={["BreadcrumbLink", "BreadcrumbEllipsis"]} />
      </Reveal>
    </div>
  );
}
