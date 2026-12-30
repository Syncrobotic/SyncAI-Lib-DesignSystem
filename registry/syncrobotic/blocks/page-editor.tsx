// @syncrobotic/page-editor v0.85.0 · update: npx shadcn add @syncrobotic/page-editor --overwrite
"use client"

import * as React from "react"
import {
  EditorContent,
  mergeAttributes,
  Node,
  NodeViewWrapper,
  ReactNodeViewRenderer,
  useEditor,
  useEditorState,
  Extension,
  type Content,
  type Editor,
} from "@tiptap/react"
import { BubbleMenu } from "@tiptap/react/menus"
import StarterKit from "@tiptap/starter-kit"
import { TaskItem, TaskList } from "@tiptap/extension-list"
import { TableKit } from "@tiptap/extension-table"
import TextAlign from "@tiptap/extension-text-align"
import { Placeholder } from "@tiptap/extensions"
import { NodeSelection, TextSelection } from "@tiptap/pm/state"
import {
  ArrowDown,
  ArrowUp,
  ALargeSmall,
  BetweenHorizontalEnd,
  BetweenVerticalEnd,
  Columns3,
  Copy,
  CopyPlus,
  Ellipsis,
  GripVertical,
  Lock,
  MoveHorizontal,
  PanelTop,
  Plus,
  Redo2,
  Rows3,
  Table,
  TableOfContents,
  Trash2,
  Undo2,
} from "lucide-react"
import { cn } from "@/lib/utils"
import {
  allowedLink,
  ColorHighlight,
  defaultDocumentEditorLabels,
  documentProse,
  HighlightMenu,
  LinkPopover,
  markTools,
  mention,
  onToolbarKeyDown,
  slashBlocks,
  slashCommand,
  SuggestionMenu,
  ToolButton,
  useEditorBridge,
  type DocumentEditorChange,
  type DocumentEditorLabels,
  type DocumentEditorMention,
  type DocumentHighlight,
  type SlashBlock,
} from "@/registry/syncrobotic/blocks/document-editor"
import { prefersReducedMotion } from "@/registry/syncrobotic/hooks/use-reduced-motion"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/registry/syncrobotic/ui/alert-dialog"
import { DataState, type DataStateError, type DataStateKind } from "@/registry/syncrobotic/ui/data-state"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/registry/syncrobotic/ui/dropdown-menu"
import { toast } from "@/registry/syncrobotic/ui/toast"
import { Bone } from "@/registry/syncrobotic/shell/skeleton"

export type PageEditorLabels = DocumentEditorLabels & {
  /** The "/" blocks the page adds to the document editor's. */
  table: string
  contents: string
  /** In a contents block while the page has no headings. */
  contentsEmpty: string
  /** The block gutter: add a block under this one, and its menu. */
  addBlock: string
  blockActions: string
  turnInto: string
  duplicate: string
  moveUp: string
  moveDown: string
  deleteBlock: string
  /** The headings rail at the right edge. */
  outline: string
  /** The bar over a table the caret is in. */
  tableBar: string
  addRowBelow: string
  addColumnRight: string
  headerRow: string
  deleteRow: string
  deleteColumn: string
  deleteTable: string
  deleteTableTitle: string
  deleteTableDescription: string
  /** The page menu in the head row. */
  pageActions: string
  fullWidth: string
  smallText: string
  lockPage: string
  /** On the empty line the caret is on. */
  placeholder: string
}

export const defaultPageEditorLabels: PageEditorLabels = {
  ...defaultDocumentEditorLabels,
  editor: "Page",
  table: "Table",
  contents: "Contents",
  contentsEmpty: "Headings on the page are listed here.",
  addBlock: "Add a block below",
  blockActions: "Block actions, or drag to move",
  turnInto: "Turn into",
  duplicate: "Duplicate",
  moveUp: "Move up",
  moveDown: "Move down",
  deleteBlock: "Delete",
  outline: "Outline",
  tableBar: "Table",
  addRowBelow: "Add a row below",
  addColumnRight: "Add a column to the right",
  headerRow: "Header row",
  deleteRow: "Delete row",
  deleteColumn: "Delete column",
  deleteTable: "Delete table",
  deleteTableTitle: "Delete the table?",
  deleteTableDescription: "The table and everything in it is removed. You can undo it right after.",
  pageActions: "Page options",
  fullWidth: "Full width",
  smallText: "Small text",
  lockPage: "Lock page",
  clear: "Clear page",
  clearTitle: "Clear the page?",
  cleared: "Page cleared",
  placeholder: "Write, or type / for blocks",
}

// ---------- The document: headings, a contents block, moving blocks ----------

type Heading = { level: number; text: string; pos: number }

const headingsOf = (e: Editor): Heading[] => {
  const out: Heading[] = []
  e.state.doc.descendants((n, pos) => {
    if (n.type.name === "heading") out.push({ level: n.attrs.level as number, text: n.textContent, pos })
    // Headings sit at the top or in a list or quote, never in a table or a code block.
    return n.type.name !== "table" && n.type.name !== "codeBlock"
  })
  return out
}

