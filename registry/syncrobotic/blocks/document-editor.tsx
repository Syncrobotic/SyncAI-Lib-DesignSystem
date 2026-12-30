// @syncrobotic/document-editor v0.85.0 · update: npx shadcn add @syncrobotic/document-editor --overwrite
"use client"

import * as React from "react"
import {
  EditorContent,
  Extension,
  useEditor,
  useEditorState,
  type Content,
  type Editor,
  type JSONContent,
} from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import { TaskItem, TaskList } from "@tiptap/extension-list"
import { CharacterCount, Placeholder } from "@tiptap/extensions"
import Highlight from "@tiptap/extension-highlight"
import TextAlign from "@tiptap/extension-text-align"
import Mention from "@tiptap/extension-mention"
import Suggestion, { type SuggestionOptions, type SuggestionProps } from "@tiptap/suggestion"
import {
  Bold,
  ChevronDown,
  Code,
  Copy,
  Ellipsis,
  Heading1,
  Heading2,
  Heading3,
  Highlighter,
  Italic,
  Keyboard,
  Link as LinkIcon,
  List,
  ListChecks,
  ListOrdered,
  Pilcrow,
  Quote,
  Redo2,
  SeparatorHorizontal,
  SquareCode,
  Strikethrough,
  TextAlignCenter,
  TextAlignEnd,
  TextAlignJustify,
  TextAlignStart,
  Trash2,
  Underline,
  Undo2,
  type LucideIcon,
} from "lucide-react"
import { createPortal } from "react-dom"
import { cn } from "@/lib/utils"
import { formatCount } from "@/registry/syncrobotic/lib/format-number"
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
import { Button } from "@/registry/syncrobotic/ui/button"
import { DataState, type DataStateError, type DataStateKind } from "@/registry/syncrobotic/ui/data-state"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/registry/syncrobotic/ui/dropdown-menu"
import { toast } from "@/registry/syncrobotic/ui/toast"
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
  /** The highlight menu: its button, each colour's name (by what it marks, not its hue), and taking it off. */
  highlight: string
  highlights: Record<DocumentHighlight, string>
  highlightNone: string
  /** The alignment menu. */
  align: string
  aligns: Record<DocumentAlign, string>
  /** The document menu at the end of the toolbar: edit or only view, copy it out, clear it. */
  documentMenu: string
  mode: string
  editing: string
  viewing: string
  copyHtml: string
  copyText: string
  copied: string
  clear: string
  clearTitle: string
  clearDescription: string
  cancel: string
  cleared: string
  undoClear: string
  /** The menu "/" opens: blocks to insert, and what it says when none match. */
  slashMenu: string
  slashEmpty: string
  /** The menu "@" opens, from your `mentions`. */
  mentionMenu: string
  mentionEmpty: string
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
    slash: string
    mention: string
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
  highlight: "Highlight",
  highlights: { mark: "Highlight", neutral: "Grey", success: "Done", warning: "Caution", danger: "Problem" },
  highlightNone: "No highlight",
  align: "Alignment",
  aligns: { left: "Align left", center: "Center", right: "Align right", justify: "Justify" },
  documentMenu: "Document options",
  mode: "Mode",
  editing: "Editing",
  viewing: "Viewing",
  copyHtml: "Copy as HTML",
  copyText: "Copy as text",
  copied: "Copied",
  clear: "Clear document",
  clearTitle: "Clear the document?",
  clearDescription: "Everything in it is removed. You can undo it right after.",
  cancel: "Cancel",
  cleared: "Document cleared",
  undoClear: "Undo",
  slashMenu: "Insert a block",
  slashEmpty: "No block matches",
  mentionMenu: "People",
  mentionEmpty: "No one matches",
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
    slash: "/ for a menu of blocks",
    mention: "@ to mention someone",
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

export const allowedLink = (url: string) => documentLinkHref(url) === url

