import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/registry/syncai/ui/accordion";
import { BrandScope } from "@/components/components/brand-tabs";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* --------------------------------- Shared demo copy ---------------------------------
 * Verbatim from Figma "Collapse / Accordion" (website 308:4992, library 211:1506).
 * Both sections draw the same four rows — two Standard, one Prismatic, one
 * disabled Legacy — and differ only in which of them are open and which glyph
 * the trigger carries. */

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

const rows: { value: string; label: string; disabled?: boolean }[] = [
  { value: "standard-1", label: "Standard Configuration" },
  { value: "standard-2", label: "Standard Configuration" },
  { value: "prismatic", label: "Prismatic Expansion" },
  { value: "legacy", label: "Legacy Protocol", disabled: true },
];

function Panels({
  icon,
  iconSide,
  // The file sets the locked row apart from the three above it — 448 → 472 on
  // 308:5086, so 24 against the 8 between the others. That is this mock's
  // grouping rather than a rule about disabled panels, so it is applied here and
  // not baked into the component — and it is dropped under `divided`, where the
  // panels are meant to meet on their rules and a gap would break the column.
  groupLocked = true,
}: {
  icon: "plus" | "chevron";
  iconSide?: "start" | "end";
  groupLocked?: boolean;
}) {
  return (
    <>
      {rows.map(({ value, label, disabled }) => (
        <AccordionItem key={value} value={value} disabled={disabled} className={disabled && groupLocked ? "mt-4" : undefined}>
          <AccordionTrigger icon={icon} iconSide={iconSide} disabled={disabled}>
            {label}
          </AccordionTrigger>
          {disabled ? null : <AccordionContent>{panelBody}</AccordionContent>}
        </AccordionItem>
      ))}
    </>
  );
}

/* ---------------------------------- The four blocks ----------------------------------
 * Each section is two preview blocks, not one — 308:5078 stacks Container
 * 308:5083 over Container 308:5151, each its own light/dark pair, 24px apart.
 * They differ only in the glyph and in what starts open.
 *
 * Everything starts collapsed. The file draws the upper Collapse block with
 * Standard and Prismatic open at once — which is how it makes the point that
 * type="multiple" panels are independent, and why that container is 700px tall
 * against the lower one's 511 — but a reader arriving at the page opens them
 * themselves, and the two sections still differ in what happens when they do:
 * multiple leaves the others alone, single closes them. */

function CollapseBlock({ icon }: { icon: "plus" | "chevron" }) {
  return (
    <Accordion type="multiple">
      <Panels icon={icon} />
    </Accordion>
  );
}

function AccordionBlock({ icon }: { icon: "plus" | "chevron" }) {
  return (
    <Accordion type="single" collapsible>
      <Panels icon={icon} />
    </Accordion>
  );
}

/* The glyph in front of the label rather than after it. Nothing else moves —
 * same states, same timings — so the two blocks below are the same four rows
 * read from the other edge. */
function LeadingIconBlock({ icon }: { icon: "plus" | "chevron" }) {
  return (
    <Accordion type="multiple">
      <Panels icon={icon} iconSide="start" />
    </Accordion>
  );
}

/* No shells: one hairline between panels and nothing under the last. The rules
 * run the full width of the block, which is why the labels sit flush rather
 * than on the boxed style's 24px inset. */
function DividedBlock({ icon, iconSide }: { icon: "plus" | "chevron"; iconSide?: "start" | "end" }) {
  return (
    <Accordion type="single" collapsible variant="divided">
      <Panels icon={icon} iconSide={iconSide} groupLocked={false} />
    </Accordion>
  );
}

/* --------------------------------------- Page ---------------------------------------- */

