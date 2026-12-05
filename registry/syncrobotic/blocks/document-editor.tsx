// @syncrobotic/document-editor v0.74.0 · update: npx shadcn add @syncrobotic/document-editor --overwrite
"use client"

import * as React from "react"
import { EditorContent, useEditor, useEditorState, type Content, type Editor, type JSONContent } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import { TaskItem, TaskList } from "@tiptap/extension-list"
import { CharacterCount, Placeholder } from "@tiptap/extensions"
import {
  Bold,
  ChevronDown,
  Code,
  Italic,
  Keyboard,
  Link as LinkIcon,
  List,
  ListChecks,
  ListOrdered,
  Quote,
  Redo2,
  SeparatorHorizontal,
  SquareCode,
  Strikethrough,
  Underline,
  Undo2,
  type LucideIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { formatCount } from "@/registry/syncrobotic/lib/format-number"
import { Button } from "@/registry/syncrobotic/ui/button"
import { DataState, type DataStateError, type DataStateKind } from "@/registry/syncrobotic/ui/data-state"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/registry/syncrobotic/ui/dropdown-menu"
import { Input } from "@/registry/syncrobotic/ui/input"
import { Kbd, KbdGroup, useModKey } from "@/registry/syncrobotic/ui/kbd"
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/syncrobotic/ui/popover"
import { scrollFadeMask, useScrollEdges } from "@/registry/syncrobotic/ui/table"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/registry/syncrobotic/ui/tooltip"
import { Bone } from "@/registry/syncrobotic/shell/skeleton"

export type DocumentEditorLabels = {
  /** Names the writing area for assistive tech ("Document"). */
  editor: string
  /** Names the formatting toolbar. */
  toolbar: string
  undo: string
  redo: string
  /** The block-type menu's button name ("Text style"). */
  blockType: string
  paragraph: string
  heading: (level: 1 | 2 | 3) => string
  bold: string
  italic: string
  underline: string
  strike: string
  code: string
  link: string
  bulletList: string
  orderedList: string
  taskList: string
  quote: string
  codeBlock: string
  divider: string
  /** The link popover. */
  linkAddress: string
  linkApply: string
  linkRemove: string
  /** Under the address when it is not a web address, an email (mailto:) or a phone number (tel:). */
  linkInvalid: string
  words: (n: number) => string
  characters: (n: number) => string
  /** About how long it takes to read: 200 words a minute, 400 Chinese or Japanese characters. */
  readingTime: (minutes: number) => string
  shortcuts: string
  /** The shortcuts popover's second list: what typing at the start of a line does. */
  markdownRules: string
  markdown: {
    heading: string
    bulletList: string
    orderedList: string
    taskList: string
    quote: string
    codeBlock: string
  }
}

export const defaultDocumentEditorLabels: DocumentEditorLabels = {
  editor: "Document",
  toolbar: "Formatting",
  undo: "Undo",
  redo: "Redo",
  blockType: "Text style",
  paragraph: "Text",
  heading: (level) => `Heading ${level}`,
  bold: "Bold",
  italic: "Italic",
  underline: "Underline",
  strike: "Strikethrough",
  code: "Inline code",
  link: "Link",
  bulletList: "Bulleted list",
  orderedList: "Numbered list",
  taskList: "Checklist",
  quote: "Quote",
  codeBlock: "Code block",
  divider: "Divider",
  linkAddress: "Address",
  linkApply: "Apply",
  linkRemove: "Remove link",
  linkInvalid: "Enter a web address, an email (mailto:) or a phone number (tel:).",
  words: (n) => `${formatCount(n)} ${n === 1 ? "word" : "words"}`,
  characters: (n) => `${formatCount(n)} ${n === 1 ? "character" : "characters"}`,
  readingTime: (m) => `${m} min read`,
  shortcuts: "Keyboard shortcuts",
  markdownRules: "At the start of a line",
  markdown: {
    heading: "# and Space for a heading (## and ### for smaller ones)",
    bulletList: "- and Space for a bulleted list",
    orderedList: "1. and Space for a numbered list",
    taskList: "[ ] and Space for a checklist",
    quote: "> and Space for a quote",
    codeBlock: "``` for a code block",
  },
}

/** What the document is now, on every change: save the JSON (it round-trips), show or send the HTML, count the text. */
export type DocumentEditorChange = { json: JSONContent; html: string; text: string }

const ideographs = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/gu

/**
 * Words as a word processor counts them: each Chinese or Japanese character is one, other text splits at spaces. Reading
 * time at 200 words a minute, or 400 characters for Chinese and Japanese; at least a minute.
 */
export function countWords(text: string) {
  const cjk = text.match(ideographs)?.length ?? 0
  const spaced = text
    .replace(ideographs, " ")
    .split(/\s+/)
    .filter((w) => /[\p{L}\p{N}]/u.test(w)).length
  return { words: cjk + spaced, minutes: Math.max(1, Math.round(spaced / 200 + cjk / 400)) }
}

/**
 * A web address, an email or a phone number as a link's href, or null. A bare domain ("syncrobotic.me/docs") becomes
 * https; anything else (javascript:, data:) is refused, so a link can never run script.
 */
export function documentLinkHref(input: string): string | null {
  const v = input.trim()
  if (!v) return null
  if (/^(https?:\/\/|mailto:|tel:)\S+$/i.test(v)) return v
  if (/^[\w-]+(\.[\w-]+)+(:\d+)?([/?#]\S*)?$/i.test(v)) return `https://${v}`
  return null
}

const allowedLink = (url: string) => documentLinkHref(url) === url

/**
 * A rich text editor for notes, procedures and release notes: a toolbar of styles, marks, lists, quote, code and links, Markdown as you type, and a footer with word counts and shortcuts. It keeps the document as you type: start it from `defaultContent` and save what `onChange` gives you (debounce
 * the save).
 */
export function DocumentEditor({
  defaultContent,
  onChange,
  title,
  actions,
  status,
  placeholder = "Start writing…",
  readOnly,
  readOnlyReason,
  state = "ready",
  error,
  onRetry,
  labels,
  className,
}: {
  /** The document it opens with: HTML or Tiptap JSON (what `onChange` gave you before). Read once, on mount. */
  defaultContent?: Content
  /** Every change, as JSON, HTML and plain text. */
  onChange?: (change: DocumentEditorChange) => void
  /** The document's name in the head row (text or your own InlineEdit). Without it, no head row. */
  title?: React.ReactNode
  /** Small controls at the right of the head row (a Share button, a ⋯ menu). */
  actions?: React.ReactNode
  /** Your save state in the footer ("Saved 2 min ago" as a FreshnessStamp, an InlineStatus). */
  status?: React.ReactNode
  /** Shown muted in an empty document. */
  placeholder?: string
  /** Shows the document without the means to change it: the toolbar stays, disabled, with `readOnlyReason` under it. */
  readOnly?: boolean
  /** Why it cannot be changed ("Only the dataset's owners can edit its notes."). */
  readOnlyReason?: string
  /** Loading the document: a skeleton; an error or no access in its place. */
  state?: Extract<DataStateKind, "loading" | "error" | "forbidden" | "ready">
  error?: DataStateError | null
  onRetry?: () => void
  /** The words it shows and says, to translate them (documentEditorLabels in labels-zh-tw). */
  labels?: Partial<DocumentEditorLabels>
  /** Give it a height (`h-128`) and the page scrolls inside it under the toolbar; without one it grows with the text. */
  className?: string
}) {
  const l = { ...defaultDocumentEditorLabels, ...labels }
  const [linkOpen, setLinkOpen] = React.useState(false)
  // The callback the editor calls is fixed when it is made; this keeps the latest one.
  const changed = React.useRef(onChange)
  React.useEffect(() => {
    changed.current = onChange
  })
  const editor = useEditor({
    // Rendered on the client only, so the server's HTML never disagrees with ProseMirror's.
    immediatelyRender: false,
    editable: !readOnly,
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
        link: { openOnClick: false, autolink: true, defaultProtocol: "https", isAllowedUri: allowedLink },
      }),
      TaskList,
      TaskItem.configure({ nested: true }),
      Placeholder.configure({ placeholder }),
      CharacterCount,
    ],
    content: defaultContent,
    editorProps: {
      attributes: {
        role: "textbox",
        "aria-multiline": "true",
        "aria-label": l.editor,
        "data-slot": "document-editor-content",
        // focus-ring: the page's box draws it (has-[…:focus-visible]), so the outline here is off.
        class: cn(prose, "outline-none"),
      },
      handleKeyDown: (_view, e) => {
        // ⌘K / Ctrl+K: the link popover, from the selection.
        if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === "k") {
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
    // Without emitting an update: changing what may be edited changes nothing in the document.
    if (editor && !editor.isDestroyed && editor.isEditable === !!readOnly) editor.setEditable(!readOnly, false)
  }, [editor, readOnly])

  return (
    <section
      data-slot="document-editor"
      aria-label={typeof title === "string" ? title : undefined}
      className={cn("flex min-w-0 flex-col rounded-md bg-card ring-1 ring-border", className)}
    >
      {(title || actions) && (
        <div
          data-slot="document-editor-header"
          className="flex h-(--h-row) shrink-0 items-center gap-2 border-b border-border px-4"
        >
          <div className="min-w-0 flex-1 truncate text-sm font-medium">{title}</div>
          {actions && <div className="flex shrink-0 items-center gap-1">{actions}</div>}
        </div>
      )}
      <DataState
        state={state}
        error={error}
        onRetry={onRetry}
        skeleton={<EditorSkeleton />}
        className="min-h-0 flex-1 gap-0 data-[state=loading]:gap-3 data-[state=loading]:p-4"
      >
        {editor ? (
          <>
            <Toolbar editor={editor} disabled={!!readOnly} linkOpen={linkOpen} onLinkOpen={setLinkOpen} l={l} />
            {readOnly && readOnlyReason && (
              <p
                data-slot="document-editor-reason"
                className="border-b border-border px-4 py-2 text-sm text-muted-foreground"
              >
                {readOnlyReason}
              </p>
            )}
            <div
              data-slot="document-editor-page"
              className="min-h-0 flex-1 overflow-y-auto overscroll-contain rounded-b-md has-[[contenteditable]:focus-visible]:outline-2 has-[[contenteditable]:focus-visible]:-outline-offset-2 has-[[contenteditable]:focus-visible]:outline-ring"
            >
              <EditorContent editor={editor} />
            </div>
            <Footer editor={editor} status={status} l={l} />
          </>
        ) : (
          <EditorSkeleton />
        )}
      </DataState>
    </section>
  )
}

// The page's type, on the kit's scale: headings 24/20/18, body 16, lists, quotes and code as the Markdown component draws them.
const prose = cn(
  "min-h-48 px-4 py-4 text-base break-words text-foreground [&>*+*]:mt-3",
  "[&_:is(h1,h2,h3)]:text-pretty [&_h1]:text-2xl [&_h1]:font-bold [&_h2]:text-xl [&_h2]:font-bold [&_h3]:text-lg [&_h3]:font-medium",
  "[&_li]:marker:text-muted-foreground [&_li_:is(ul,ol)]:mt-1 [&_li+li]:mt-1 [&_ol]:list-decimal [&_ol]:ps-6 [&_ul]:list-disc [&_ul]:ps-6",
  "[&_blockquote]:border-l-2 [&_blockquote]:border-border [&_blockquote]:ps-3 [&_blockquote]:text-muted-foreground",
  "[&_code]:rounded-2xs [&_code]:bg-muted [&_code]:px-1 [&_code]:font-mono [&_code]:text-sm",
  "[&_pre]:overflow-x-auto [&_pre]:rounded-sm [&_pre]:bg-muted [&_pre]:p-3 [&_pre]:font-mono [&_pre]:text-sm [&_pre_code]:bg-transparent [&_pre_code]:p-0",
  "[&_hr]:my-6 [&_hr]:border-border",
  "[&_a]:underline [&_a]:decoration-muted-foreground [&_a]:underline-offset-4",
  // A checklist: no bullets, the box beside its text, ticked items muted.
  "[&_ul[data-type=taskList]]:list-none [&_ul[data-type=taskList]]:ps-0 [&_ul[data-type=taskList]>li]:flex [&_ul[data-type=taskList]>li]:items-start [&_ul[data-type=taskList]>li]:gap-2",
  "[&_li[data-checked=true]>div]:text-muted-foreground [&_li[data-checked=true]>div]:line-through [&_ul[data-type=taskList]>li>div]:min-w-0 [&_ul[data-type=taskList]>li>div]:flex-1",
  // The box: the native checkbox, unseen, is the 24 px target over the line; the label draws the kit's 20 px
  // Checkbox around it (focus-ring: on the drawn box while the input has focus). Tiptap's span is its spoken name.
  "[&_ul[data-type=taskList]>li>label]:relative [&_ul[data-type=taskList]>li>label]:flex [&_ul[data-type=taskList]>li>label]:size-6 [&_ul[data-type=taskList]>li>label]:shrink-0 [&_ul[data-type=taskList]>li>label]:items-center [&_ul[data-type=taskList]>li>label]:justify-center",
  "[&_ul[data-type=taskList]>li>label>input]:absolute [&_ul[data-type=taskList]>li>label>input]:inset-0 [&_ul[data-type=taskList]>li>label>input]:z-1 [&_ul[data-type=taskList]>li>label>input]:m-0 [&_ul[data-type=taskList]>li>label>input]:size-full [&_ul[data-type=taskList]>li>label>input]:cursor-pointer [&_ul[data-type=taskList]>li>label>input]:opacity-0 [&_ul[data-type=taskList]>li>label>input:disabled]:cursor-not-allowed",
  "[&_ul[data-type=taskList]>li>label]:before:size-5 [&_ul[data-type=taskList]>li>label]:before:rounded-2xs [&_ul[data-type=taskList]>li>label]:before:bg-card [&_ul[data-type=taskList]>li>label]:before:ring-1 [&_ul[data-type=taskList]>li>label]:before:ring-input [&_ul[data-type=taskList]>li>label]:before:content-[''] [&_ul[data-type=taskList]>li>label]:before:ring-inset",
  "[&_ul[data-type=taskList]>li[data-checked=true]>label]:before:bg-primary [&_ul[data-type=taskList]>li[data-checked=true]>label]:before:ring-primary",
  "[&_ul[data-type=taskList]>li[data-checked=true]>label]:after:absolute [&_ul[data-type=taskList]>li[data-checked=true]>label]:after:top-1/2 [&_ul[data-type=taskList]>li[data-checked=true]>label]:after:left-1/2 [&_ul[data-type=taskList]>li[data-checked=true]>label]:after:h-2.5 [&_ul[data-type=taskList]>li[data-checked=true]>label]:after:w-1.5 [&_ul[data-type=taskList]>li[data-checked=true]>label]:after:-translate-x-1/2 [&_ul[data-type=taskList]>li[data-checked=true]>label]:after:-translate-y-2/3 [&_ul[data-type=taskList]>li[data-checked=true]>label]:after:rotate-45 [&_ul[data-type=taskList]>li[data-checked=true]>label]:after:border-r-2 [&_ul[data-type=taskList]>li[data-checked=true]>label]:after:border-b-2 [&_ul[data-type=taskList]>li[data-checked=true]>label]:after:border-primary-foreground [&_ul[data-type=taskList]>li[data-checked=true]>label]:after:content-['']",
  "[&_ul[data-type=taskList]>li>label]:has-[input:focus-visible]:before:outline-2 [&_ul[data-type=taskList]>li>label]:has-[input:focus-visible]:before:outline-offset-2 [&_ul[data-type=taskList]>li>label]:has-[input:focus-visible]:before:outline-ring",
  "[&_ul[data-type=taskList]>li[data-checked=true]>label]:has-[input:disabled]:before:bg-muted-foreground [&_ul[data-type=taskList]>li[data-checked=true]>label]:has-[input:disabled]:before:ring-muted-foreground",
  // The placeholder, in an empty document's first line.
  "[&_.is-editor-empty:first-child]:before:pointer-events-none [&_.is-editor-empty:first-child]:before:float-left [&_.is-editor-empty:first-child]:before:h-0 [&_.is-editor-empty:first-child]:before:text-muted-foreground [&_.is-editor-empty:first-child]:before:content-[attr(data-placeholder)]",
)

function EditorSkeleton() {
  return (
    <div data-slot="document-editor-skeleton" className="flex flex-col gap-3">
      <Bone className="h-(--h-sm) w-2/3" />
      <Bone className="h-4 w-full" />
      <Bone className="h-4 w-11/12" />
      <Bone className="h-4 w-3/4" />
    </div>
  )
}

type Tool = {
  id: string
  label: string
  icon: LucideIcon
  keys?: string[]
  active?: (e: Editor) => boolean
  run: (e: Editor) => void
  can?: (e: Editor) => boolean
}

const markTools = (l: DocumentEditorLabels): Tool[] => [
  {
    id: "bold",
    label: l.bold,
    icon: Bold,
    keys: ["mod", "B"],
    active: (e) => e.isActive("bold"),
    run: (e) => e.chain().focus().toggleBold().run(),
  },
  {
    id: "italic",
    label: l.italic,
    icon: Italic,
    keys: ["mod", "I"],
    active: (e) => e.isActive("italic"),
    run: (e) => e.chain().focus().toggleItalic().run(),
  },
  {
    id: "underline",
    label: l.underline,
    icon: Underline,
    keys: ["mod", "U"],
    active: (e) => e.isActive("underline"),
    run: (e) => e.chain().focus().toggleUnderline().run(),
  },
  {
    id: "strike",
    label: l.strike,
    icon: Strikethrough,
    keys: ["mod", "Shift", "S"],
    active: (e) => e.isActive("strike"),
    run: (e) => e.chain().focus().toggleStrike().run(),
  },
  {
    id: "code",
    label: l.code,
    icon: Code,
    keys: ["mod", "E"],
    active: (e) => e.isActive("code"),
    run: (e) => e.chain().focus().toggleCode().run(),
  },
]

const blockTools = (l: DocumentEditorLabels): Tool[] => [
  {
    id: "bulletList",
    label: l.bulletList,
    icon: List,
    keys: ["mod", "Shift", "8"],
    active: (e) => e.isActive("bulletList"),
    run: (e) => e.chain().focus().toggleBulletList().run(),
  },
  {
    id: "orderedList",
    label: l.orderedList,
    icon: ListOrdered,
    keys: ["mod", "Shift", "7"],
    active: (e) => e.isActive("orderedList"),
    run: (e) => e.chain().focus().toggleOrderedList().run(),
  },
  {
    id: "taskList",
    label: l.taskList,
    icon: ListChecks,
    keys: ["mod", "Shift", "9"],
    active: (e) => e.isActive("taskList"),
    run: (e) => e.chain().focus().toggleTaskList().run(),
  },
  {
    id: "quote",
    label: l.quote,
    icon: Quote,
    keys: ["mod", "Shift", "B"],
    active: (e) => e.isActive("blockquote"),
    run: (e) => e.chain().focus().toggleBlockquote().run(),
  },
  {
    id: "codeBlock",
    label: l.codeBlock,
    icon: SquareCode,
    keys: ["mod", "Alt", "C"],
    active: (e) => e.isActive("codeBlock"),
    run: (e) => e.chain().focus().toggleCodeBlock().run(),
  },
  {
    id: "divider",
    label: l.divider,
    icon: SeparatorHorizontal,
    run: (e) => e.chain().focus().setHorizontalRule().run(),
  },
]

function Keys({ keys }: { keys: string[] }) {
  const mod = useModKey()
  return (
    <KbdGroup>
      {keys.map((k) => (
        <Kbd key={k}>{k === "mod" ? mod : k}</Kbd>
      ))}
    </KbdGroup>
  )
}

// aria-keyshortcuts takes Meta or Control, never the ⌘ symbol.
const ariaKeys = (keys: string[] | undefined, mod: string) =>
  keys?.map((k) => (k === "mod" ? (mod === "⌘" ? "Meta" : "Control") : k)).join("+")

/** One button of the toolbar: an icon named by its label, its keys in the tooltip, pressed while its style applies. */
const ToolButton = React.forwardRef<
  HTMLButtonElement,
  React.ComponentProps<typeof Button> & { tool: Pick<Tool, "label" | "icon" | "keys">; pressed?: boolean }
>(function ToolButton({ tool, pressed, className, ...props }, ref) {
  const mod = useModKey()
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          ref={ref}
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={tool.label}
          aria-pressed={pressed}
          aria-keyshortcuts={ariaKeys(tool.keys, mod)}
          // Pressed reads as a selected segment: inverted, as the kit's Toggle.
          className={cn("aria-pressed:bg-primary aria-pressed:text-primary-foreground", className)}
          {...props}
          // After the props: a PopoverTrigger around it passes its own data-slot, and the roving Tab stop needs this one.
          data-slot="document-editor-tool"
        >
          <tool.icon aria-hidden="true" />
        </Button>
      </TooltipTrigger>
      <TooltipContent side="bottom" aria-hidden="true" className="flex items-center gap-2">
        {tool.label}
        {tool.keys && <Keys keys={tool.keys} />}
      </TooltipContent>
    </Tooltip>
  )
})

function Divider() {
  return <span aria-hidden="true" className="mx-1 h-5 w-px shrink-0 bg-border" />
}

// The toolbar is one Tab stop: ← → (and Home, End) move between its controls, as WAI-ARIA's toolbar pattern says.
function onToolbarKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
  if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return
  const items = [...e.currentTarget.querySelectorAll<HTMLElement>("[data-slot=document-editor-tool]:not(:disabled)")]
  const at = items.indexOf(document.activeElement as HTMLElement)
  if (at < 0) return
  e.preventDefault()
  const rtl = getComputedStyle(e.currentTarget).direction === "rtl"
  const step = (e.key === "ArrowRight") !== rtl ? 1 : -1
  const next = e.key === "Home" ? 0 : e.key === "End" ? items.length - 1 : (at + step + items.length) % items.length
  items[next]?.focus()
}

const tools = (bar: HTMLElement | null) => [
  ...(bar?.querySelectorAll<HTMLButtonElement>("[data-slot=document-editor-tool]") ?? []),
]

function Toolbar({
  editor,
  disabled,
  linkOpen,
  onLinkOpen,
  l,
}: {
  editor: Editor
  disabled: boolean
  linkOpen: boolean
  onLinkOpen: (open: boolean) => void
  l: DocumentEditorLabels
}) {
  const marks = markTools(l)
  const blocks = blockTools(l)
  // Only what the toolbar shows, so a keystroke that changes none of it does not draw it again.
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
      level: ([1, 2, 3] as const).find((n) => e.isActive("heading", { level: n })) ?? 0,
      on: Object.fromEntries([...marks, ...blocks].map((t) => [t.id, t.active?.(e) ?? false])),
      link: e.isActive("link"),
      href: (e.getAttributes("link").href as string | undefined) ?? "",
    }),
  })
  const scroller = React.useRef<HTMLDivElement>(null)
  const edges = useScrollEdges(scroller)
  // One control holds the toolbar's Tab stop: the last one focused, or the first that is enabled.
  const stop = React.useRef<HTMLButtonElement | null>(null)
  const holdStop = () => {
    const all = tools(scroller.current)
    if (!stop.current || stop.current.disabled || !all.includes(stop.current))
      stop.current = all.find((b) => !b.disabled) ?? null
    for (const b of all) b.tabIndex = b === stop.current ? 0 : -1
  }
  React.useLayoutEffect(holdStop)
  const style = s.level ? l.heading(s.level as 1 | 2 | 3) : l.paragraph
  return (
    // Narrow, it scrolls sideways behind a fade instead of wrapping onto a second row.
    <div
      ref={scroller}
      role="toolbar"
      aria-label={l.toolbar}
      aria-orientation="horizontal"
      data-slot="document-editor-toolbar"
      // Read-only, its controls are disabled: the toolbar itself takes focus, so a keyboard can still scroll it.
      tabIndex={disabled ? 0 : undefined}
      onKeyDown={onToolbarKeyDown}
      onFocus={(e) => {
        const tool = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-slot=document-editor-tool]")
        if (tool) {
          stop.current = tool
          holdStop()
        }
      }}
      style={scrollFadeMask(edges)}
      className="sticky top-0 z-1 flex shrink-0 [scrollbar-width:none] items-center gap-0.5 overflow-x-auto border-b border-border bg-card px-2 py-1 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      <ToolButton
        tool={{ label: l.undo, icon: Undo2, keys: ["mod", "Z"] }}
        disabled={disabled || !s.canUndo}
        onClick={() => editor.chain().focus().undo().run()}
      />
      <ToolButton
        tool={{ label: l.redo, icon: Redo2, keys: ["mod", "Shift", "Z"] }}
        disabled={disabled || !s.canRedo}
        onClick={() => editor.chain().focus().redo().run()}
      />
      <Divider />
      <DropdownMenu>
        <Tooltip>
          <TooltipTrigger asChild>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                data-slot="document-editor-tool"
                aria-label={`${l.blockType}: ${style}`}
                disabled={disabled}
                className="w-32 shrink-0 justify-between px-2 font-normal"
              >
                <span className="truncate">{style}</span>
                <ChevronDown aria-hidden="true" className="text-muted-foreground" />
              </Button>
            </DropdownMenuTrigger>
          </TooltipTrigger>
          <TooltipContent side="bottom" aria-hidden="true">
            {l.blockType}
          </TooltipContent>
        </Tooltip>
        <DropdownMenuContent align="start">
          <DropdownMenuRadioGroup
            value={String(s.level)}
            onValueChange={(v) => {
              const n = Number(v)
              if (n === 1 || n === 2 || n === 3) editor.chain().focus().setHeading({ level: n }).run()
              else editor.chain().focus().setParagraph().run()
            }}
          >
            <DropdownMenuRadioItem value="0">{l.paragraph}</DropdownMenuRadioItem>
            {([1, 2, 3] as const).map((n) => (
              <DropdownMenuRadioItem key={n} value={String(n)}>
                {l.heading(n)}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <Divider />
      {marks.map((t) => (
        <ToolButton key={t.id} tool={t} pressed={s.on[t.id]} disabled={disabled} onClick={() => t.run(editor)} />
      ))}
      <LinkPopover
        editor={editor}
        open={linkOpen}
        onOpenChange={onLinkOpen}
        active={s.link}
        href={s.href}
        disabled={disabled}
        l={l}
      />
      <Divider />
      {blocks.map((t) => (
        <ToolButton
          key={t.id}
          tool={t}
          pressed={t.active ? s.on[t.id] : undefined}
          disabled={disabled}
          onClick={() => t.run(editor)}
        />
      ))}
    </div>
  )
}

function LinkPopover({
  editor,
  open,
  onOpenChange,
  active,
  href,
  disabled,
  l,
}: {
  editor: Editor
  open: boolean
  onOpenChange: (open: boolean) => void
  active: boolean
  href: string
  disabled: boolean
  l: DocumentEditorLabels
}) {
  const [value, setValue] = React.useState(href)
  const [invalid, setInvalid] = React.useState(false)
  const id = React.useId()
  // Each time it opens (the button or ⌘K from the page) it starts from the link under the caret; while open, the
  // address being typed is not reset by the caret.
  const [wasOpen, setWasOpen] = React.useState(open)
  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) {
      setValue(href)
      setInvalid(false)
    }
  }
  const apply = (e: React.FormEvent) => {
    e.preventDefault()
    const next = documentLinkHref(value)
    if (!next) return setInvalid(true)
    editor.chain().focus().extendMarkRange("link").setLink({ href: next }).run()
    onOpenChange(false)
  }
  const remove = () => {
    editor.chain().focus().extendMarkRange("link").unsetLink().run()
    onOpenChange(false)
  }
  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        <ToolButton tool={{ label: l.link, icon: LinkIcon, keys: ["mod", "K"] }} pressed={active} disabled={disabled} />
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80">
        <form onSubmit={apply} className="flex flex-col gap-2" data-slot="document-editor-link-form">
          <label htmlFor={id} className="text-sm font-medium">
            {l.linkAddress}
          </label>
          <div className="flex gap-2">
            <Input
              id={id}
              value={value}
              onChange={(e) => {
                setValue(e.target.value)
                setInvalid(false)
              }}
              placeholder="https://"
              inputMode="url"
              autoComplete="url"
              aria-invalid={invalid || undefined}
              aria-describedby={invalid ? `${id}-error` : undefined}
              data-slot="document-editor-link-input"
            />
            <Button type="submit" data-slot="document-editor-link-apply">
              {l.linkApply}
            </Button>
          </div>
          {invalid && (
            <p id={`${id}-error`} className="text-sm text-danger">
              {l.linkInvalid}
            </p>
          )}
          {active && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={remove}
              className="self-start"
              data-slot="document-editor-link-remove"
            >
              {l.linkRemove}
            </Button>
          )}
        </form>
      </PopoverContent>
    </Popover>
  )
}