/** A highlight's colour, kept in the document as this id (data-color), never as a colour: the theme draws it. */
export type DocumentHighlight = "mark" | "neutral" | "success" | "warning" | "danger"
const highlightIds: DocumentHighlight[] = ["mark", "neutral", "success", "warning", "danger"]
// The swatch in the menu and the mark on the page draw from the same tokens, in light and dark.
const highlightClass: Record<DocumentHighlight, string> = {
  mark: "bg-chart-1/20",
  neutral: "bg-neutral-subtle",
  success: "bg-success-subtle",
  warning: "bg-warning-subtle",
  danger: "bg-danger-subtle",
}

export type DocumentAlign = "left" | "center" | "right" | "justify"
const alignIcon: Record<DocumentAlign, LucideIcon> = {
  left: TextAlignStart,
  center: TextAlignCenter,
  right: TextAlignEnd,
  justify: TextAlignJustify,
}

/** Someone "@" can mention: kept in the document as their id and the name shown. */
export type DocumentEditorMention = { id: string; label: string; description?: string }

/** Highlight with the colour as an id: pasted inline colours fall back to the plain highlight. */
export const ColorHighlight = Highlight.extend({
  addAttributes() {
    return {
      color: {
        default: null,
        parseHTML: (el: HTMLElement) => {
          const c = el.getAttribute("data-color") as DocumentHighlight | null
          return c && highlightIds.includes(c) && c !== "mark" ? c : null
        },
        renderHTML: (a: { color?: string | null }) => (a.color ? { "data-color": a.color } : {}),
      },
    }
  },
}).configure({ multicolor: true })

type MenuItem = { id: string; label: string; description?: string; icon?: LucideIcon }
/** An open "/" or "@" menu (useEditorBridge gives it; SuggestionMenu draws it). */
export type SuggestionMenuState = Menu
type Menu = {
  kind: "slash" | "mention"
  items: MenuItem[]
  active: number
  /** Where the caret is now, measured each time it is asked: the menu follows it as the page scrolls. */
  rect: () => DOMRect | null
  /** The page that scrolls the text: the menu hides while the caret is scrolled out of it. */
  page: Element | null
  pick: (item: MenuItem) => void
}

// The editor's extensions are made once, outside React; each editor finds its component's latest labels, people search,
// "/" blocks and menu here.
type Bridge = {
  wording: DocumentEditorLabels
  mentions?: (query: string) => DocumentEditorMention[] | Promise<DocumentEditorMention[]>
  blocks?: SlashBlock[]
  show: (menu: Menu | null) => void
}
const bridges = new WeakMap<Editor, Bridge>()

/**
 * Connects an editor made with `slashCommand` and `mention` to its component: the labels, the people search and the "/"
 * blocks (the document editor's own when left out). Gives the open menu for SuggestionMenu, and points the page at its
 * active option for a screen reader.
 */
export function useEditorBridge(
  editor: Editor | null,
  wording: DocumentEditorLabels,
  mentions?: Bridge["mentions"],
  blocks?: SlashBlock[],
) {
  const [menu, setMenu] = React.useState<Menu | null>(null)
  React.useEffect(() => {
    if (editor) bridges.set(editor, { wording, mentions, blocks, show: setMenu })
  }, [editor, wording, mentions, blocks])
  const listId = React.useId()
  React.useEffect(() => {
    const dom = editor && !editor.isDestroyed ? editor.view.dom : null
    if (!dom) return
    if (menu?.items.length) {
      dom.setAttribute("aria-controls", listId)
      dom.setAttribute("aria-activedescendant", `${listId}-${menu.active}`)
    } else {
      dom.removeAttribute("aria-controls")
      dom.removeAttribute("aria-activedescendant")
    }
  }, [editor, menu, listId])
  return { menu, listId }
}

