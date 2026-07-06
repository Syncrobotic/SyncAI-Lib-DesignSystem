import { Clock } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/registry/syncai/ui/tabs";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { Reveal } from "@/components/motion/reveal";

const brandTabs = [
  { label: "SYNCROBOTIC", active: true },
  { label: "ORBIE", active: false },
  { label: "LOCALMIND", active: false },
];

/* --------------------------------- Shared demo copy --------------------------------- */
/* Verbatim from Figma "Tabs" (node 299:4529): "Archived" labels the Floating
   Capsule rows, "Properties" labels the Ghost Line rows — each section shows
   a plain row and an icon (Clock) row, three triggers each, first active. */

/* ------------------------------------- 01. Floating Capsule ------------------------------------- */

function CapsuleDemo() {
  return (
    <div className="flex w-full flex-col items-center gap-6">
      <Tabs defaultValue="a1">
        <TabsList variant="capsule">
          <TabsTrigger value="a1">Archived</TabsTrigger>
          <TabsTrigger value="a2">Archived</TabsTrigger>
          <TabsTrigger value="a3">Archived</TabsTrigger>
        </TabsList>
      </Tabs>
      <Tabs defaultValue="b1">
        <TabsList variant="capsule">
          <TabsTrigger value="b1">
            <Clock aria-hidden="true" />
            Archived
          </TabsTrigger>
          <TabsTrigger value="b2">
            <Clock aria-hidden="true" />
            Archived
          </TabsTrigger>
          <TabsTrigger value="b3">
            <Clock aria-hidden="true" />
            Archived
          </TabsTrigger>
        </TabsList>
      </Tabs>
    </div>
  );
}

/* ------------------------------------- 02. Ghost Line ------------------------------------- */

function UnderlineDemo() {
  return (
    <div className="flex w-full flex-col gap-6">
      <Tabs defaultValue="p1">
        <TabsList variant="underline">
          <TabsTrigger value="p1">Properties</TabsTrigger>
          <TabsTrigger value="p2">Properties</TabsTrigger>
          <TabsTrigger value="p3">Properties</TabsTrigger>
        </TabsList>
      </Tabs>
      <Tabs defaultValue="q1">
        <TabsList variant="underline">
          <TabsTrigger value="q1">
            <Clock aria-hidden="true" />
            Properties
          </TabsTrigger>
          <TabsTrigger value="q2">
            <Clock aria-hidden="true" />
            Properties
          </TabsTrigger>
          <TabsTrigger value="q3">
            <Clock aria-hidden="true" />
            Properties
          </TabsTrigger>
        </TabsList>
      </Tabs>
    </div>
  );
}

/* --------------------------------------- Page ---------------------------------------- */

export default function TabsPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <p className="font-ui text-xs font-bold uppercase tracking-[2.4px] text-(--fc-eyebrow)">
            Components &gt; <span>Tabs</span>
          </p>
          <h1 className="font-brand text-6xl font-black tracking-[2px] text-(--fc-anchor-grey)">Tabs</h1>
          <p className="max-w-prose text-lg leading-[1.6] text-(--fc-body)">
            Tabs用於將平級且相關的內容組織到不同的視圖中，讓使用者可以在同一個上下文中切換檢視，而不需要跳轉新網頁，每次只能有一個標籤頁處於啟用狀態。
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
            title="01. Floating Capsule"
            code={`<Tabs defaultValue="a1">\n  <TabsList variant="capsule">\n    <TabsTrigger value="a1">Archived</TabsTrigger>\n    <TabsTrigger value="a2">Archived</TabsTrigger>\n    <TabsTrigger value="a3">Archived</TabsTrigger>\n  </TabsList>\n</Tabs>\n<Tabs defaultValue="b1">\n  <TabsList variant="capsule">\n    <TabsTrigger value="b1">\n      <Clock />\n      Archived\n    </TabsTrigger>\n    ...\n  </TabsList>\n</Tabs>`}
          >
            <PreviewPanel className="flex-col items-center gap-8">
              <CapsuleDemo />
            </PreviewPanel>
            <PreviewPanel dark className="flex-col items-center gap-8">
              <CapsuleDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Ghost Line"
            code={`<Tabs defaultValue="p1">\n  <TabsList variant="underline">\n    <TabsTrigger value="p1">Properties</TabsTrigger>\n    <TabsTrigger value="p2">Properties</TabsTrigger>\n    <TabsTrigger value="p3">Properties</TabsTrigger>\n  </TabsList>\n</Tabs>\n<Tabs defaultValue="q1">\n  <TabsList variant="underline">\n    <TabsTrigger value="q1">\n      <Clock />\n      Properties\n    </TabsTrigger>\n    ...\n  </TabsList>\n</Tabs>`}
          >
            <PreviewPanel className="flex-col items-stretch gap-8">
              <UnderlineDemo />
            </PreviewPanel>
            <PreviewPanel dark className="flex-col items-stretch gap-8">
              <UnderlineDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>
    </div>
  );
}
