import { Activity, Database, LayoutGrid } from "lucide-react";
import { Toggle, ToggleGroup, ToggleGroupItem } from "@/registry/syncai/ui/toggle";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* Toggle 2642:2（2642:253）與 Toggle Group 2643:2（2655:606）。 */

function StatesDemo() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <Toggle aria-label="Boxes off">
          <LayoutGrid />
          Boxes
        </Toggle>
        <Toggle defaultPressed aria-label="Boxes on">
          <LayoutGrid />
          Boxes
        </Toggle>
        <Toggle disabled>
          <LayoutGrid />
          Boxes
        </Toggle>
        <Toggle disabled defaultPressed>
          <LayoutGrid />
          Boxes
        </Toggle>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Toggle size="icon" aria-label="Boxes">
          <LayoutGrid />
        </Toggle>
        <Toggle size="icon" defaultPressed aria-label="Boxes">
          <LayoutGrid />
        </Toggle>
        <Toggle size="icon" disabled aria-label="Boxes">
          <LayoutGrid />
        </Toggle>
        <Toggle size="icon" disabled defaultPressed aria-label="Boxes">
          <LayoutGrid />
        </Toggle>
      </div>
    </div>
  );
}

function Items() {
  return (
    <>
      <ToggleGroupItem value="boxes">
        <LayoutGrid />
        Boxes
      </ToggleGroupItem>
      <ToggleGroupItem value="keypoints">
        <Activity />
        Keypoints
      </ToggleGroupItem>
      <ToggleGroupItem value="depth">
        <Database />
        Depth
      </ToggleGroupItem>
    </>
  );
}

const VARIANTS = ["segmented", "capsule", "spaced", "ghost"] as const;

function GroupDemo({ vertical = false }: { vertical?: boolean }) {
  return (
    <div className={vertical ? "flex flex-wrap items-start gap-8" : "flex flex-col items-start gap-6"}>
      {VARIANTS.filter((v) => !(vertical && v === "capsule")).map((variant) => (
        <ToggleGroup
          key={variant}
          type="multiple"
          variant={variant}
          orientation={vertical ? "vertical" : "horizontal"}
          defaultValue={["boxes", "keypoints"]}
          aria-label={`Overlays (${variant})`}
        >
          <Items />
        </ToggleGroup>
      ))}
    </div>
  );
}

export default function TogglePage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Toggle</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Toggle 是按一下就開、再按一下就關的按鈕，用在影像疊圖、顯示模式這類可以同時開好幾個的選項；Toggle Group 把幾個 Toggle 排成一組。只能選一個、而且一定要選一個的情況請用 Segmented。
          </p>
        </header>
      </Reveal>

      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. States"
            code={`<Toggle>\n  <LayoutGrid />\n  Boxes\n</Toggle>\n\n<Toggle defaultPressed>…</Toggle>\n<Toggle disabled>…</Toggle>\n\n{/* 只有圖示時一定要給 aria-label */}\n<Toggle size="icon" aria-label="Boxes">\n  <LayoutGrid />\n</Toggle>`}
            codeFooter="高 36、圓角 8、Bold 12。開著的時候換成品牌淡色，停用但開著的那顆用實心灰，跟停用沒開的分得出來。"
          >
            <PreviewPanel>
              <StatesDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <StatesDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Toggle Group"
            code={`<ToggleGroup type="multiple" variant="segmented" defaultValue={["boxes", "keypoints"]}>\n  <ToggleGroupItem value="boxes">…</ToggleGroupItem>\n  <ToggleGroupItem value="keypoints">…</ToggleGroupItem>\n  <ToggleGroupItem value="depth">…</ToggleGroupItem>\n</ToggleGroup>\n\n{/* variant：segmented / capsule / spaced / ghost */}`}
            codeFooter="segmented 放在一條軌道裡（高 36，跟 Segmented 一致）；capsule 跟 Tabs 的膠囊同一套，開著的是實心品牌色；spaced 是分開的 Toggle，間距 8；ghost 沒有外框，適合工具列。"
          >
            <PreviewPanel>
              <GroupDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <GroupDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="03. Vertical"
            code={`<ToggleGroup type="multiple" orientation="vertical" variant="segmented">\n  …\n</ToggleGroup>`}
            codeFooter="直排時每一項撐滿 160 寬、靠左對齊。capsule 只有橫排。"
          >
            <PreviewPanel>
              <GroupDemo vertical />
            </PreviewPanel>
            <PreviewPanel dark>
              <GroupDemo vertical />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>

      <Reveal>
        <PropsTable of={["Toggle", "ToggleGroup", "ToggleGroupItem"]} />
      </Reveal>
    </div>
  );
}