export default function AccordionPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">
            Collapse / Accordion
          </h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Collapse與 Accordion皆用於在有限空間內收納大塊資訊以降低使用者的認知負載，兩者的核心差異在於：Collapse
            的各面板相互獨立，允許使用者同時展開多個區塊；而 Accordion
            的面板則具備互斥性，在同一群組內開啟新面板時，原先展開的區塊會自動收合，確保畫面上永遠只維持一個面板處於展開狀態。
          </p>
        </header>
      </Reveal>

      {/* Brand switcher + the previews it re-themes */}
      <BrandScope>
        <div className="flex flex-col gap-32">
          <Reveal>
            <ShowcaseSection
              title="01. Collapse"
              // 308:5083/308:5151 sit 24px apart inside the section; the two
              // previews of a block sit 32px apart. The grid's own gap-8 is
              // the column figure, so only the row gap needs saying.
              previewClassName="gap-y-6"
              pairColumns={2}
              code={`<Accordion type="multiple">\n  <AccordionItem value="standard-1">\n    <AccordionTrigger>Standard Configuration</AccordionTrigger>\n    <AccordionContent>...</AccordionContent>\n  </AccordionItem>\n  <AccordionItem value="prismatic">\n    <AccordionTrigger>Prismatic Expansion</AccordionTrigger>\n    <AccordionContent>...</AccordionContent>\n  </AccordionItem>\n  <AccordionItem value="legacy" disabled>\n    <AccordionTrigger disabled>Legacy Protocol</AccordionTrigger>\n  </AccordionItem>\n</Accordion>`}
            >
              <PreviewPanel className="flex-col items-stretch">
                <CollapseBlock icon="plus" />
              </PreviewPanel>
              <PreviewPanel dark className="flex-col items-stretch">
                <CollapseBlock icon="plus" />
              </PreviewPanel>
              <PreviewPanel className="flex-col items-stretch">
                <CollapseBlock icon="chevron" />
              </PreviewPanel>
              <PreviewPanel dark className="flex-col items-stretch">
                <CollapseBlock icon="chevron" />
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>

          <Reveal>
            <ShowcaseSection
              title="02. Accordion"
              previewClassName="gap-y-6"
              pairColumns={2}
              code={`{/* icon="chevron" swaps the plus/minus pair for a chevron that turns over */}\n<Accordion type="single" collapsible>\n  <AccordionItem value="standard-1">\n    <AccordionTrigger icon="chevron">Standard Configuration</AccordionTrigger>\n    <AccordionContent>...</AccordionContent>\n  </AccordionItem>\n  <AccordionItem value="prismatic">\n    <AccordionTrigger icon="chevron">Prismatic Expansion</AccordionTrigger>\n    <AccordionContent>...</AccordionContent>\n  </AccordionItem>\n  <AccordionItem value="legacy" disabled>\n    <AccordionTrigger icon="chevron" disabled>Legacy Protocol</AccordionTrigger>\n  </AccordionItem>\n</Accordion>`}
            >
              <PreviewPanel className="flex-col items-stretch">
                <AccordionBlock icon="plus" />
              </PreviewPanel>
              <PreviewPanel dark className="flex-col items-stretch">
                <AccordionBlock icon="plus" />
              </PreviewPanel>
              <PreviewPanel className="flex-col items-stretch">
                <AccordionBlock icon="chevron" />
              </PreviewPanel>
              <PreviewPanel dark className="flex-col items-stretch">
                <AccordionBlock icon="chevron" />
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>

          <Reveal>
            <ShowcaseSection
              title="03. Leading Icon"
              previewClassName="gap-y-6"
              pairColumns={2}
              code={`{/* iconSide="start" puts the glyph in front of the label */}\n<Accordion type="multiple">\n  <AccordionItem value="standard-1">\n    <AccordionTrigger iconSide="start">Standard Configuration</AccordionTrigger>\n    <AccordionContent>...</AccordionContent>\n  </AccordionItem>\n</Accordion>`}
            >
              <PreviewPanel className="flex-col items-stretch">
                <LeadingIconBlock icon="plus" />
              </PreviewPanel>
              <PreviewPanel dark className="flex-col items-stretch">
                <LeadingIconBlock icon="plus" />
              </PreviewPanel>
              <PreviewPanel className="flex-col items-stretch">
                <LeadingIconBlock icon="chevron" />
              </PreviewPanel>
              <PreviewPanel dark className="flex-col items-stretch">
                <LeadingIconBlock icon="chevron" />
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>

          <Reveal>
            <ShowcaseSection
              title="04. Divided"
              previewClassName="gap-y-6"
              pairColumns={2}
              code={`{/* variant="divided" trades the shells for one hairline between panels */}\n<Accordion type="single" collapsible variant="divided">\n  <AccordionItem value="standard-1">\n    <AccordionTrigger>Standard Configuration</AccordionTrigger>\n    <AccordionContent>...</AccordionContent>\n  </AccordionItem>\n</Accordion>\n\n{/* the two axes compose */}\n<Accordion type="single" collapsible variant="divided">\n  <AccordionItem value="standard-1">\n    <AccordionTrigger icon="chevron" iconSide="start">Standard Configuration</AccordionTrigger>\n    <AccordionContent>...</AccordionContent>\n  </AccordionItem>\n</Accordion>`}
            >
              <PreviewPanel className="flex-col items-stretch">
                <DividedBlock icon="plus" />
              </PreviewPanel>
              <PreviewPanel dark className="flex-col items-stretch">
                <DividedBlock icon="plus" />
              </PreviewPanel>
              {/* The lower pair is both axes at once — the glyphs line up in a
                  column down the left edge and the rules close the rows off. */}
              <PreviewPanel className="flex-col items-stretch">
                <DividedBlock icon="chevron" iconSide="start" />
              </PreviewPanel>
              <PreviewPanel dark className="flex-col items-stretch">
                <DividedBlock icon="chevron" iconSide="start" />
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>
        </div>
      </BrandScope>

      <Reveal>
        <PropsTable of={["Accordion", "AccordionTrigger"]} />
      </Reveal>
    </div>
  );
}