/** Scrolls a heading to the top of the page and puts the caret at its start, without stealing focus. */
function jumpTo(e: Editor, pos: number) {
  const dom = e.view.nodeDOM(pos)
  if (dom instanceof HTMLElement)
    dom.scrollIntoView({ block: "start", behavior: prefersReducedMotion() ? "auto" : "smooth" })
  e.commands.setTextSelection(pos + 1)
}

type Storage = { pageEditor: { l: PageEditorLabels } }
// The page's words for its node views and placeholders, kept on the editor (the extensions are made once).
const setWording = (e: Editor, l: PageEditorLabels) => void ((e.storage as unknown as Storage).pageEditor.l = l)

const wordingOf = (e: Editor) =>
  (e.storage as { pageEditor?: { l: PageEditorLabels } }).pageEditor?.l ?? defaultPageEditorLabels

const levelIndent: Record<number, string> = { 1: "ps-0", 2: "ps-4", 3: "ps-8" }

function ContentsView({ editor }: { editor: Editor }) {
  const headings = useEditorState({ editor, selector: ({ editor: e }) => headingsOf(e) })
  const l = wordingOf(editor)
  return (
    <NodeViewWrapper
      as="nav"
      aria-label={l.contents}
      contentEditable={false}
      data-slot="page-editor-contents"
      className="flex flex-col gap-1 py-1"
    >
      <p className="text-xs font-medium text-muted-foreground">{l.contents}</p>
      {headings.length ? (
        // The page's list styles reach in here; a contents list has no bullets and no indent of its own.
        <ul className="my-0! flex list-none! flex-col ps-0!">
          {headings.map((h) => (
            <li key={h.pos} className={levelIndent[h.level]}>
              <button
                type="button"
                data-slot="page-editor-contents-link"
                onClick={() => jumpTo(editor, h.pos)}
                className="min-h-6 press rounded-2xs text-start text-sm text-muted-foreground hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring any-pointer-coarse:min-h-(--h-md)"
              >
                {h.text || "…"}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">{l.contentsEmpty}</p>
      )}
    </NodeViewWrapper>
  )
}

/** A live list of the page's headings, each a link to it: "/" → Contents. */
const Contents = Node.create({
  name: "contents",
  group: "block",
  atom: true,
  selectable: true,
  draggable: true,
  parseHTML: () => [{ tag: 'nav[data-type="contents"]' }],
  renderHTML: ({ HTMLAttributes }) => ["nav", mergeAttributes(HTMLAttributes, { "data-type": "contents" })],
  addNodeView: () => ReactNodeViewRenderer(ContentsView),
})

/** Where the top-level block at `pos` goes up or down one; false at either end. */
function moveBlock(e: Editor, pos: number, dir: -1 | 1) {
  const { state } = e
  const index = state.doc.resolve(pos).index(0)
  const node = state.doc.child(index)
  const other = index + dir >= 0 && index + dir < state.doc.childCount ? state.doc.child(index + dir) : null
  if (!other) return false
  const tr = state.tr.delete(pos, pos + node.nodeSize)
  // Up: before the one above. Down: after the one below, which now starts where this one did.
  const to = dir < 0 ? pos - other.nodeSize : pos + other.nodeSize
  tr.insert(to, node)
  // The caret goes with the block, at the same place in it, so the next ⌥⇧ arrow moves it again.
  const offset = Math.max(0, state.selection.from - pos)
  tr.setSelection(TextSelection.near(tr.doc.resolve(Math.min(to + offset, to + node.nodeSize - 1))))
  e.view.dispatch(tr.scrollIntoView())
  return true
}

function duplicateBlock(e: Editor, pos: number) {
  const node = e.state.doc.nodeAt(pos)
  if (node) e.view.dispatch(e.state.tr.insert(pos + node.nodeSize, node.copy(node.content)))
}

function deleteBlock(e: Editor, pos: number) {
  const node = e.state.doc.nodeAt(pos)
  if (!node) return
  // A page always keeps one block: the last one empties instead.
  if (e.state.doc.childCount === 1) e.commands.clearContent(true)
  else e.view.dispatch(e.state.tr.delete(pos, pos + node.nodeSize))
}

const topBlockAtCaret = (e: Editor) => {
  const { $from } = e.state.selection
  return $from.depth ? $from.before(1) : $from.pos
}

/** ⌥⇧↑ / ⌥⇧↓ move the block the caret is in: the keyboard's way to do what dragging does. */
const BlockKeys = Extension.create({
  name: "pageEditor",
  addStorage: () => ({ l: defaultPageEditorLabels }),
  addKeyboardShortcuts() {
    return {
      "Alt-Shift-ArrowUp": ({ editor }) => moveBlock(editor, topBlockAtCaret(editor), -1),
      "Alt-Shift-ArrowDown": ({ editor }) => moveBlock(editor, topBlockAtCaret(editor), 1),
    }
  },
})

const pageBlocks = (l: PageEditorLabels): SlashBlock[] => [
  ...slashBlocks(l),
  {
    id: "table",
    label: l.table,
    icon: Table,
    run: (e) => void e.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run(),
  },
  {
    id: "contents",
    label: l.contents,
    icon: TableOfContents,
    run: (e) => void e.chain().focus().insertContent({ type: "contents" }).run(),
  },
]

// ---------- The page ----------

// The page's type: the document editor's, on a wider measure, with larger headings, tables and an empty line's hint.
const pageProse = cn(
  documentProse,
  "min-h-64 px-0 py-0 [&_h1]:text-3xl [&_h2]:mt-8 [&_h2]:text-2xl [&_h3]:mt-6 [&_h3]:text-xl",
  "[&_.tableWrapper]:overflow-x-auto [&_table]:w-full [&_table]:table-fixed [&_table]:border-collapse",
  "[&_:is(td,th)]:relative [&_:is(td,th)]:border [&_:is(td,th)]:border-border [&_:is(td,th)]:px-3 [&_:is(td,th)]:py-2 [&_:is(td,th)]:text-start [&_:is(td,th)]:align-top [&_th]:bg-muted [&_th]:font-medium",
  "[&_.column-resize-handle]:pointer-events-none [&_.column-resize-handle]:absolute [&_.column-resize-handle]:inset-y-0 [&_.column-resize-handle]:-end-0.5 [&_.column-resize-handle]:w-1 [&_.column-resize-handle]:bg-ring [&_.selectedCell]:bg-accent [&.resize-cursor]:cursor-col-resize",
  "[&_[data-type=contents].ProseMirror-selectednode]:rounded-sm [&_[data-type=contents].ProseMirror-selectednode]:outline-2 [&_[data-type=contents].ProseMirror-selectednode]:outline-ring",
  "[&_.is-empty:not(.is-editor-empty)]:before:pointer-events-none [&_.is-empty:not(.is-editor-empty)]:before:float-left [&_.is-empty:not(.is-editor-empty)]:before:h-0 [&_.is-empty:not(.is-editor-empty)]:before:text-muted-foreground [&_.is-empty:not(.is-editor-empty)]:before:content-[attr(data-placeholder)]",
)

/**
 * A page editor for wikis, runbooks and handover pages: / blocks, @ mentions, a format bar on a selection, a block
 * gutter to add, move and change blocks, tables, contents and a headings rail. It keeps the page as you
 * type: start it from `defaultContent` and save what `onChange` gives you (debounce the save).
 */
export function PageEditor({
  defaultContent,
  onChange,
  title,
  context,
  status,
  actions,
  mentions,
  readOnly,
  readOnlyReason,
  state = "ready",
  error,
  onRetry,
  labels,
  className,
}: {
  /** The page it opens with: HTML or Tiptap JSON (what `onChange` gave you before). Read once, on mount. */
  defaultContent?: Content
  /** Every change, as JSON, HTML and plain text. */
  onChange?: (change: DocumentEditorChange) => void
  /** The page's name in the head row. */
  title: React.ReactNode
  /** Where it lives, under the name ("Site procedures"). */
  context?: React.ReactNode
  /** Your save state beside it ("Saved", a FreshnessStamp). */
  status?: React.ReactNode
  /** Before undo and redo in the head row: who is on the page (an AvatarGroup), a Share button. */
  actions?: React.ReactNode
  /** Who "@" can mention, for what follows the @: your people search, sync or async. Without it, "@" is a character. */
  mentions?: (query: string) => DocumentEditorMention[] | Promise<DocumentEditorMention[]>
  /** Shows the page without the means to change it, with `readOnlyReason` over it; Lock page stays on. */
  readOnly?: boolean
  readOnlyReason?: string
  /** Loading the page: a skeleton; an error or no access in its place. */
  state?: Extract<DataStateKind, "loading" | "error" | "forbidden" | "ready">
  error?: DataStateError | null
  onRetry?: () => void
  /** The words it shows and says, to translate them (pageEditorLabels in labels-zh-tw). */
  labels?: Partial<PageEditorLabels>
  /** Give it a height (`h-svh`, or the space your app shell leaves) and the page scrolls inside it. */
  className?: string
}) {
  const l = { ...defaultPageEditorLabels, ...labels }
  const [linkOpen, setLinkOpen] = React.useState(false)
  const [locked, setLocked] = React.useState(false)
  const [fullWidth, setFullWidth] = React.useState(false)
  const [smallText, setSmallText] = React.useState(false)
  const editable = !readOnly && !locked
  const changed = React.useRef(onChange)
  React.useEffect(() => {
    changed.current = onChange
  })
  const editor = useEditor({
    immediatelyRender: false,
    editable: !readOnly,
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
        link: { openOnClick: false, autolink: true, defaultProtocol: "https", isAllowedUri: allowedLink },
        // Where a dragged block lands: a line in the focus colour.
        dropcursor: { color: "var(--ring)", width: 2 },
      }),
      TaskList,
      TaskItem.configure({ nested: true }),
      TableKit.configure({ table: { resizable: true, cellMinWidth: 96 } }),
      Contents,
      ColorHighlight,
      TextAlign.configure({ types: ["heading", "paragraph"], alignments: ["left", "center", "right", "justify"] }),
      Placeholder.configure({
        placeholder: ({ editor: e, node }) => {
          const w = wordingOf(e)
          return node.type.name === "heading" ? w.heading(node.attrs.level as 1 | 2 | 3) : w.placeholder
        },
      }),
      slashCommand,
      mention,
      BlockKeys,
    ],
    content: defaultContent,
    editorProps: {
      attributes: {
        role: "textbox",
        "aria-multiline": "true",
        "aria-label": l.editor,
        "data-slot": "page-editor-content",
        // focus-ring: the scroller draws it (has-[…:focus-visible]), as the document editor's page box does.
        class: cn(pageProse, "outline-none"),
      },
      handleKeyDown: (view, e) => {
        // ⌘K / Ctrl+K on a selection: the link popover in the format bar.
        if (
          (e.metaKey || e.ctrlKey) &&
          !e.shiftKey &&
          !e.altKey &&
          e.key.toLowerCase() === "k" &&
          !view.state.selection.empty
        ) {
          e.preventDefault()
          setLinkOpen(true)
          return true
        }
        return false
      },
    },
    onUpdate: ({ editor: e }) => changed.current?.({ json: e.getJSON(), html: e.getHTML(), text: e.getText() }),
  })
  React.useEffect(() => {
    if (editor && !editor.isDestroyed && editor.isEditable !== editable) editor.setEditable(editable, false)
  }, [editor, editable])
  React.useEffect(() => {
    if (editor) setWording(editor, l)
  })
  const blocks = pageBlocks(l)
  const { menu, listId } = useEditorBridge(editor, l, mentions, blocks)
  const scroller = React.useRef<HTMLDivElement>(null)

  return (
    <section
      data-slot="page-editor"
      aria-label={typeof title === "string" ? title : undefined}
      className={cn("flex min-h-0 min-w-0 flex-col bg-background", className)}
    >
      <header
        data-slot="page-editor-header"
        className="flex min-h-(--h-row) shrink-0 items-center gap-3 border-b border-border px-4 py-2"
      >
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-medium">{title}</div>
          {(context || status) && (
            <div className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground">
              {context && <span className="truncate">{context}</span>}
              {context && status && <span aria-hidden="true">·</span>}
              {status && <span className="flex shrink-0 items-center">{status}</span>}
            </div>
          )}
        </div>
        {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        {editor && (
          <HeadTools
            editor={editor}
            editable={editable}
            readOnly={!!readOnly}
            locked={locked}
            onLocked={setLocked}
            fullWidth={fullWidth}
            onFullWidth={setFullWidth}
            smallText={smallText}
            onSmallText={setSmallText}
            l={l}
          />
        )}
      </header>
      <DataState
        state={state}
        error={error}
        onRetry={onRetry}
        skeleton={<PageSkeleton />}
        className="min-h-0 flex-1 gap-0 data-[state=loading]:p-0"
      >
        <div
          ref={scroller}
          data-slot="page-editor-scroll"
          data-editor-page=""
          // Locked, the page has nothing to focus inside it: the box takes Tab itself so the keyboard can scroll it.
          tabIndex={editable ? undefined : 0}
          className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring has-[[contenteditable]:focus-visible]:outline-2 has-[[contenteditable]:focus-visible]:-outline-offset-2 has-[[contenteditable]:focus-visible]:outline-ring"
        >
          {readOnly && readOnlyReason && (
            <p
              data-slot="page-editor-reason"
              className="border-b border-border px-4 py-2 text-sm text-muted-foreground"
            >
              {readOnlyReason}
            </p>
          )}
          {editor ? (
            <>
              <Column editor={editor} editable={editable} fullWidth={fullWidth} smallText={smallText} l={l} />
              <OutlineRail editor={editor} scroller={scroller} l={l} />
              <FormatBar editor={editor} linkOpen={linkOpen} onLinkOpen={setLinkOpen} l={l} />
              {menu && <SuggestionMenu menu={menu} id={listId} l={l} />}
            </>
          ) : (
            <PageSkeleton />
          )}
        </div>
      </DataState>
    </section>
  )
}

function PageSkeleton() {
  return (
    <div
      data-slot="page-editor-skeleton"
      className="mx-auto flex w-full max-w-3xl flex-col gap-3 px-4 py-8 sm:px-section-sm"
    >
      <Bone className="h-(--h-md) w-1/2" />
      <Bone className="h-4 w-full" />
      <Bone className="h-4 w-11/12" />
      <Bone className="h-4 w-3/4" />
    </div>
  )
}

// ---------- The head row's tools: undo, redo, the page menu ----------

function HeadTools({
  editor,
  editable,
  readOnly,
  locked,
  onLocked,
  fullWidth,
  onFullWidth,
  smallText,
  onSmallText,
  l,
}: {
  editor: Editor
  editable: boolean
  readOnly: boolean
  locked: boolean
  onLocked: (v: boolean) => void
  fullWidth: boolean
  onFullWidth: (v: boolean) => void
  smallText: boolean
  onSmallText: (v: boolean) => void
  l: PageEditorLabels
}) {
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({ canUndo: e.can().undo(), canRedo: e.can().redo(), empty: e.isEmpty }),
  })
  const [confirm, setConfirm] = React.useState(false)
  const copy = (text: string) =>
    navigator.clipboard.writeText(text).then(
      () => toast({ title: l.copied }),
      // Without clipboard access (an insecure page, a denied permission) there is nothing to copy to.
      () => undefined,
    )
  const clear = () => {
    editor.chain().focus().clearContent(true).run()
    toast({ title: l.cleared, action: { label: l.undoClear, onClick: () => editor.chain().focus().undo().run() } })
  }
  return (
    <div className="flex shrink-0 items-center gap-0.5">
      <ToolButton
        tool={{ label: l.undo, icon: Undo2, keys: ["mod", "Z"] }}
        disabled={!editable || !s.canUndo}
        onClick={() => editor.chain().focus().undo().run()}
      />
      <ToolButton
        tool={{ label: l.redo, icon: Redo2, keys: ["mod", "Shift", "Z"] }}
        disabled={!editable || !s.canRedo}
        onClick={() => editor.chain().focus().redo().run()}
      />
      <span aria-hidden="true" className="mx-1 h-5 w-px bg-border" />
      <DropdownMenu>
        {/* more-ok: one of the toolbar's own ToolButtons, so it matches its neighbours' size and look */}
        <DropdownMenuTrigger asChild>
          <ToolButton tool={{ label: l.pageActions, icon: Ellipsis }} data-slot="page-editor-menu" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" data-slot="page-editor-menu-content">
          <DropdownMenuCheckboxItem checked={fullWidth} onCheckedChange={onFullWidth}>
            <MoveHorizontal aria-hidden="true" />
            {l.fullWidth}
          </DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem checked={smallText} onCheckedChange={onSmallText}>
            <ALargeSmall aria-hidden="true" />
            {l.smallText}
          </DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem checked={readOnly || locked} disabled={readOnly} onCheckedChange={onLocked}>
            <Lock aria-hidden="true" />
            {l.lockPage}
          </DropdownMenuCheckboxItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => void copy(editor.getHTML())}>
            <Copy aria-hidden="true" />
            {l.copyHtml}
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => void copy(editor.getText({ blockSeparator: "\n\n" }))}>
            <Copy aria-hidden="true" />
            {l.copyText}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem destructive disabled={!editable || s.empty} onSelect={() => setConfirm(true)}>
            <Trash2 aria-hidden="true" />
            {l.clear}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <AlertDialog open={confirm} onOpenChange={setConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{l.clearTitle}</AlertDialogTitle>
            <AlertDialogDescription>{l.clearDescription}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{l.cancel}</AlertDialogCancel>
            <AlertDialogAction destructive onClick={clear} data-slot="page-editor-clear">
              {l.clear}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

// ---------- The column: the page, its block gutter and its table bar ----------

type Hover = { pos: number; top: number }

/** Drags the block at `pos` by its handle: ProseMirror moves what it is dragging when it is dropped back in the page. */
function startDrag(editor: Editor, pos: number, e: React.DragEvent) {
  const { view } = editor
  const node = view.state.doc.nodeAt(pos)
  if (!node) return
  const sel = NodeSelection.create(view.state.doc, pos)
  const dom = view.nodeDOM(pos)
  view.dispatch(view.state.tr.setSelection(sel))
  view.dragging = { slice: sel.content(), move: true }
  e.dataTransfer.effectAllowed = "move"
  e.dataTransfer.setData("text/plain", node.textContent)
  if (dom instanceof HTMLElement) follow(dom, e)
}

// A 1 px transparent GIF: the browser's own drag image is hidden, so only the copy below follows the pointer.
const blank =
  typeof Image === "undefined"
    ? null
    : Object.assign(new Image(), { src: "data:image/gif;base64,R0lGODlhAQABAIAAAAAAACH5BAEAAAAALAAAAAABAAEAAAIBRAA7" })

/**
 * A copy of the block that follows the pointer while it is dragged, held where it was grabbed. Browsers draw their own
 * drag image faded out, and pinned by its corner; this one is the block in the page's type, on a lifted surface.
 */
function follow(dom: HTMLElement, e: React.DragEvent) {
  // React clears currentTarget once the handler returns; the handle is kept for its dragend.
  const source = e.currentTarget
  const rect = dom.getBoundingClientRect()
  const dx = e.clientX - rect.left
  const dy = e.clientY - rect.top
  const ghost = document.createElement("div")
  // The page's type (not the editor's own classes, whose position would win over fixed); the rest lifts it off the page.
  ghost.className = cn(
    pageProse,
    // A heading's margin would push it below where it was grabbed.
    "pointer-events-none fixed start-0 top-0 z-50 min-h-0 rounded-md bg-background px-3 py-2 opacity-80 shadow-float ring-1 ring-border [&>*]:my-0!",
  )
  ghost.setAttribute("aria-hidden", "true")
  ghost.dataset.slot = "page-editor-drag-preview"
  ghost.style.width = `${rect.width}px`
  ghost.append(dom.cloneNode(true))
  document.body.append(ghost)
  const move = (x: number, y: number) => {
    ghost.style.transform = `translate(${x - dx}px, ${y - dy}px)`
  }
  move(e.clientX, e.clientY)
  if (blank) e.dataTransfer.setDragImage(blank, 0, 0)
  const over = (ev: DragEvent) => move(ev.clientX, ev.clientY)
  const end = () => {
    ghost.remove()
    document.removeEventListener("dragover", over)
    document.removeEventListener("drop", end, true)
    source.removeEventListener("dragend", end)
  }
  document.addEventListener("dragover", over)
  // The handle's dragend fires however the drag ends; drop as well, as the handle can be gone by then.
  document.addEventListener("drop", end, true)
  source.addEventListener("dragend", end)
}

/** The top-level block under a point (or the caret): its position, and its first line's offset in `box`. */
function blockAt(editor: Editor, clientY: number, box: HTMLElement): Hover | null {
  const kids = [...editor.view.dom.children] as HTMLElement[]
  const offsets: number[] = []
  editor.state.doc.forEach((_n, off) => offsets.push(off))
  if (!kids.length || kids.length !== offsets.length) return null
  let i = kids.findIndex((k) => k.getBoundingClientRect().bottom >= clientY)
  if (i < 0) i = kids.length - 1
  const el = kids[i]!
  // Centred on the block's first line: the 24 px buttons beside a heading or a paragraph alike.
  const line = parseFloat(getComputedStyle(el).lineHeight) || 24
  const top = el.getBoundingClientRect().top - box.getBoundingClientRect().top + Math.max(0, (line - 24) / 2)
  return { pos: offsets[i]!, top }
}

function Column({
  editor,
  editable,
  fullWidth,
  smallText,
  l,
}: {
  editor: Editor
  editable: boolean
  fullWidth: boolean
  smallText: boolean
  l: PageEditorLabels
}) {
  const box = React.useRef<HTMLDivElement>(null)
  const [hover, setHover] = React.useState<Hover | null>(null)
  const [menuOpen, setMenuOpen] = React.useState(false)
  const handle = React.useRef<HTMLButtonElement>(null)
  // The gutter follows the caret too, so the keyboard reaches the block it is in.
  React.useEffect(() => {
    const follow = () => {
      if (!box.current || menuOpen) return
      const { from } = editor.state.selection
      const at = editor.view.coordsAtPos(from)
      setHover(blockAt(editor, at.top + 1, box.current))
    }
    editor.on("selectionUpdate", follow)
    editor.on("update", follow)
    return () => {
      editor.off("selectionUpdate", follow)
      editor.off("update", follow)
    }
  }, [editor, menuOpen])
  const node = hover ? editor.state.doc.nodeAt(hover.pos) : null
  const onDragStart = (e: React.DragEvent) => {
    if (hover) startDrag(editor, hover.pos, e)
  }
  const addBelow = () => {
    if (!hover || !node) return
    // An empty line takes the "/" itself; any other block gets a new line under it.
    if (node.type.name === "paragraph" && node.content.size === 0)
      editor
        .chain()
        .focus()
        .setTextSelection(hover.pos + 1)
        .insertContent("/")
        .run()
    else {
      const end = hover.pos + node.nodeSize
      editor
        .chain()
        .focus()
        .insertContentAt(end, { type: "paragraph" })
        .setTextSelection(end + 1)
        .insertContent("/")
        .run()
    }
  }
  const turnInto = (b: SlashBlock) => {
    if (!hover) return
    editor.commands.setTextSelection(hover.pos + 1)
    b.run(editor)
  }
  const kind = node?.type.name === "heading" ? `heading${node.attrs.level as number}` : (node?.type.name ?? "")
  const turnable = pageBlocks(l).filter((b) => b.id !== "table" && b.id !== "contents" && b.id !== "divider")
  const textual =
    !!node &&
    ["paragraph", "heading", "bulletList", "orderedList", "taskList", "blockquote", "codeBlock"].includes(
      node.type.name,
    )
  return (
    <div
      ref={box}
      data-slot="page-editor-column"
      onMouseMove={(e) => {
        if (!menuOpen && box.current) setHover(blockAt(editor, e.clientY, box.current))
      }}
      className={cn(
        "relative mx-auto w-full px-4 py-8 sm:px-section-sm",
        fullWidth ? "max-w-none" : "max-w-3xl",
        smallText && "[&_[data-slot=page-editor-content]]:text-sm",
      )}
    >
      <EditorContent editor={editor} />
      {editable && hover && node && (
        <div
          data-slot="page-editor-gutter"
          style={{ top: hover.top }}
          className="absolute start-2 hidden items-center gap-0.5 sm:flex"
        >
          <GutterButton label={l.addBlock} icon={Plus} onClick={addBelow} data-slot="page-editor-add" />
          {/* Not the menu's trigger: a trigger cancels the press, and a cancelled press never starts a drag. */}
          <GutterButton
            ref={handle}
            label={l.blockActions}
            icon={GripVertical}
            draggable
            onDragStart={onDragStart}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
            data-slot="page-editor-handle"
            className="cursor-grab active:cursor-grabbing"
          />
          <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
            {/* Where the menu opens from: over the handle, never focused or clicked itself. */}
            <DropdownMenuTrigger asChild>
              <span aria-hidden="true" tabIndex={-1} className="pointer-events-none absolute inset-y-0 end-0 w-6" />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="start"
              side="left"
              data-slot="page-editor-block-menu"
              // A click on the handle toggles the menu itself; closing it here first would reopen it.
              onPointerDownOutside={(e) => {
                if (handle.current?.contains(e.target as globalThis.Node)) e.preventDefault()
              }}
              onCloseAutoFocus={(e) => {
                e.preventDefault()
                handle.current?.focus()
              }}
            >
              {textual && (
                <>
                  <DropdownMenuSub>
                    <DropdownMenuSubTrigger>{l.turnInto}</DropdownMenuSubTrigger>
                    <DropdownMenuSubContent>
                      <DropdownMenuRadioGroup value={kind === "blockquote" ? "quote" : kind}>
                        {turnable.map((b) => (
                          <DropdownMenuRadioItem key={b.id} value={b.id} onSelect={() => turnInto(b)}>
                            {b.label}
                          </DropdownMenuRadioItem>
                        ))}
                      </DropdownMenuRadioGroup>
                    </DropdownMenuSubContent>
                  </DropdownMenuSub>
                  <DropdownMenuSeparator />
                </>
              )}
              <DropdownMenuItem onSelect={() => duplicateBlock(editor, hover.pos)}>
                <CopyPlus aria-hidden="true" />
                {l.duplicate}
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => moveBlock(editor, hover.pos, -1)}>
                <ArrowUp aria-hidden="true" />
                {l.moveUp}
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => moveBlock(editor, hover.pos, 1)}>
                <ArrowDown aria-hidden="true" />
                {l.moveDown}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem destructive onSelect={() => deleteBlock(editor, hover.pos)}>
                <Trash2 aria-hidden="true" />
                {l.deleteBlock}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )}
      {editable && <TableBar editor={editor} box={box} l={l} />}
    </div>
  )
}

