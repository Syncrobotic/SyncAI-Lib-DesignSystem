import {
  Stepper,
  StepperItem,
  StepperContent,
  StepperTitle,
  StepperDescription,
} from "@/registry/syncai/ui/stepper";
import { Progress } from "@/registry/syncai/ui/progress";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

/* --------------------------------------------- 01. Horizontal Stepper --------------------------------------------- */

function HorizontalDemo() {
  return (
    <Stepper className="mx-auto w-full max-w-2xl">
      <StepperItem status="completed" step={1}>
        <StepperContent>
          <StepperTitle>Configuration</StepperTitle>
        </StepperContent>
      </StepperItem>
      <StepperItem status="current" step={2}>
        <StepperContent>
          <StepperTitle>Security Audit</StepperTitle>
        </StepperContent>
      </StepperItem>
      <StepperItem status="upcoming" step={3}>
        <StepperContent>
          <StepperTitle>Deployment</StepperTitle>
        </StepperContent>
      </StepperItem>
    </Stepper>
  );
}

/* --------------------------------------------- 02. Vertical Stepper --------------------------------------------- */

function LatencyPanel({ dark }: { dark?: boolean }) {
  return (
    <div
      className={cn(
        "flex w-full flex-col gap-2 rounded-lg border border-dashed p-[17px] backdrop-blur-md",
        dark
          ? "border-white/20 bg-gradient-to-br from-white/10 to-white/[0.02]"
          : "border-[rgba(59,46,143,0.2)] bg-gradient-to-br from-white/40 to-white/[0.05]",
      )}
    >
      <Progress value={65} size="sm" glow aria-label="Latency check" />
      <div className="flex items-center justify-between">
        <span
          className={cn(
            "font-ui text-[8px] font-extrabold tracking-[1.1px] uppercase",
            dark ? "text-white/60" : "text-(--fc-anchor-grey)/60",
          )}
        >
          Latency Check
        </span>
        <span className={cn("font-ui text-[10px] font-bold", dark ? "text-white" : "text-(--fc-heading-strong)")}>65%</span>
      </div>
    </div>
  );
}

function VerticalDemo({ dark }: { dark?: boolean }) {
  return (
    <Stepper orientation="vertical" className="w-full">
      <StepperItem status="completed" step={1}>
        <StepperContent>
          <StepperTitle>User Identity</StepperTitle>
          <StepperDescription className="tracking-[1.1px] uppercase">Verified via Biometric API</StepperDescription>
        </StepperContent>
      </StepperItem>
      <StepperItem status="current" step={2}>
        <StepperContent className="gap-4">
          <div className="flex flex-col gap-1">
            <StepperTitle className="font-black">System Overload Check</StepperTitle>
            <StepperDescription>Validating clusters in EU-West-1...</StepperDescription>
          </div>
          <LatencyPanel dark={dark} />
        </StepperContent>
      </StepperItem>
      <StepperItem status="upcoming" step={3}>
        <StepperContent>
          <StepperTitle>Grant Access</StepperTitle>
          <StepperDescription className="tracking-[1.1px] uppercase">Awaiting clearance</StepperDescription>
        </StepperContent>
      </StepperItem>
    </Stepper>
  );
}

/* --------------------------------------------------- Page --------------------------------------------------- */

export default function StepperPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <p className="font-ui text-xs font-bold uppercase tracking-[2.4px] text-(--fc-eyebrow)">
            Components &gt; <span>Stepper</span>
          </p>
          <h1 className="font-brand text-6xl font-black tracking-[2px] text-(--fc-anchor-grey)">Stepper</h1>
          <p className="max-w-prose text-lg leading-[1.6] text-(--fc-body)">
            Stepper
            用於引導使用者按照特定的順序完成多步驟任務，將大型表單或繁瑣流程切分為數個步驟階段，並提供清晰的進度反饋，與進度條不同，Stepper
            的重點在於節點與狀態的切換，通常扮演著流程控制與頁面切換的驅動核心。
          </p>
        </header>
      </Reveal>

      {/* Showcase sections */}
      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Horizontal Stepper"
            code={`<Stepper>\n  <StepperItem status="completed" step={1}>\n    <StepperContent>\n      <StepperTitle>Configuration</StepperTitle>\n    </StepperContent>\n  </StepperItem>\n  <StepperItem status="current" step={2}>\n    <StepperContent>\n      <StepperTitle>Security Audit</StepperTitle>\n    </StepperContent>\n  </StepperItem>\n  <StepperItem status="upcoming" step={3}>\n    <StepperContent>\n      <StepperTitle>Deployment</StepperTitle>\n    </StepperContent>\n  </StepperItem>\n</Stepper>`}
          >
            <PreviewPanel className="flex-col items-stretch sm:col-span-2">
              <HorizontalDemo />
            </PreviewPanel>
            <PreviewPanel dark className="flex-col items-stretch sm:col-span-2">
              <HorizontalDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Vertical Stepper"
            code={`<Stepper orientation="vertical">\n  <StepperItem status="completed" step={1}>\n    <StepperContent>\n      <StepperTitle>User Identity</StepperTitle>\n      <StepperDescription>Verified via Biometric API</StepperDescription>\n    </StepperContent>\n  </StepperItem>\n  <StepperItem status="current" step={2}>\n    <StepperContent>\n      <StepperTitle>System Overload Check</StepperTitle>\n      <StepperDescription>Validating clusters in EU-West-1...</StepperDescription>\n      {/* progress panel: LATENCY CHECK — 65% */}\n    </StepperContent>\n  </StepperItem>\n  <StepperItem status="upcoming" step={3}>\n    <StepperContent>\n      <StepperTitle>Grant Access</StepperTitle>\n      <StepperDescription>Awaiting clearance</StepperDescription>\n    </StepperContent>\n  </StepperItem>\n</Stepper>`}
          >
            <PreviewPanel className="flex-col items-stretch">
              <VerticalDemo />
            </PreviewPanel>
            <PreviewPanel dark className="flex-col items-stretch">
              <VerticalDemo dark />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>
    </div>
  );
}
