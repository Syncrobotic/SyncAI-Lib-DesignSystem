import type { Meta, StoryObj } from "@storybook/react-vite"
import { PageEditor } from "@/registry/syncrobotic/blocks/page-editor"
import { pageEditorLabels } from "@/registry/syncrobotic/lib/labels-zh-tw"
import { PageEditorDemo } from "@/site/page-editor-demo"

const meta: Meta = { title: "Blocks/Page editor" }
export default meta
type S = StoryObj

/** A runbook: contents, a table, a checklist and a mention, saved a moment after each change. */
export const PageEditorDefault: S = { render: () => <PageEditorDemo /> }

/** An empty page: the hint on the line the caret is on. */
export const PageEditorEmpty: S = { render: () => <PageEditor title="Untitled" className="h-96" /> }

/** Read-only: no gutter, no format bar, the reason over the page. */
export const PageEditorReadOnly: S = {
  render: () => (
    <PageEditor
      title="Dock 4 procedure"
      context="Warehouse B procedures"
      defaultContent="<h2>Dock 4</h2><p>Robots skip dock 4 until the floor marker is repainted.</p>"
      readOnly
      readOnlyReason="Only the site's operators can edit its procedures."
      className="h-96"
    />
  ),
}

/** Loading the page: a skeleton in its place. */
export const PageEditorLoading: S = {
  render: () => <PageEditor title="Dock 4 procedure" state="loading" className="h-96" />,
}

/** In Traditional Chinese, with the labels from labels-zh-tw. */
export const PageEditorZhTW: S = {
  render: () => (
    <PageEditor
      title="機器人卡住處理手冊"
      context="B 倉作業程序"
      labels={pageEditorLabels}
      defaultContent="<h2>前五分鐘</h2><p>在地圖上找到機器人，並讓人員避開它的車道。</p><h2>恢復路線</h2><p>車道淨空後再從主控台恢復。</p>"
      className="h-96"
    />
  ),
}
