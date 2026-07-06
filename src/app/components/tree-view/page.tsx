import { TreeView, type TreeViewNode } from "@/registry/syncai/ui/tree-view";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { Reveal } from "@/components/motion/reveal";

const brandTabs = [
  { label: "SYNCROBOTIC", active: true },
  { label: "ORBIE", active: false },
  { label: "LOCALMIND", active: false },
];

/* --------------------------------- Shared demo data --------------------------------- */
/* Verbatim from Figma "Tree View" (node 500:7936) — a `monolith-ui` project
   directory plus two top-level siblings ("public", "README.md"). */

const treeData: TreeViewNode[] = [
  {
    id: "monolith-ui",
    label: "monolith-ui",
    type: "folder",
    children: [
      {
        id: "src",
        label: "src",
        type: "folder",
        children: [
          {
            id: "components",
            label: "components",
            type: "folder",
            children: [
              { id: "button-tsx", label: "Button.tsx", type: "file", size: "2.4kb" },
              { id: "tree-view-tsx", label: "TreeView.tsx", type: "file", size: "8.1kb" },
              { id: "index-ts", label: "index.ts", type: "file", size: "124b" },
            ],
          },
          {
            id: "hooks",
            label: "hooks",
            type: "folder",
            children: [{ id: "use-tree-view-ts", label: "useTreeView.ts", type: "file", size: "1.8kb" }],
          },
          { id: "app-tsx", label: "App.tsx", type: "file", size: "1.2kb" },
        ],
      },
      { id: "package-json", label: "package.json", type: "file", size: "5kb" },
    ],
  },
  {
    id: "public",
    label: "public",
    type: "folder",
    children: [
      { id: "favicon-ico", label: "favicon.ico", type: "file", size: "4kb" },
      { id: "index-html", label: "index.html", type: "file", size: "2kb" },
    ],
  },
  { id: "readme-md", label: "README.md", type: "file" },
];

const defaultExpandedIds = ["monolith-ui", "src", "components"];
const defaultSelectedId = "tree-view-tsx";
const defaultCheckedIds = [
  "button-tsx",
  "tree-view-tsx",
  "index-ts",
  "use-tree-view-ts",
  "app-tsx",
  "package-json",
];

/* --------------------------------------------- Page --------------------------------------------- */

export default function TreeViewPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <p className="font-ui text-xs font-bold uppercase tracking-[2.4px] text-(--fc-eyebrow)">
            Components &gt; <span>Tree View</span>
          </p>
          <h1 className="font-brand text-6xl font-black tracking-[2px] text-(--fc-anchor-grey)">Tree View</h1>
          <p className="max-w-prose text-lg leading-[1.6] text-(--fc-body)">
            Tree View
            元件以縱向樹狀結構呈現階層式資料，提供使用者直覺的目錄瀏覽、節點選取與階層收折能力，核心價值在於高效封裝多層級複雜度，讓使用者自由掌控資訊揭露的深淺。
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
            title="01. Navigation Tree"
            code={`<TreeView\n  data={fileTree}\n  bordered\n  defaultExpandedIds={["monolith-ui", "src", "components"]}\n  defaultSelectedId="tree-view-tsx"\n/>\n\n{/* showIcons + showSize default to true — folder/file glyphs and a\n    trailing byte-size label per row */}`}
          >
            <PreviewPanel className="flex-col items-stretch">
              <TreeView
                data={treeData}
                bordered
                defaultExpandedIds={defaultExpandedIds}
                defaultSelectedId={defaultSelectedId}
              />
            </PreviewPanel>
            <PreviewPanel dark className="flex-col items-stretch">
              <TreeView
                data={treeData}
                bordered
                defaultExpandedIds={defaultExpandedIds}
                defaultSelectedId={defaultSelectedId}
              />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Text-only"
            code={`<TreeView\n  data={fileTree}\n  bordered\n  showIcons={false}\n  defaultExpandedIds={["monolith-ui", "src", "components"]}\n  defaultSelectedId="tree-view-tsx"\n/>`}
          >
            <PreviewPanel className="flex-col items-stretch">
              <TreeView
                data={treeData}
                bordered
                showIcons={false}
                defaultExpandedIds={defaultExpandedIds}
                defaultSelectedId={defaultSelectedId}
              />
            </PreviewPanel>
            <PreviewPanel dark className="flex-col items-stretch">
              <TreeView
                data={treeData}
                bordered
                showIcons={false}
                defaultExpandedIds={defaultExpandedIds}
                defaultSelectedId={defaultSelectedId}
              />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="03. Selectable Tree"
            code={`<TreeView\n  data={fileTree}\n  bordered\n  showIcons={false}\n  checkable\n  defaultExpandedIds={["monolith-ui", "src", "components"]}\n  defaultSelectedId="tree-view-tsx"\n  defaultCheckedIds={["button-tsx", "tree-view-tsx", "index-ts", "app-tsx", "package-json"]}\n/>\n\n{/* Folder checkboxes are derived, never stored directly: checking every\n    descendant leaf shows the folder as checked, some-but-not-all shows\n    indeterminate, and toggling a folder cascades to every descendant. */}`}
          >
            <PreviewPanel className="flex-col items-stretch">
              <TreeView
                data={treeData}
                bordered
                showIcons={false}
                checkable
                defaultExpandedIds={defaultExpandedIds}
                defaultSelectedId={defaultSelectedId}
                defaultCheckedIds={defaultCheckedIds}
              />
            </PreviewPanel>
            <PreviewPanel dark className="flex-col items-stretch">
              <TreeView
                data={treeData}
                bordered
                showIcons={false}
                checkable
                defaultExpandedIds={defaultExpandedIds}
                defaultSelectedId={defaultSelectedId}
                defaultCheckedIds={defaultCheckedIds}
              />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>
    </div>
  );
}
