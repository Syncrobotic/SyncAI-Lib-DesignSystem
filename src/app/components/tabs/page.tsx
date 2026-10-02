import { Clock } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/registry/syncai/ui/tabs";
import { BrandScope } from "@/components/components/brand-tabs";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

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
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Tabs</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Tabs用於將平級且相關的內容組織到不同的視圖中，讓使用者可以在同一個上下文中切換檢視，而不需要跳轉新網頁，每次只能有一個標籤頁處於啟用狀態。
          </p>
        </header>
      </Reveal>

      {/* Brand switcher + the previews it re-themes */}
      <BrandScope>
        <div className="flex flex-col gap-32">
          <Reveal>
            <ShowcaseSection
              title="01. Floating Capsule"
              code={`<Tabs defaultValue="a1">\n  <TabsList variant="capsule">\n    <TabsTrigger value="a1">Archived</TabsTrigger>\n    <TabsTrigger value="a2">Archived</TabsTrigger>\n    <TabsTrigger value="a3">Archived</TabsTrigger>\n  </TabsList>\n</Tabs>\n<Tabs defaultValue="b1">\n  <TabsList variant="capsule">\n    <TabsTrigger value="b1">\n      <Clock />\n      Archived\n    </TabsTrigger>\n    ...\n  </TabsList>\n</Tabs>`}
            >
              <PreviewPanel className="flex-col items-center gap-8">
                {/* 頁籤不換行 —— 換行的頁籤讀起來就不是一列了。窄螢幕改成在自己的框裡
                    橫向捲動，而不是把整頁推寬。 */}
                <div className="w-full overflow-x-auto">
                  <CapsuleDemo />
                </div>
              </PreviewPanel>
              <PreviewPanel dark className="flex-col items-center gap-8">
                <div className="w-full overflow-x-auto">
                  <CapsuleDemo />
                </div>
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>

          <Reveal>
            <ShowcaseSection
              title="02. Ghost Line"
              code={`<Tabs defaultValue="p1">\n  <TabsList variant="underline">\n    <TabsTrigger value="p1">Properties</TabsTrigger>\n    <TabsTrigger value="p2">Properties</TabsTrigger>\n    <TabsTrigger value="p3">Properties</TabsTrigger>\n  </TabsList>\n</Tabs>\n<Tabs defaultValue="q1">\n  <TabsList variant="underline">\n    <TabsTrigger value="q1">\n      <Clock />\n      Properties\n    </TabsTrigger>\n    ...\n  </TabsList>\n</Tabs>`}
            >
              {/* 201:433 gives the line tabs a 578-wide preview; three tabs
                  with icons measure 492, so a half-column panel cuts the last
                  one off. */}
              <PreviewPanel className="flex-col items-stretch gap-8 sm:col-span-2">
                <div className="w-full overflow-x-auto">
                  <UnderlineDemo />
                </div>
              </PreviewPanel>
              <PreviewPanel dark className="flex-col items-stretch gap-8 sm:col-span-2">
                <div className="w-full overflow-x-auto">
                  <UnderlineDemo />
                </div>
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>
        </div>
      </BrandScope>

      <Reveal>
        <PropsTable of={["Tabs", "TabsList", "TabsTrigger"]} />
      </Reveal>
    </div>
  );
}
