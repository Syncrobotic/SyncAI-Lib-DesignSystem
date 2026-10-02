import {
  DescriptionList,
  DescriptionItem,
  DescriptionTerm,
  DescriptionDetails,
  DescriptionDot,
} from "@/registry/syncai/ui/description-list";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* ------------------------------------------- 01. Horizontal ------------------------------------------- */

type Fact = { term: string; detail: string; dot?: boolean };

const systemFacts: Fact[] = [
  { term: "System ID", detail: "SYNC-90210-BLU" },
  { term: "Uptime", detail: "99.98%" },
  // 372:8722 puts a 6px marker before this one, and only this one.
  { term: "Latency", detail: "12ms", dot: true },
];

const kernelFacts: Fact[] = [
  { term: "Kernel Version", detail: "v1.2.4-stable" },
  { term: "Status", detail: "Operational" },
  { term: "Region", detail: "us-east-1" },
];

/** The dot belongs to the right-aligned block only, so the column one drops it. */
const systemFactsPlain: Fact[] = systemFacts.map((fact) => ({ ...fact, dot: false }));

function FactValue({ fact }: { fact: Fact }) {
  return (
    <>
      {fact.dot ? <DescriptionDot /> : null}
      {fact.detail}
    </>
  );
}

function SpreadDemo({ facts }: { facts: Fact[] }) {
  return (
    <DescriptionList variant="horizontal">
      {facts.map((fact) => (
        <DescriptionItem key={fact.term} variant="horizontal">
          <DescriptionTerm>{fact.term}</DescriptionTerm>
          <DescriptionDetails>
            <FactValue fact={fact} />
          </DescriptionDetails>
        </DescriptionItem>
      ))}
    </DescriptionList>
  );
}

function ColumnDemo({ facts }: { facts: Fact[] }) {
  return (
    <DescriptionList variant="horizontal">
      {facts.map((fact) => (
        <DescriptionItem key={fact.term} variant="horizontal" className="justify-start gap-4">
          <DescriptionTerm className="w-40 shrink-0">{fact.term}</DescriptionTerm>
          <DescriptionDetails>
            <FactValue fact={fact} />
          </DescriptionDetails>
        </DescriptionItem>
      ))}
    </DescriptionList>
  );
}

/* -------------------------------------------- 02. Vertical -------------------------------------------- */

const securityFacts = [
  { term: "Access Control Policy", detail: "Multi-factor authentication required for all elevated" },
  { term: "Encryption Standard", detail: "AES-256-GCM (Hardware Accelerated)" },
  { term: "Deployment Date", detail: "October 24, 2024 • 14:22 UTC" },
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

const modelFacts: Fact[] = [
  { term: "Model Type", detail: "Neural-Sync-V4" },
  { term: "Parameters", detail: "175B (Optimized)" },
  { term: "Context Window", detail: "128k Tokens" },
  { term: "Throughput", detail: "840 Tokens/sec" },
  { term: "Architecture", detail: "Sparse MoE" },
  { term: "Quantization", detail: "FP8 Linear" },
];

function GridDemo() {
  return (
    <DescriptionList variant="grid">
      {modelFacts.map((fact) => (
        <DescriptionItem key={fact.term} variant="grid">
          <DescriptionTerm>{fact.term}</DescriptionTerm>
          <DescriptionDetails>
            <FactValue fact={fact} />
          </DescriptionDetails>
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
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Description List</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Description List 是一種結構化的資訊展示元件，用於呈現一組或多組鍵值對對應的唯讀數據，通常成組出現，擁有嚴格的對齊線與視覺階層，專注於在緊湊的版面中，為審批、詳情或個人資料提供高可讀性、高掃視性的資料檢視體驗。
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
              <SpreadDemo facts={systemFacts} />
            </PreviewPanel>
            <PreviewPanel dark className="flex-col items-stretch">
              <SpreadDemo facts={kernelFacts} />
            </PreviewPanel>
            <PreviewPanel className="flex-col items-stretch">
              <ColumnDemo facts={systemFactsPlain} />
            </PreviewPanel>
            <PreviewPanel dark className="flex-col items-stretch">
              <ColumnDemo facts={kernelFacts} />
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
            {/* 兩塊面板必須是 ShowcaseSection 的直接子項：配對與疊放的判斷只看
                直接子項，包一層 div 之後這一段就不算「成對」，於是藏起來的那塊
                照樣佔著自己的高度加一個 gap，亮色下會看到一塊空白的方框。
                原本那層 div 是為了讓 Grid 這一段橫跨兩欄並直向排列 —— 成對的
                面板現在本來就是單欄、疊在同一格，那層包裝不再需要。 */}
            <PreviewPanel className="w-full items-stretch">
              <GridDemo />
            </PreviewPanel>
            <PreviewPanel dark className="w-full items-stretch">
              <GridDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>

      <Reveal>
        <PropsTable of={["DescriptionList", "DescriptionItem"]} />
      </Reveal>
    </div>
  );
}
