import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/registry/syncai/ui/accordion";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { Reveal } from "@/components/motion/reveal";

const brandTabs = [
  { label: "SYNCROBOTIC", active: true },
  { label: "ORBIE", active: false },
  { label: "LOCALMIND", active: false },
];

/* --------------------------------- Shared demo copy --------------------------------- */
/* Verbatim from Figma "Collapse / Accordion" (node 308:4992). */

const panelBody = (
  <>
    <p>
      Our flagship product combines cutting-edge technology with sleek design. Built with premium materials, it
      offers unparalleled performance and reliability.
    </p>
    <p>
      Key features include advanced processing capabilities, and an intuitive user interface designed for both
      beginners and experts.
    </p>
  </>
);

/* ------------------------------------- 01. Collapse ------------------------------------- */
/* type="multiple" — panels are independent; row 1 shows two panels open at
   once (Standard + Prismatic), proving they don't affect each other. */

function CollapseDemo() {
  return (
    <div className="flex w-full flex-col gap-8">
      <Accordion type="multiple" defaultValue={["standard-1", "prismatic"]}>
        <AccordionItem value="standard-1">
          <AccordionTrigger>Standard Configuration</AccordionTrigger>
          <AccordionContent>{panelBody}</AccordionContent>
        </AccordionItem>
        <AccordionItem value="standard-2">
          <AccordionTrigger>Standard Configuration</AccordionTrigger>
          <AccordionContent>{panelBody}</AccordionContent>
        </AccordionItem>
        <AccordionItem value="prismatic">
          <AccordionTrigger>Prismatic Expansion</AccordionTrigger>
          <AccordionContent>{panelBody}</AccordionContent>
        </AccordionItem>
        <AccordionItem value="legacy" disabled>
          <AccordionTrigger disabled>Legacy Protocol</AccordionTrigger>
        </AccordionItem>
      </Accordion>

      <Accordion type="multiple" defaultValue={["prismatic-2"]}>
        <AccordionItem value="standard-3">
          <AccordionTrigger>Standard Configuration</AccordionTrigger>
          <AccordionContent>{panelBody}</AccordionContent>
        </AccordionItem>
        <AccordionItem value="standard-4">
          <AccordionTrigger>Standard Configuration</AccordionTrigger>
          <AccordionContent>{panelBody}</AccordionContent>
        </AccordionItem>
        <AccordionItem value="prismatic-2">
          <AccordionTrigger>Prismatic Expansion</AccordionTrigger>
          <AccordionContent>{panelBody}</AccordionContent>
        </AccordionItem>
        <AccordionItem value="legacy-2" disabled>
          <AccordionTrigger disabled>Legacy Protocol</AccordionTrigger>
        </AccordionItem>
      </Accordion>
    </div>
  );
}

/* ------------------------------------- 02. Accordion ------------------------------------- */
/* type="single" collapsible — panels are mutually exclusive; opening one
   closes whichever else was open. */

function AccordionDemo() {
  return (
    <div className="flex w-full flex-col gap-8">
      <Accordion type="single" collapsible defaultValue="prismatic-a">
        <AccordionItem value="standard-a1">
          <AccordionTrigger>Standard Configuration</AccordionTrigger>
          <AccordionContent>{panelBody}</AccordionContent>
        </AccordionItem>
        <AccordionItem value="standard-a2">
          <AccordionTrigger>Standard Configuration</AccordionTrigger>
          <AccordionContent>{panelBody}</AccordionContent>
        </AccordionItem>
        <AccordionItem value="prismatic-a">
          <AccordionTrigger>Prismatic Expansion</AccordionTrigger>
          <AccordionContent>{panelBody}</AccordionContent>
        </AccordionItem>
        <AccordionItem value="legacy-a" disabled>
          <AccordionTrigger disabled>Legacy Protocol</AccordionTrigger>
        </AccordionItem>
      </Accordion>

      <Accordion type="single" collapsible defaultValue="standard-b1">
        <AccordionItem value="standard-b1">
          <AccordionTrigger>Standard Configuration</AccordionTrigger>
          <AccordionContent>{panelBody}</AccordionContent>
        </AccordionItem>
        <AccordionItem value="standard-b2">
          <AccordionTrigger>Standard Configuration</AccordionTrigger>
          <AccordionContent>{panelBody}</AccordionContent>
        </AccordionItem>
        <AccordionItem value="prismatic-b">
          <AccordionTrigger>Prismatic Expansion</AccordionTrigger>
          <AccordionContent>{panelBody}</AccordionContent>
        </AccordionItem>
        <AccordionItem value="legacy-b" disabled>
          <AccordionTrigger disabled>Legacy Protocol</AccordionTrigger>
        </AccordionItem>
      </Accordion>
    </div>
  );
}

/* --------------------------------------- Page ---------------------------------------- */

export default function AccordionPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <p className="font-ui text-xs font-bold uppercase tracking-[2.4px] text-(--fc-eyebrow)">
            Components &gt; <span>Collapse / Accordion</span>
          </p>
          <h1 className="font-brand text-6xl font-black tracking-[2px] text-(--fc-anchor-grey)">
            Collapse / Accordion
          </h1>
          <p className="max-w-prose text-lg leading-[1.6] text-(--fc-body)">
            Collapse與 Accordion皆用於在有限空間內收納大塊資訊以降低使用者的認知負載，兩者的核心差異在於：Collapse
            的各面板相互獨立，允許使用者同時展開多個區塊；而 Accordion
            的面板則具備互斥性，在同一群組內開啟新面板時，原先展開的區塊會自動收合，確保畫面上永遠只維持一個面板處於展開狀態。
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
            title="01. Collapse"
            code={`<Accordion type="multiple" defaultValue={["standard-1", "prismatic"]}>\n  <AccordionItem value="standard-1">\n    <AccordionTrigger>Standard Configuration</AccordionTrigger>\n    <AccordionContent>...</AccordionContent>\n  </AccordionItem>\n  <AccordionItem value="prismatic">\n    <AccordionTrigger>Prismatic Expansion</AccordionTrigger>\n    <AccordionContent>...</AccordionContent>\n  </AccordionItem>\n  <AccordionItem value="legacy" disabled>\n    <AccordionTrigger disabled>Legacy Protocol</AccordionTrigger>\n  </AccordionItem>\n</Accordion>`}
          >
            <PreviewPanel className="flex-col items-stretch">
              <CollapseDemo />
            </PreviewPanel>
            <PreviewPanel dark className="flex-col items-stretch">
              <CollapseDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Accordion"
            code={`<Accordion type="single" collapsible defaultValue="prismatic">\n  <AccordionItem value="standard-1">\n    <AccordionTrigger>Standard Configuration</AccordionTrigger>\n    <AccordionContent>...</AccordionContent>\n  </AccordionItem>\n  <AccordionItem value="prismatic">\n    <AccordionTrigger>Prismatic Expansion</AccordionTrigger>\n    <AccordionContent>...</AccordionContent>\n  </AccordionItem>\n  <AccordionItem value="legacy" disabled>\n    <AccordionTrigger disabled>Legacy Protocol</AccordionTrigger>\n  </AccordionItem>\n</Accordion>`}
          >
            <PreviewPanel className="flex-col items-stretch">
              <AccordionDemo />
            </PreviewPanel>
            <PreviewPanel dark className="flex-col items-stretch">
              <AccordionDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>
    </div>
  );
}
