import { ChevronDown, ChevronLeft, ChevronRight, Download, Minus, Plus, Printer, Upload, ZoomIn, ZoomOut } from "lucide-react";

import { Button } from "@/registry/syncai/ui/button";
import { ButtonGroup, ButtonGroupText } from "@/registry/syncai/ui/button-group";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* 2674:2 — Button Group（2674:235）：Basic、Split、Stepper、Zoom、Prev / Next。 */

function BasicDemo() {
  return (
    <ButtonGroup aria-label="Files">
      <Button variant="secondary" size="sm">
        <Download />
        Import
      </Button>
      <Button variant="secondary" size="sm">
        <Upload />
        Export
      </Button>
      <Button variant="secondary" size="sm">
        <Printer />
        Print
      </Button>
    </ButtonGroup>
  );
}

function SplitDemo() {
  return (
    <ButtonGroup aria-label="Start mission">
      <Button size="sm">Start Mission</Button>
      <Button size="sm" aria-label="More start options" className="w-8 px-0 has-[>svg]:px-0">
        <ChevronDown />
      </Button>
    </ButtonGroup>
  );
}

function ReadoutDemo() {
  return (
    <div className="flex flex-col items-start gap-4">
      <ButtonGroup aria-label="Quantity">
        <Button variant="secondary" size="icon" className="size-8" aria-label="Decrease">
          <Minus />
        </Button>
        <ButtonGroupText>12</ButtonGroupText>
        <Button variant="secondary" size="icon" className="size-8" aria-label="Increase">
          <Plus />
        </Button>
      </ButtonGroup>
      <ButtonGroup aria-label="Zoom">
        <Button variant="secondary" size="icon" className="size-8" aria-label="Zoom out">
          <ZoomOut />
        </Button>
        <ButtonGroupText>100%</ButtonGroupText>
        <Button variant="secondary" size="icon" className="size-8" aria-label="Zoom in">
          <ZoomIn />
        </Button>
      </ButtonGroup>
      <ButtonGroup aria-label="Pages">
        <Button variant="secondary" size="sm">
          <ChevronLeft />
          Prev
        </Button>
        <Button variant="secondary" size="sm">
          Next
          <ChevronRight />
        </Button>
      </ButtonGroup>
    </div>
  );
}

export default function ButtonGroupPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Button Group</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Button Group 把幾顆按鈕、一個讀數或一個選單接成一條，用在分割按鈕、數量加減、上一頁下一頁與縮放，它不會記住選擇，需要記住選項時改用 Toggle Group 或 Segmented，刪除這類危險動作則放在組外。
          </p>
        </header>
      </Reveal>

      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Basic"
            code={`<ButtonGroup aria-label="Files">\n  <Button variant="secondary" size="sm"><Download />Import</Button>\n  <Button variant="secondary" size="sm"><Upload />Export</Button>\n  <Button variant="secondary" size="sm"><Printer />Print</Button>\n</ButtonGroup>`}
            codeFooter="裡面放一般的 Button。只有最外側兩角是圓角，相鄰的外框疊成一條線；聚焦的那顆會浮到上層，焦點框不會被旁邊蓋住。一定要給 aria-label。"
          >
            <PreviewPanel>
              <BasicDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <BasicDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Split"
            code={`<ButtonGroup aria-label="Start mission">\n  <Button size="sm">Start Mission</Button>\n  <Button size="sm" aria-label="More start options"><ChevronDown /></Button>\n</ButtonGroup>`}
            codeFooter="主要動作加一個展開選單的箭頭，兩顆都是 Primary。箭頭那顆通常包在 Dropdown 的觸發器裡。"
          >
            <PreviewPanel>
              <SplitDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <SplitDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="03. Stepper, zoom, prev / next"
            code={`<ButtonGroup aria-label="Zoom">\n  <Button variant="secondary" size="icon" aria-label="Zoom out"><ZoomOut /></Button>\n  <ButtonGroupText>100%</ButtonGroupText>\n  <Button variant="secondary" size="icon" aria-label="Zoom in"><ZoomIn /></Button>\n</ButtonGroup>`}
            codeFooter="中間的讀數用 ButtonGroupText：同樣的外框、沒有底色、14 Medium，數字等寬，加減時不會跳動。"
          >
            <PreviewPanel>
              <ReadoutDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <ReadoutDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>

      <Reveal>
        <PropsTable of={["ButtonGroup", "ButtonGroupText"]} />
      </Reveal>
    </div>
  );
}
