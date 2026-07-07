import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/registry/syncai/ui/breadcrumb";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { Reveal } from "@/components/motion/reveal";

const brandTabs = [
  { label: "SYNCROBOTIC", active: true },
  { label: "ORBIE", active: false },
  { label: "LOCALMIND", active: false },
];

/* --------------------------------- Shared demo copy --------------------------------- */
/* Verbatim from Figma "Breadcrumbs" (node 321:3705): both separator sections show
   the same two-row pairing — a plain "Home / Foundations / Breadcrumbs" trail, and
   the same trail with an intermediate ancestor collapsed behind an ellipsis. */

function CrumbRow({ separator, collapsed }: { separator?: React.ReactNode; collapsed?: boolean }) {
  const sep = <BreadcrumbSeparator>{separator}</BreadcrumbSeparator>;
  return (
    <Breadcrumb>
      <BreadcrumbList className="flex-nowrap">
        <BreadcrumbItem>
          <BreadcrumbLink href="#">Home</BreadcrumbLink>
        </BreadcrumbItem>
        {sep}
        {collapsed ? (
          <>
            <BreadcrumbItem>
              <BreadcrumbEllipsis />
            </BreadcrumbItem>
            {sep}
          </>
        ) : null}
        <BreadcrumbItem>
          <BreadcrumbLink href="#">Foundations</BreadcrumbLink>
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

function SlashDemo() {
  return (
    <div className="flex w-full flex-col items-start gap-4">
      <CrumbRow separator="/" />
      <CrumbRow separator="/" collapsed />
    </div>
  );
}

/* -------------------------------------- 02. Chevron -------------------------------------- */

function ChevronDemo() {
  return (
    <div className="flex w-full flex-col items-start gap-8">
      <CrumbRow />
      <CrumbRow collapsed />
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
          <p className="font-ui text-xs font-bold uppercase tracking-[2.4px] text-(--fc-eyebrow)">
            Components &gt; <span>Breadcrumbs</span>
          </p>
          <h1 className="font-brand text-6xl font-black tracking-[2px] text-(--fc-anchor-grey)">Breadcrumbs</h1>
          <p className="max-w-prose text-lg leading-[1.6] text-(--fc-body)">
            Breadcrumbs主要用於呈現當前頁面在網站整體階層中的位置，以線性、水平排列的方式展示從首頁到當前頁面的完整路徑，幫助使用者建立空間感知，並能一鍵點擊返回任何上層父網頁。
          </p>
        </header>
      </Reveal>

      {/* Brand switcher */}
      <div className="inline-flex w-fit items-start rounded-[8px] border border-(--neutral-200) bg-(--neutral-100) p-[5px]">
        {brandTabs.map((tab) => (
          <span
            key={tab.label}
            className={`rounded-[4px] px-6 py-2 font-ui text-xs font-bold tracking-[1.2px] uppercase ${
              tab.active
                ? "border-b-2 border-(--fc-eyebrow) bg-primary/10 text-(--fc-eyebrow)"
                : "text-(--neutral-400)"
            }`}
          >
            {tab.label}
          </span>
        ))}
      </div>

      {/* Showcase sections */}
      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Slash"
            code={`<Breadcrumb>\n  <BreadcrumbList>\n    <BreadcrumbItem><BreadcrumbLink href="/">Home</BreadcrumbLink></BreadcrumbItem>\n    <BreadcrumbSeparator>/</BreadcrumbSeparator>\n    <BreadcrumbItem><BreadcrumbLink href="/foundations">Foundations</BreadcrumbLink></BreadcrumbItem>\n    <BreadcrumbSeparator>/</BreadcrumbSeparator>\n    <BreadcrumbItem><BreadcrumbPage>Breadcrumbs</BreadcrumbPage></BreadcrumbItem>\n  </BreadcrumbList>\n</Breadcrumb>\n\n{/* Collapsed ancestor */}\n<BreadcrumbItem><BreadcrumbEllipsis /></BreadcrumbItem>`}
          >
            <PreviewPanel className="flex-col items-stretch gap-8">
              <SlashDemo />
            </PreviewPanel>
            <PreviewPanel dark className="flex-col items-stretch gap-8">
              <SlashDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Chevron"
            code={`<Breadcrumb>\n  <BreadcrumbList>\n    <BreadcrumbItem><BreadcrumbLink href="/">Home</BreadcrumbLink></BreadcrumbItem>\n    <BreadcrumbSeparator />\n    <BreadcrumbItem><BreadcrumbLink href="/foundations">Foundations</BreadcrumbLink></BreadcrumbItem>\n    <BreadcrumbSeparator />\n    <BreadcrumbItem><BreadcrumbPage>Breadcrumbs</BreadcrumbPage></BreadcrumbItem>\n  </BreadcrumbList>\n</Breadcrumb>`}
          >
            <PreviewPanel className="flex-col items-stretch gap-8">
              <ChevronDemo />
            </PreviewPanel>
            <PreviewPanel dark className="flex-col items-stretch gap-8">
              <ChevronDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>
    </div>
  );
}