/** The menu a suggestion ("/", "@") opens: the editor's plugin drives it, React draws it. */
function suggestionRender(kind: Menu["kind"]) {
  return (): ReturnType<NonNullable<SuggestionOptions<MenuItem>["render"]>> => {
    let menu: Menu | null = null
    let show: Bridge["show"] | undefined
    const set = (next: Menu | null) => {
      menu = next
      show?.(next)
    }
    const open = (p: SuggestionProps<MenuItem>, active: number) => {
      show = bridges.get(p.editor)?.show
      set({
        kind,
        items: p.items,
        active,
        rect: () => p.clientRect?.() ?? null,
        page: p.decorationNode?.closest("[data-editor-page]") ?? null,
        pick: (item) => p.command(item),
      })
    }
    return {
      onStart: (p) => open(p, 0),
      // A new query is a new list: back to its first item.
      onUpdate: (p) => open(p, 0),
      onKeyDown: ({ event }) => {
        if (!menu?.items.length) return false
        const n = menu.items.length
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          set({ ...menu, active: (menu.active + (event.key === "ArrowDown" ? 1 : -1) + n) % n })
          return true
        }
        if (event.key === "Enter" || event.key === "Tab") {
          menu.pick(menu.items[menu.active]!)
          return true
        }
        return false
      },
      onExit: () => set(null),
    }
  }
}

/** A block "/" offers: its name, icon, the Markdown that makes it (as a hint) and how to make it. */
export type SlashBlock = MenuItem & { run: (e: Editor) => void }
type Block = SlashBlock

const markdownHint: Record<string, string> = {
  heading1: "#",
  heading2: "##",
  heading3: "###",
  bulletList: "-",
  orderedList: "1.",
  taskList: "[ ]",
  quote: ">",
  codeBlock: "```",
  divider: "---",
}

/** The document editor's "/" blocks: text, three headings, the lists, quote, code block and divider. */
export const slashBlocks = (l: DocumentEditorLabels): SlashBlock[] =>
  [
    {
      id: "paragraph",
      label: l.paragraph,
      icon: Pilcrow,
      run: (e: Editor) => void e.chain().focus().setParagraph().run(),
    },
    ...([1, 2, 3] as const).map((level) => ({
      id: `heading${level}`,
      label: l.heading(level),
      icon: [Heading1, Heading2, Heading3][level - 1]!,
      run: (e: Editor) => void e.chain().focus().setHeading({ level }).run(),
    })),
    ...blockTools(l).map((t) => ({ id: t.id, label: t.label, icon: t.icon, run: t.run })),
  ].map((b) => ({ ...b, description: markdownHint[b.id] }))

/** "/" at the start of a word: the blocks whose names hold what follows it. */
const SlashCommand = Extension.create<{
  suggestion: Omit<SuggestionOptions<MenuItem>, "editor">
}>({
  name: "slashCommand",
  addOptions: () => ({ suggestion: { char: "/" } }),
  addProseMirrorPlugins() {
    return [Suggestion({ editor: this.editor, ...this.options.suggestion })]
  },
})

/** The "/" menu, for an editor joined to its component by useEditorBridge. */
export const slashCommand = SlashCommand.configure({
  suggestion: {
    char: "/",
    allow: ({ editor: e }) => e.isEditable && !e.isActive("codeBlock"),
    items: ({ query, editor: e }) => {
      const bridge = bridges.get(e)
      const q = query.toLowerCase()
      // By the start of a word of its name ("he" finds the headings, not "Checklist").
      return (bridge?.blocks ?? slashBlocks(bridge?.wording ?? defaultDocumentEditorLabels)).filter((b) =>
        [b.id, ...b.label.split(/\s+/)].some((w) => w.toLowerCase().startsWith(q)),
      )
    },
    command: ({ editor: e, range, props }) => {
      e.chain().focus().deleteRange(range).run()
      ;(props as Block).run(e)
    },
    render: suggestionRender("slash"),
  },
})

