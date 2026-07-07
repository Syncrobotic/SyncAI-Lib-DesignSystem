import { Progress, CircularProgress } from "@/registry/syncai/ui/progress";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { Reveal } from "@/components/motion/reveal";

/* ------------------------------------- 01. Linear Progress ------------------------------------- */

const linearRows = [
  { label: "Small", value: 45, size: "sm" as const },
  { label: "Medium", value: 72, size: "md" as const },
  { label: "Large", value: 88, size: "lg" as const },
];

function LinearDemo({ dark }: { dark?: boolean }) {
  return (
    <div className="flex w-full flex-col gap-10">
      {linearRows.map((row) => (
        <div key={row.label} className="flex w-full flex-col gap-2">
          <div className="flex w-full items-center justify-between">
            <span
              className={`font-ui text-xs font-extrabold uppercase ${dark ? "text-white/60" : "text-[#474552]/60"}`}
            >
              {row.label}
            </span>
            <span className={`font-ui text-xs font-extrabold ${dark ? "text-white" : "text-[#1a1c1c]"}`}>
              {row.value}%
            </span>
          </div>
          <Progress value={row.value} size={row.size} glow={row.size !== "sm"} className="w-full" />
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------ 02. Circular Progress ------------------------------------ */

const circularSizes = [
  { label: "Small", size: "sm" as const },
  { label: "Medium", size: "md" as const },
  { label: "Large", size: "lg" as const },
];

function CircularDemo({ dark }: { dark?: boolean }) {
  return (
    <div className="flex w-full items-end justify-between">
      {circularSizes.map((s) => (
        <div key={s.label} className="flex flex-col items-center gap-4">
          {/* Small/medium have no room for a label, so they render as indeterminate
              loading spinners; only large is bound to a real value with a readout. */}
          <CircularProgress value={s.size === "lg" ? 70 : undefined} size={s.size} showLabel={s.size === "lg"} />
          <span
            className={`font-ui text-xs font-extrabold uppercase ${dark ? "text-white/60" : "text-[#474552]/60"}`}
          >
            {s.label}
          </span>
        </div>
      ))}
    </div>
  );
}

/* --------------------------------------------- Page --------------------------------------------- */

export default function ProgressPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <p className="font-ui text-xs font-bold uppercase tracking-[2.4px] text-(--fc-eyebrow)">
            Components &gt; <span>Progress</span>
          </p>
          <h1 className="font-brand text-6xl font-black tracking-[2px] text-(--fc-anchor-grey)">Progress</h1>
          <p className="max-w-prose text-lg leading-[1.6] text-(--fc-body)">
            Progress
            用於視覺化呈現某個異步操作的完成百分比（如檔案上傳、資料同步、升級進度），擁有明確的幾何形狀與色彩填充邏輯，能提供即時的視覺安撫，幫助使用者建立合理的等待心理預期。
          </p>
        </header>
      </Reveal>

      {/* Showcase sections */}
      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Linear Progress"
            code={`<Progress value={45} size="sm" />\n<Progress value={72} size="md" glow />\n<Progress value={88} size="lg" glow />`}
          >
            <PreviewPanel className="flex-col items-stretch">
              <LinearDemo />
            </PreviewPanel>
            <PreviewPanel dark className="flex-col items-stretch">
              <LinearDemo dark />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Circular Progress"
            code={`<CircularProgress size="sm" />\n<CircularProgress size="md" />\n<CircularProgress value={70} size="lg" showLabel />`}
          >
            <PreviewPanel className="items-stretch">
              <CircularDemo />
            </PreviewPanel>
            <PreviewPanel dark className="items-stretch">
              <CircularDemo dark />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>
    </div>
  );
}
