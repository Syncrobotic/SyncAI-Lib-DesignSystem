import {
  DescriptionList,
  DescriptionItem,
  DescriptionTerm,
  DescriptionDetails,
} from "@/registry/syncai/ui/description-list";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { Reveal } from "@/components/motion/reveal";

/* ------------------------------------------- 01. Horizontal ------------------------------------------- */

const systemFacts = [
  { term: "SYSTEM ID", detail: "SYNC-90210-BLU" },
  { term: "UPTIME", detail: "99.98%" },
  { term: "LATENCY", detail: "12ms" },
];

const kernelFacts = [
  { term: "KERNEL VERSION", detail: "v1.2.4-stable" },
  { term: "STATUS", detail: "Operational" },
  { term: "REGION", detail: "us-east-1" },
];

function SpreadDemo({ label, facts }: { label: string; facts: { term: string; detail: string }[] }) {
  return (
    <div className="flex w-full flex-col gap-8">
      <p className="text-[9.6px] tracking-[0.96px] text-(--fc-nav-muted) uppercase">{label}</p>
      <DescriptionList variant="horizontal">
        {facts.map((fact) => (
          <DescriptionItem key={fact.term} variant="horizontal">
            <DescriptionTerm>{fact.term}</DescriptionTerm>
            <DescriptionDetails>{fact.detail}</DescriptionDetails>
          </DescriptionItem>
        ))}
      </DescriptionList>
    </div>
  );
}

function ColumnDemo({ label, facts }: { label: string; facts: { term: string; detail: string }[] }) {
  return (
    <div className="flex w-full flex-col gap-8">
      <p className="text-[9.6px] tracking-[0.96px] text-(--fc-nav-muted) uppercase">{label}</p>
      <DescriptionList variant="horizontal">
        {facts.map((fact) => (
          <DescriptionItem key={fact.term} variant="horizontal" className="justify-start gap-4">
            <DescriptionTerm className="w-40 shrink-0">{fact.term}</DescriptionTerm>
            <DescriptionDetails>{fact.detail}</DescriptionDetails>
          </DescriptionItem>
        ))}
      </DescriptionList>
    </div>
  );
}

/* -------------------------------------------- 02. Vertical -------------------------------------------- */

const securityFacts = [
  { term: "ACCESS CONTROL POLICY", detail: "Multi-factor authentication required for all elevated" },
  { term: "ENCRYPTION STANDARD", detail: "AES-256-GCM (Hardware Accelerated)" },
  { term: "DEPLOYMENT DATE", detail: "October 24, 2024 • 14:22 UTC" },
];

function VerticalDemo() {
  return (
    <DescriptionList variant="vertical">
      {securityFacts.map((fact) => (
        <DescriptionItem key={fact.term} variant="vertical">
          <DescriptionTerm>{fact.term}</DescriptionTerm>
          <DescriptionDetails>{fact.detail}</DescriptionDetails>
        </DescriptionItem>
      ))}
    </DescriptionList>
  );
}

/* ---------------------------------------------- 03. Grid ----------------------------------------------- */

const modelFacts = [
  { term: "MODEL TYPE", detail: "Neural-Sync-V4" },
  { term: "PARAMETERS", detail: "175B (Optimized)" },
  { term: "CONTEXT WINDOW", detail: "128k Tokens" },
  { term: "THROUGHPUT", detail: "840 Tokens/sec" },
  { term: "ARCHITECTURE", detail: "Sparse MoE" },
  { term: "QUANTIZATION", detail: "FP8 Linear" },
];

function GridDemo() {
  return (
    <DescriptionList variant="grid">
      {modelFacts.map((fact) => (
        <DescriptionItem key={fact.term} variant="grid">
          <DescriptionTerm>{fact.term}</DescriptionTerm>
          <DescriptionDetails>{fact.detail}</DescriptionDetails>
        </DescriptionItem>
      ))}
    </DescriptionList>
  );
}

/* --------------------------------------------------- Page --------------------------------------------------- */