/** "@" mentions from the people search given to useEditorBridge; without one, "@" is just a character. */
export const mention = Mention.configure({
  HTMLAttributes: { "data-slot": "document-editor-mention" },
  suggestion: {
    char: "@",
    allow: ({ editor: e }) => e.isEditable && !!bridges.get(e)?.mentions && !e.isActive("codeBlock"),
    items: async ({ query, editor: e }) =>
      ((await bridges.get(e)?.mentions?.(query)) ?? []).map((p) => ({
        id: p.id,
        label: p.label,
        description: p.description,
      })),
    command: ({ editor: e, range, props }) => {
      const p = props as unknown as MenuItem
      e.chain()
        .focus()
        .insertContentAt(range, [
          { type: "mention", attrs: { id: p.id, label: p.label } },
          { type: "text", text: " " },
        ])
        .run()
    },
    render: suggestionRender("mention") as never,
  },
})

/**
 * A rich text editor for notes, procedures and release notes: styles, marks, highlights, lists, links and alignment, Markdown and / blocks as you type, @ mentions, and word counts. It keeps the document as you type: start it from `defaultContent` and save what `onChange` gives you (debounce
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
  mentions,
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
  /**
   * Who "@" can mention, for what follows the @ (it may be empty): your people search, sync or async. Without it, "@"
   * is just a character.
   */
  mentions?: (query: string) => DocumentEditorMention[] | Promise<DocumentEditorMention[]>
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
  // Viewing: the reader's own choice from the document menu; readOnly: yours, which they cannot undo.
  const [viewing, setViewing] = React.useState(false)
  const locked = !!readOnly || viewing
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
      ColorHighlight,
      TextAlign.configure({ types: ["heading", "paragraph"], alignments: ["left", "center", "right", "justify"] }),
      Placeholder.configure({ placeholder }),
      CharacterCount,
      slashCommand,
      mention,
    ],
    content: defaultContent,
    editorProps: {
      attributes: {
        role: "textbox",
        "aria-multiline": "true",
        "aria-label": l.editor,
        "data-slot": "document-editor-content",
        // focus-ring: the page's box draws it (has-[…:focus-visible]), so the outline here is off.
        class: cn(documentProse, "outline-none"),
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
    if (editor && !editor.isDestroyed && editor.isEditable === locked) editor.setEditable(!locked, false)
  }, [editor, locked])
  const { menu, listId } = useEditorBridge(editor, l, mentions)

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
            <Toolbar
              editor={editor}
              disabled={locked}
              readOnly={!!readOnly}
              viewing={viewing}
              onViewing={setViewing}
              linkOpen={linkOpen}
              onLinkOpen={setLinkOpen}
              l={l}
            />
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
              data-editor-page=""
              // Locked, the page has nothing to focus inside it: the box takes Tab itself so the keyboard can scroll it.
              // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- axe's scrollable-region-focusable: a locked page is still read with the keyboard
              tabIndex={locked ? 0 : undefined}
              className="min-h-0 flex-1 overflow-y-auto overscroll-contain rounded-b-md focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring has-[[contenteditable]:focus-visible]:outline-2 has-[[contenteditable]:focus-visible]:-outline-offset-2 has-[[contenteditable]:focus-visible]:outline-ring"
            >
              <EditorContent editor={editor} />
            </div>
            <Footer editor={editor} status={status} mentions={!!mentions} l={l} />
            {menu && <SuggestionMenu menu={menu} id={listId} l={l} />}
          </>
        ) : (
          <EditorSkeleton />
        )}
      </DataState>
    </section>
  )
}