const GutterButton = React.forwardRef<
  HTMLButtonElement,
  React.ComponentProps<"button"> & { label: string; icon: React.ComponentType<{ "aria-hidden"?: "true" }> }
>(function GutterButton({ label, icon: Icon, className, ...props }, ref) {
  return (
    <button
      ref={ref}
      type="button"
      data-slot="page-editor-gutter-button"
      aria-label={label}
      title={label}
      className={cn(
        "flex size-6 press items-center justify-center rounded-xs text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&_svg]:size-4",
        className,
      )}
      {...props}
    >
      <Icon aria-hidden="true" />
    </button>
  )
})

/** Over the table the caret is in: rows, columns, the header row, and deleting (the whole table behind a confirm). */
function TableBar({
  editor,
  box,
  l,
}: {
  editor: Editor
  box: React.RefObject<HTMLDivElement | null>
  l: PageEditorLabels
}) {
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => {
      if (!e.isActive("table")) return null
      const { $from } = e.state.selection
      for (let d = $from.depth; d > 0; d--)
        if ($from.node(d).type.name === "table") {
          const table = $from.node(d)
          return { pos: $from.before(d), header: table.firstChild?.firstChild?.type.name === "tableHeader" }
        }
      return null
    },
  })
  const [confirm, setConfirm] = React.useState(false)
  if (!s || !box.current) return null
  const dom = editor.view.nodeDOM(s.pos)
  if (!(dom instanceof HTMLElement)) return null
  const top = dom.getBoundingClientRect().top - box.current.getBoundingClientRect().top
  const run = (f: (c: ReturnType<Editor["chain"]>) => ReturnType<Editor["chain"]>) => f(editor.chain().focus()).run()
  return (
    <>
      <div
        role="toolbar"
        aria-label={l.tableBar}
        data-slot="page-editor-table-bar"
        onKeyDown={onToolbarKeyDown}
        style={{ top }}
        className="absolute flex -translate-y-full items-center gap-0.5 rounded-md bg-popover p-1 shadow-float ring-1 ring-border"
      >
        <ToolButton
          tool={{ label: l.addRowBelow, icon: BetweenHorizontalEnd }}
          onClick={() => run((c) => c.addRowAfter())}
        />
        <ToolButton
          tool={{ label: l.addColumnRight, icon: BetweenVerticalEnd }}
          onClick={() => run((c) => c.addColumnAfter())}
        />
        <ToolButton
          tool={{ label: l.headerRow, icon: PanelTop }}
          pressed={s.header}
          onClick={() => run((c) => c.toggleHeaderRow())}
        />
        <span aria-hidden="true" className="mx-1 h-5 w-px bg-border" />
        <ToolButton tool={{ label: l.deleteRow, icon: Rows3 }} onClick={() => run((c) => c.deleteRow())} />
        <ToolButton tool={{ label: l.deleteColumn, icon: Columns3 }} onClick={() => run((c) => c.deleteColumn())} />
        <ToolButton tool={{ label: l.deleteTable, icon: Trash2 }} onClick={() => setConfirm(true)} />
      </div>
      <AlertDialog open={confirm} onOpenChange={setConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{l.deleteTableTitle}</AlertDialogTitle>
            <AlertDialogDescription>{l.deleteTableDescription}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{l.cancel}</AlertDialogCancel>
            <AlertDialogAction
              destructive
              onClick={() => run((c) => c.deleteTable())}
              data-slot="page-editor-delete-table"
            >
              {l.deleteTable}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}

// ---------- The format bar on a selection ----------

function FormatBar({
  editor,
  linkOpen,
  onLinkOpen,
  l,
}: {
  editor: Editor
  linkOpen: boolean
  onLinkOpen: (open: boolean) => void
  l: PageEditorLabels
}) {
  const marks = markTools(l)
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      on: Object.fromEntries(marks.map((t) => [t.id, t.active?.(e) ?? false])),
      link: e.isActive("link"),
      href: (e.getAttributes("link").href as string | undefined) ?? "",
      highlight: e.isActive("highlight")
        ? (e.getAttributes("highlight").color as DocumentHighlight | null) || "mark"
        : ("" as const),
    }),
  })
  return (
    <BubbleMenu
      editor={editor}
      // Text only: not a whole block picked by its handle, not inside code, not across table cells.
      shouldShow={({ editor: e, state, from, to }) =>
        e.isEditable &&
        from !== to &&
        !(state.selection instanceof NodeSelection) &&
        !e.isActive("codeBlock") &&
        !("$anchorCell" in state.selection)
      }
      options={{ placement: "top" }}
      className="z-50"
    >
      <div
        role="toolbar"
        aria-label={l.toolbar}
        data-slot="page-editor-format-bar"
        onKeyDown={onToolbarKeyDown}
        className="flex items-center gap-0.5 rounded-md bg-popover p-1 shadow-float ring-1 ring-border"
      >
        {marks.map((t) => (
          <ToolButton key={t.id} tool={t} pressed={s.on[t.id]} onClick={() => t.run(editor)} />
        ))}
        <LinkPopover
          editor={editor}
          open={linkOpen}
          onOpenChange={onLinkOpen}
          active={s.link}
          href={s.href}
          disabled={false}
          l={l}
        />
        <HighlightMenu editor={editor} value={s.highlight} disabled={false} l={l} />
      </div>
    </BubbleMenu>
  )
}