function Footer({ editor, status, l }: { editor: Editor; status?: React.ReactNode; l: DocumentEditorLabels }) {
  const { words, minutes, characters } = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      ...countWords(e.getText()),
      characters: e.storage.characterCount.characters() as number,
    }),
  })
  const shortcuts = [...markTools(l), ...blockTools(l)].filter((t) => t.keys)
  return (
    <div
      data-slot="document-editor-footer"
      className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-1 border-t border-border px-4 py-1 text-xs text-muted-foreground"
    >
      <span data-slot="document-editor-count">
        {l.words(words)} · {l.characters(characters)} · {l.readingTime(minutes)}
      </span>
      {status && <span className="flex items-center">{status}</span>}
      <Popover>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            data-slot="document-editor-shortcuts"
            className="ms-auto px-2 text-xs font-normal text-muted-foreground"
          >
            <Keyboard aria-hidden="true" />
            {l.shortcuts}
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-80 text-sm">
          <ul className="flex flex-col gap-2">
            {shortcuts.map((t) => (
              <li key={t.id} className="flex items-center justify-between gap-4">
                {t.label}
                <Keys keys={t.keys!} />
              </li>
            ))}
            <li className="flex items-center justify-between gap-4">
              {l.link}
              <Keys keys={["mod", "K"]} />
            </li>
          </ul>
          <p className="mt-4 mb-2 font-medium">{l.markdownRules}</p>
          <ul className="flex flex-col gap-1 text-muted-foreground">
            {Object.values(l.markdown).map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
        </PopoverContent>
      </Popover>
    </div>
  )
}