// The page's type, on the kit's scale: headings 24/20/18, body 16, lists, quotes and code as the Markdown component draws them.
export const documentProse = cn(
  "min-h-48 px-4 py-4 text-base break-words text-foreground [&>*+*]:mt-3",
  "[&_:is(h1,h2,h3)]:text-pretty [&_h1]:text-2xl [&_h1]:font-bold [&_h2]:text-xl [&_h2]:font-bold [&_h3]:text-lg [&_h3]:font-medium",
  "[&_li]:marker:text-muted-foreground [&_li_:is(ul,ol)]:mt-1 [&_li+li]:mt-1 [&_ol]:list-decimal [&_ol]:ps-6 [&_ul]:list-disc [&_ul]:ps-6",
  "[&_blockquote]:border-l-2 [&_blockquote]:border-border [&_blockquote]:ps-3 [&_blockquote]:text-muted-foreground",
  "[&_code]:rounded-2xs [&_code]:bg-muted [&_code]:px-1 [&_code]:font-mono [&_code]:text-sm",
  "[&_pre]:overflow-x-auto [&_pre]:rounded-sm [&_pre]:bg-muted [&_pre]:p-3 [&_pre]:font-mono [&_pre]:text-sm [&_pre_code]:bg-transparent [&_pre_code]:p-0",
  "[&_hr]:my-6 [&_hr]:border-border",
  "[&_a]:underline [&_a]:decoration-muted-foreground [&_a]:underline-offset-4",
  // A highlight keeps the text's own colour; the id picks the tint (highlightClass).
  "[&_mark]:rounded-2xs [&_mark]:bg-chart-1/20 [&_mark]:px-0.5 [&_mark]:text-foreground [&_mark[data-color=danger]]:bg-danger-subtle [&_mark[data-color=neutral]]:bg-neutral-subtle [&_mark[data-color=success]]:bg-success-subtle [&_mark[data-color=warning]]:bg-warning-subtle",
  "[&_[data-type=mention]]:rounded-2xs [&_[data-type=mention]]:bg-muted [&_[data-type=mention]]:px-1 [&_[data-type=mention]]:font-medium",
  // A checklist: no bullets, the box beside its text, ticked items muted.
  "[&_ul[data-type=taskList]]:list-none [&_ul[data-type=taskList]]:ps-0 [&_ul[data-type=taskList]>li]:flex [&_ul[data-type=taskList]>li]:items-start [&_ul[data-type=taskList]>li]:gap-2",
  "[&_li[data-checked=true]>div]:text-muted-foreground [&_li[data-checked=true]>div]:line-through [&_ul[data-type=taskList]>li>div]:min-w-0 [&_ul[data-type=taskList]>li>div]:flex-1",
  // The box: the native checkbox, unseen, is the 24 px target over the line; the label draws the kit's 20 px
  // Checkbox around it (focus-ring: on the drawn box while the input has focus). Tiptap's span is its spoken name.
  // On touch the rows are 44 px apart and the target is a 44 px square (--h-md) centred on the box, reaching into the
  // row's padding and the margin before the box, never over the text; the drawn box stays 20 px. With gloves (--h-md 48)
  // neighbouring targets overlap by 4 px: accepted, so the rows keep one spacing in every density.
  "any-pointer-coarse:[&_ul[data-type=taskList]>li]:py-2 any-pointer-coarse:[&_ul[data-type=taskList]>li>label>input]:inset-auto any-pointer-coarse:[&_ul[data-type=taskList]>li>label>input]:end-0 any-pointer-coarse:[&_ul[data-type=taskList]>li>label>input]:top-1/2 any-pointer-coarse:[&_ul[data-type=taskList]>li>label>input]:size-(--h-md) any-pointer-coarse:[&_ul[data-type=taskList]>li>label>input]:-translate-y-1/2",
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

export const markTools = (l: DocumentEditorLabels): Tool[] => [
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

export const blockTools = (l: DocumentEditorLabels): Tool[] => [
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

export function Keys({ keys }: { keys: string[] }) {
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
export const ToolButton = React.forwardRef<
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
export function onToolbarKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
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
  readOnly,
  viewing,
  onViewing,
  linkOpen,
  onLinkOpen,
  l,
}: {
  editor: Editor
  disabled: boolean
  readOnly: boolean
  viewing: boolean
  onViewing: (viewing: boolean) => void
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
      highlight: e.isActive("highlight")
        ? (e.getAttributes("highlight").color as DocumentHighlight | null) || "mark"
        : ("" as const),
      align: ((["center", "right", "justify"] as const).find((a) => e.isActive({ textAlign: a })) ??
        "left") as DocumentAlign,
      empty: e.isEmpty,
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
      <HighlightMenu editor={editor} value={s.highlight} disabled={disabled} l={l} />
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
      <Divider />
      <AlignMenu editor={editor} value={s.align} disabled={disabled} l={l} />
      <DocumentMenu editor={editor} readOnly={readOnly} viewing={viewing} onViewing={onViewing} empty={s.empty} l={l} />
    </div>
  )
}

export function HighlightMenu({
  editor,
  value,
  disabled,
  l,
}: {
  editor: Editor
  value: DocumentHighlight | ""
  disabled: boolean
  l: DocumentEditorLabels
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <ToolButton
          tool={{ label: l.highlight, icon: Highlighter, keys: ["mod", "Shift", "H"] }}
          pressed={!!value}
          disabled={disabled}
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" data-slot="document-editor-highlights">
        <DropdownMenuRadioGroup
          value={value}
          onValueChange={(v) => {
            // The plain highlight has no id: "" replaces another colour's.
            editor
              .chain()
              .focus()
              .setHighlight({ color: v === "mark" ? "" : v })
              .run()
          }}
        >
          {highlightIds.map((id) => (
            <DropdownMenuRadioItem key={id} value={id}>
              <span
                aria-hidden="true"
                className={cn("size-4 shrink-0 rounded-2xs ring-1 ring-border", highlightClass[id])}
              />
              {l.highlights[id]}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem disabled={!value} onSelect={() => editor.chain().focus().unsetHighlight().run()}>
          {l.highlightNone}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

const alignKeys: Record<DocumentAlign, string> = { left: "L", center: "E", right: "R", justify: "J" }

function AlignMenu({
  editor,
  value,
  disabled,
  l,
}: {
  editor: Editor
  value: DocumentAlign
  disabled: boolean
  l: DocumentEditorLabels
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <ToolButton tool={{ label: `${l.align}: ${l.aligns[value]}`, icon: alignIcon[value] }} disabled={disabled} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" data-slot="document-editor-aligns">
        <DropdownMenuRadioGroup value={value} onValueChange={(v) => editor.chain().focus().setTextAlign(v).run()}>
          {(Object.keys(alignIcon) as DocumentAlign[]).map((a) => {
            const Icon = alignIcon[a]
            return (
              <DropdownMenuRadioItem key={a} value={a}>
                <Icon aria-hidden="true" />
                {l.aligns[a]}
                <span className="ms-auto ps-4">
                  <Keys keys={["mod", "Shift", alignKeys[a]]} />
                </span>
              </DropdownMenuRadioItem>
            )
          })}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** Edit or only view, copy the document out, or clear it (behind a confirm, with Undo after). */
function DocumentMenu({
  editor,
  readOnly,
  viewing,
  onViewing,
  empty,
  l,
}: {
  editor: Editor
  readOnly: boolean
  viewing: boolean
  onViewing: (viewing: boolean) => void
  empty: boolean
  l: DocumentEditorLabels
}) {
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
    <>
      <DropdownMenu>
        {/* more-ok: one of the toolbar's own ToolButtons, so it matches its neighbours' size and look */}
        <DropdownMenuTrigger asChild>
          <ToolButton tool={{ label: l.documentMenu, icon: Ellipsis }} className="ms-auto" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" data-slot="document-editor-menu">
          <DropdownMenuLabel>{l.mode}</DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={readOnly || viewing ? "viewing" : "editing"}
            onValueChange={(v) => onViewing(v === "viewing")}
          >
            <DropdownMenuRadioItem value="editing" disabled={readOnly}>
              {l.editing}
            </DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="viewing" disabled={readOnly}>
              {l.viewing}
            </DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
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
          <DropdownMenuItem destructive disabled={readOnly || viewing || empty} onSelect={() => setConfirm(true)}>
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
            <AlertDialogAction destructive onClick={clear} data-slot="document-editor-clear">
              {l.clear}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}

/** The "/" or "@" menu, under the caret (over it near the bottom of the window). */
export function SuggestionMenu({ menu, id, l }: { menu: Menu; id: string; l: DocumentEditorLabels }) {
  const list = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    list.current?.querySelector(`#${CSS.escape(`${id}-${menu.active}`)}`)?.scrollIntoView({ block: "nearest" })
  }, [id, menu.active])
  // Any scroll (the page, the window, a scrolling parent) or resize places it again from the caret.
  const [, redraw] = React.useReducer((n: number) => n + 1, 0)
  React.useEffect(() => {
    window.addEventListener("scroll", redraw, { capture: true, passive: true })
    window.addEventListener("resize", redraw)
    return () => {
      window.removeEventListener("scroll", redraw, { capture: true })
      window.removeEventListener("resize", redraw)
    }
  }, [])
  const rect = menu.rect()
  if (!rect) return null
  const page = menu.page?.getBoundingClientRect()
  if (page && (rect.bottom < page.top || rect.top > page.bottom)) return null
  const below = rect.bottom + 296 < window.innerHeight
  return createPortal(
    <div
      ref={list}
      id={id}
      role="listbox"
      aria-label={menu.kind === "slash" ? l.slashMenu : l.mentionMenu}
      data-slot="document-editor-suggestions"
      style={{
        left: Math.max(8, Math.min(rect.left, window.innerWidth - 264)),
        top: below ? rect.bottom + 4 : rect.top - 4,
      }}
      className={cn(
        "fixed z-50 flex max-h-72 w-64 flex-col overflow-y-auto rounded-md bg-popover p-1 text-sm text-popover-foreground shadow-float ring-1 ring-border",
        !below && "-translate-y-full",
      )}
    >
      {menu.items.length ? (
        menu.items.map((item, i) => (
          // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/interactive-supports-focus -- focus stays on the page (aria-activedescendant); its arrow keys and Enter pick the option
          <div
            key={item.id}
            id={`${id}-${i}`}
            role="option"
            aria-selected={i === menu.active}
            // The editor keeps focus (and its caret) while the pointer picks.
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => menu.pick(item)}
            className="flex min-h-(--h-sm) cursor-pointer items-center gap-2 rounded-sm px-2 py-1 aria-selected:bg-accent aria-selected:text-accent-foreground"
          >
            {item.icon && <item.icon aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />}
            <span className="min-w-0 flex-1 truncate">{item.label}</span>
            {item.description && <span className="truncate text-xs text-muted-foreground">{item.description}</span>}
          </div>
        ))
      ) : (
        <p className="px-2 py-2 text-muted-foreground">{menu.kind === "slash" ? l.slashEmpty : l.mentionEmpty}</p>
      )}
    </div>,
    document.body,
  )
}

export function LinkPopover({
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

function Footer({
  editor,
  status,
  mentions,
  l,
}: {
  editor: Editor
  status?: React.ReactNode
  mentions: boolean
  l: DocumentEditorLabels
}) {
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
            <li className="flex items-center justify-between gap-4">
              {l.highlight}
              <Keys keys={["mod", "Shift", "H"]} />
            </li>
          </ul>
          <p className="mt-4 mb-2 font-medium">{l.markdownRules}</p>
          <ul className="flex flex-col gap-1 text-muted-foreground">
            {Object.entries(l.markdown)
              .filter(([k]) => mentions || k !== "mention")
              .map(([, rule]) => (
                <li key={rule}>{rule}</li>
              ))}
          </ul>
        </PopoverContent>
      </Popover>
    </div>
  )
}
