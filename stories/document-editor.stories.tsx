import type { Meta, StoryObj } from "@storybook/react-vite"
import { DocumentEditor } from "@/registry/syncrobotic/blocks/document-editor"
import { documentEditorLabels } from "@/registry/syncrobotic/lib/labels-zh-tw"
import { DocumentEditorDemo } from "@/site/document-editor-demo"

const meta: Meta = { title: "Blocks/Document editor" }
export default meta
type S = StoryObj

/** A handover note: the toolbar above, the counts and the shortcuts below, saved a moment after each change. */
export const DocumentEditorDefault: S = { render: () => <DocumentEditorDemo /> }

/** An empty document: the placeholder until the first word. */
export const DocumentEditorEmpty: S = {
  render: () => <DocumentEditor title="Untitled" placeholder="Write the procedure…" />,
}

/** Read-only: the toolbar stays, disabled, with the reason under it. */
export const DocumentEditorReadOnly: S = {
  render: () => (
    <DocumentEditor
      title="Dock 4 procedure"
      defaultContent="<h2>Dock 4</h2><p>Robots skip dock 4 until the floor marker is repainted.</p>"
      readOnly
      readOnlyReason="Only the site's operators can edit its procedures."
    />
  ),
}

/** Loading the document: a skeleton in the page's place. */
export const DocumentEditorLoading: S = { render: () => <DocumentEditor title="Dock 4 procedure" state="loading" /> }

/** In Traditional Chinese, with the labels from labels-zh-tw. */
export const DocumentEditorZhTW: S = {
  render: () => (
    <DocumentEditor
      title="交班紀錄"
      placeholder="開始撰寫…"
      labels={documentEditorLabels}
      defaultContent="<h2>夜班</h2><p>AMR-07 在 4 號碼頭停了兩次：地面標記已磨損。</p>"
    />
  ),
}