// ---------- The headings rail ----------

const tickWidth: Record<number, string> = { 1: "w-4", 2: "w-3", 3: "w-2" }

/** At the right edge from 1280 px: a tick per heading, the one being read in full ink; hovered, their names. */
function OutlineRail({
  editor,
  scroller,
  l,
}: {
  editor: Editor
  scroller: React.RefObject<HTMLDivElement | null>
  l: PageEditorLabels
}) {
  const headings = useEditorState({ editor, selector: ({ editor: e }) => headingsOf(e) })
  const [active, setActive] = React.useState<number | null>(null)
  React.useEffect(() => {
    const el = scroller.current
    if (!el) return
    const read = () => {
      const top = el.getBoundingClientRect().top + 96
      let at: number | null = null
      for (const h of headingsOf(editor)) {
        const dom = editor.view.nodeDOM(h.pos)
        if (dom instanceof HTMLElement && dom.getBoundingClientRect().top <= top) at = h.pos
      }
      setActive(at ?? headingsOf(editor)[0]?.pos ?? null)
    }
    read()
    el.addEventListener("scroll", read, { passive: true })
    return () => el.removeEventListener("scroll", read)
  }, [editor, scroller, headings])
  if (headings.length < 2) return null
  return (
    <div className="pointer-events-none absolute inset-y-0 end-0 hidden xl:block">
      <nav
        aria-label={l.outline}
        data-slot="page-editor-outline"
        className="group/rail pointer-events-auto sticky top-12 me-2 flex max-h-96 flex-col items-end gap-1 overflow-y-auto rounded-md p-2 focus-within:bg-popover focus-within:shadow-float focus-within:ring-1 focus-within:ring-border hover:bg-popover hover:shadow-float hover:ring-1 hover:ring-border"
      >
        {headings.map((h) => (
          <button
            key={h.pos}
            type="button"
            data-slot="page-editor-outline-link"
            aria-current={h.pos === active ? "location" : undefined}
            onClick={() => jumpTo(editor, h.pos)}
            className="group/tick flex min-h-6 w-full press items-center justify-end gap-2 rounded-2xs text-xs text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring aria-[current]:text-foreground"
          >
            <span
              className={cn(
                "sr-only max-w-56 truncate group-focus-within/rail:not-sr-only group-hover/rail:not-sr-only",
                levelIndent[h.level],
              )}
            >
              {h.text || "…"}
            </span>
            <span
              aria-hidden="true"
              className={cn(
                "h-0.5 shrink-0 rounded-xs bg-border group-aria-[current]/tick:bg-foreground",
                tickWidth[h.level],
              )}
            />
          </button>
        ))}
      </nav>
    </div>
  )
}