export default function DescriptionListPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <p className="font-ui text-xs font-bold uppercase tracking-[2.4px] text-(--fc-eyebrow)">
            Components &gt; <span>Description List</span>
          </p>
          <h1 className="font-brand text-6xl font-black tracking-[2px] text-(--fc-anchor-grey)">Description List</h1>
          <p className="max-w-prose text-lg leading-[1.6] text-(--fc-body)">
            Description List 是一種結構化的資訊展示元件，用於呈現一組或多組標題與內容對應的唯讀數據，通常成組出現，擁有嚴格的對齊線與視覺階層，專注於在緊湊的版面中，提供高可讀性、高掃視性的資料檢視體驗。
          </p>
        </header>
      </Reveal>

      {/* Showcase sections */}
      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Horizontal"
            code={`<DescriptionList variant="horizontal">\n  <DescriptionItem variant="horizontal">\n    <DescriptionTerm>SYSTEM ID</DescriptionTerm>\n    <DescriptionDetails>SYNC-90210-BLU</DescriptionDetails>\n  </DescriptionItem>\n  <DescriptionItem variant="horizontal">\n    <DescriptionTerm>UPTIME</DescriptionTerm>\n    <DescriptionDetails>99.98%</DescriptionDetails>\n  </DescriptionItem>\n  <DescriptionItem variant="horizontal">\n    <DescriptionTerm>LATENCY</DescriptionTerm>\n    <DescriptionDetails>12ms</DescriptionDetails>\n  </DescriptionItem>\n</DescriptionList>\n\n{/* Fixed-width label column: override the row's justify-between and size the term */}\n<DescriptionItem variant="horizontal" className="justify-start gap-4">\n  <DescriptionTerm className="w-40 shrink-0">SYSTEM ID</DescriptionTerm>\n  <DescriptionDetails>SYNC-90210-BLU</DescriptionDetails>\n</DescriptionItem>`}
          >
            <PreviewPanel className="flex-col items-stretch">
              <SpreadDemo label="Right-aligned" facts={systemFacts} />
            </PreviewPanel>
            <PreviewPanel dark className="flex-col items-stretch">
              <SpreadDemo label="Right-aligned" facts={kernelFacts} />
            </PreviewPanel>
            <PreviewPanel className="flex-col items-stretch">
              <ColumnDemo label="Atmospheric Light" facts={systemFacts} />
            </PreviewPanel>
            <PreviewPanel dark className="flex-col items-stretch">
              <ColumnDemo label="Bioluminescent Deep" facts={kernelFacts} />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Vertical"
            code={`<DescriptionList variant="vertical">\n  <DescriptionItem variant="vertical">\n    <DescriptionTerm>ACCESS CONTROL POLICY</DescriptionTerm>\n    <DescriptionDetails>Multi-factor authentication required for all elevated</DescriptionDetails>\n  </DescriptionItem>\n  <DescriptionItem variant="vertical">\n    <DescriptionTerm>ENCRYPTION STANDARD</DescriptionTerm>\n    <DescriptionDetails>AES-256-GCM (Hardware Accelerated)</DescriptionDetails>\n  </DescriptionItem>\n  <DescriptionItem variant="vertical">\n    <DescriptionTerm>DEPLOYMENT DATE</DescriptionTerm>\n    <DescriptionDetails>October 24, 2024 • 14:22 UTC</DescriptionDetails>\n  </DescriptionItem>\n</DescriptionList>`}
          >
            <PreviewPanel className="flex-col items-stretch">
              <VerticalDemo />
            </PreviewPanel>
            <PreviewPanel dark className="flex-col items-stretch">
              <VerticalDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="03. Grid"
            code={`<DescriptionList variant="grid">\n  <DescriptionItem variant="grid">\n    <DescriptionTerm>MODEL TYPE</DescriptionTerm>\n    <DescriptionDetails>Neural-Sync-V4</DescriptionDetails>\n  </DescriptionItem>\n  <DescriptionItem variant="grid">\n    <DescriptionTerm>PARAMETERS</DescriptionTerm>\n    <DescriptionDetails>175B (Optimized)</DescriptionDetails>\n  </DescriptionItem>\n  {/* ...CONTEXT WINDOW, THROUGHPUT, ARCHITECTURE, QUANTIZATION */}\n</DescriptionList>`}
          >
            <div className="sm:col-span-2 flex w-full flex-col gap-8">
              <PreviewPanel className="w-full items-stretch">
                <GridDemo />
              </PreviewPanel>
              <PreviewPanel dark className="w-full items-stretch">
                <GridDemo />
              </PreviewPanel>
            </div>
          </ShowcaseSection>
        </Reveal>
      </div>
    </div>
  );
}
