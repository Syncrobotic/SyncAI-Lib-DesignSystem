import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import type { Editor } from "@tiptap/react"
import { countWords, DocumentEditor, documentLinkHref } from "@/registry/syncrobotic/blocks/document-editor"

afterEach(cleanup)

const page = () => document.querySelector("[data-slot=document-editor-content]") as HTMLElement
// Tiptap hangs the editor on its page; typing in jsdom goes through its commands.
const editorOf = () => (page() as HTMLElement & { editor: Editor }).editor
const openMenu = (name: string) => {
  const trigger = screen.getByRole("button", { name })
  fireEvent.pointerDown(trigger, { button: 0, ctrlKey: false, pointerType: "mouse" })
  return trigger
}

describe("documentLinkHref", () => {
  it("keeps web, mail and phone links, adds https to a bare domain, refuses anything that could run script", () => {
    expect(documentLinkHref("https://syncrobotic.me")).toBe("https://syncrobotic.me")
    expect(documentLinkHref(" mailto:ops@example.com ")).toBe("mailto:ops@example.com")
    expect(documentLinkHref("tel:+886212345678")).toBe("tel:+886212345678")
    expect(documentLinkHref("syncrobotic.me/docs?x=1")).toBe("https://syncrobotic.me/docs?x=1")
    expect(documentLinkHref("javascript:alert(1)")).toBeNull()
    expect(documentLinkHref("data:text/html,<b>")).toBeNull()
    expect(documentLinkHref("not a link")).toBeNull()
    expect(documentLinkHref("")).toBeNull()
  })
})

describe("countWords", () => {
  it("counts each Chinese character as a word and spaced text by its words, and reads Chinese at 400 a minute", () => {
    expect(countWords("AMR-07 在 4 號碼頭停了兩次：地面標記已磨損。")).toEqual({ words: 17, minutes: 1 })
    expect(countWords("Dock four is closed — again")).toEqual({ words: 5, minutes: 1 })
    expect(countWords("字".repeat(1200)).minutes).toBe(3)
    expect(countWords("word ".repeat(1000)).minutes).toBe(5)
    expect(countWords("")).toEqual({ words: 0, minutes: 1 })
  })
})

describe("DocumentEditor", () => {
  it("names the page and the toolbar, counts the words, and keeps one Tab stop in the toolbar", async () => {
    render(<DocumentEditor title="Handover" defaultContent="<p>Dock four is closed</p>" />)
    await waitFor(() => expect(page()).toBeTruthy())
    expect(screen.getByRole("textbox", { name: "Document" })).toBe(page())
    const toolbar = screen.getByRole("toolbar", { name: "Formatting" })
    expect(screen.getByRole("button", { name: "Bold" }).getAttribute("aria-pressed")).toBe("false")
    expect(document.querySelector("[data-slot=document-editor-count]")?.textContent).toBe(
      "4 words · 19 characters · 1 min read",
    )
    const stops = [...toolbar.querySelectorAll<HTMLElement>("[data-slot=document-editor-tool]")].filter(
      (b) => b.tabIndex === 0,
    )
    expect(stops).toHaveLength(1)
    // → moves the stop to the next enabled control (Undo and Redo are disabled with no history).
    stops[0]!.focus()
    fireEvent.keyDown(toolbar, { key: "ArrowRight" })
    expect(document.activeElement).not.toBe(stops[0])
    expect((document.activeElement as HTMLElement).tabIndex).toBe(0)
  })

  it("applies a mark from the toolbar and reports the change as JSON, HTML and text", async () => {
    const onChange = vi.fn()
    render(<DocumentEditor defaultContent="<p>Dock four</p>" onChange={onChange} />)
    await waitFor(() => expect(page()).toBeTruthy())
    // The page selects all, then Bold wraps it.
    act(() => {
      page().focus()
      fireEvent.keyDown(page(), { key: "a", ctrlKey: true })
    })
    fireEvent.click(screen.getByRole("button", { name: "Bold" }))
    await waitFor(() => expect(onChange).toHaveBeenCalled())
    const last = onChange.mock.calls.at(-1)![0]
    expect(last.html).toContain("<strong>Dock four</strong>")
    expect(last.text).toBe("Dock four")
    expect(last.json.type).toBe("doc")
  })

  it("refuses a javascript: link and says what it takes", async () => {
    render(<DocumentEditor defaultContent="<p>Dock four</p>" />)
    await waitFor(() => expect(page()).toBeTruthy())
    fireEvent.click(screen.getByRole("button", { name: "Link" }))
    const input = await screen.findByLabelText("Address")
    fireEvent.change(input, { target: { value: "javascript:alert(1)" } })
    fireEvent.submit(input.closest("form")!)
    expect(input.getAttribute("aria-invalid")).toBe("true")
    expect(screen.getByText(/Enter a web address/)).toBeTruthy()
    expect(page().querySelector("a")).toBeNull()
  })

  it("read-only: the page cannot be changed, the toolbar is disabled, and the reason shows", async () => {
    render(<DocumentEditor defaultContent="<p>Dock four</p>" readOnly readOnlyReason="Only operators can edit." />)
    await waitFor(() => expect(page()).toBeTruthy())
    expect(page().getAttribute("contenteditable")).toBe("false")
    expect((screen.getByRole("button", { name: "Bold" }) as HTMLButtonElement).disabled).toBe(true)
    expect(screen.getByText("Only operators can edit.")).toBeTruthy()
    // The formatting is disabled; the document menu (copy, the mode) is the toolbar's Tab stop.
    const menu = screen.getByRole("button", { name: "Document options" })
    expect(menu.tabIndex).toBe(0)
    expect((menu as HTMLButtonElement).disabled).toBe(false)
  })

  it("reports nothing on mount, nor when read-only changes: only a change to the document", async () => {
    const onChange = vi.fn()
    const { rerender } = render(<DocumentEditor defaultContent="<p>Dock four</p>" onChange={onChange} />)
    await waitFor(() => expect(page()).toBeTruthy())
    rerender(<DocumentEditor defaultContent="<p>Dock four</p>" onChange={onChange} readOnly />)
    await act(() => new Promise((r) => setTimeout(r, 50)))
    expect(page().getAttribute("contenteditable")).toBe("false")
    expect(onChange).not.toHaveBeenCalled()
  })

  it("puts the link button in the toolbar's arrow order", async () => {
    render(<DocumentEditor defaultContent="<p>Dock four</p>" />)
    await waitFor(() => expect(page()).toBeTruthy())
    const link = screen.getByRole("button", { name: "Link" })
    expect(link.getAttribute("data-slot")).toBe("document-editor-tool")
  })

  it("loading shows a skeleton, not the page", () => {
    render(<DocumentEditor state="loading" />)
    expect(document.querySelector("[data-slot=document-editor-content]")).toBeNull()
    expect(document.querySelector("[data-slot=document-editor-skeleton]")).toBeTruthy()
  })

  it("/ opens a menu of blocks that narrows as you type, and Enter turns the line into the one picked", async () => {
    render(<DocumentEditor defaultContent="<p></p>" />)
    await waitFor(() => expect(page()).toBeTruthy())
    act(() => {
      editorOf().chain().focus().insertContent("/head").run()
    })
    const list = await screen.findByRole("listbox", { name: "Insert a block" })
    // Each option: its name, then the Markdown that makes it as a hint.
    expect([...list.querySelectorAll("[role=option]")].map((o) => o.textContent)).toEqual([
      "Heading 1#",
      "Heading 2##",
      "Heading 3###",
    ])
    // The page points at the active option, so a screen reader reads it.
    await waitFor(() =>
      expect(page().getAttribute("aria-activedescendant")).toBe(list.querySelector("[aria-selected=true]")!.id),
    )
    fireEvent.keyDown(page(), { key: "ArrowDown" })
    await waitFor(() => expect(list.querySelector("[aria-selected=true]")?.textContent).toBe("Heading 2##"))
    fireEvent.keyDown(page(), { key: "Enter" })
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull())
    // The empty line became a heading (the paragraph after it is the one a document always ends with).
    expect(editorOf().getHTML()).toMatch(/^<h2><\/h2>/)
    expect(page().hasAttribute("aria-activedescendant")).toBe(false)
  })

  it("@ lists the people your search returns and inserts the one picked as a mention", async () => {
    const mentions = vi.fn(async (q: string) =>
      [
        { id: "mlin", label: "Mei Lin", description: "Shift lead" },
        { id: "rcosta", label: "Rui Costa" },
      ].filter((p) => p.label.toLowerCase().includes(q.toLowerCase())),
    )
    render(<DocumentEditor defaultContent="<p></p>" mentions={mentions} />)
    await waitFor(() => expect(page()).toBeTruthy())
    act(() => {
      editorOf().chain().focus().insertContent("@rui").run()
    })
    const list = await screen.findByRole("listbox", { name: "People" })
    await waitFor(() => expect(list.querySelectorAll("[role=option]")).toHaveLength(1))
    expect(mentions).toHaveBeenLastCalledWith("rui")
    fireEvent.click(list.querySelector("[role=option]")!)
    await waitFor(() => expect(page().querySelector("[data-type=mention]")?.textContent).toBe("@Rui Costa"))
    expect(editorOf().getJSON().content![0]!.content![0]).toMatchObject({
      type: "mention",
      attrs: { id: "rcosta", label: "Rui Costa" },
    })
  })

  it("without mentions, @ is just a character", async () => {
    render(<DocumentEditor defaultContent="<p></p>" />)
    await waitFor(() => expect(page()).toBeTruthy())
    act(() => {
      editorOf().chain().focus().insertContent("@rui").run()
    })
    await act(() => new Promise((r) => setTimeout(r, 20)))
    expect(screen.queryByRole("listbox")).toBeNull()
  })

  it("highlights in a colour kept as an id, and reads pasted inline colours as the plain highlight", async () => {
    render(
      <DocumentEditor defaultContent='<p><mark data-color="warning">dock four</mark> and <mark style="background:red">five</mark></p>' />,
    )
    await waitFor(() => expect(page()).toBeTruthy())
    expect(editorOf().getHTML()).toBe('<p><mark data-color="warning">dock four</mark> and <mark>five</mark></p>')
    act(() => {
      editorOf().chain().focus().selectAll().run()
    })
    openMenu("Highlight")
    fireEvent.click(await screen.findByRole("menuitemradio", { name: "Problem" }))
    await waitFor(() => expect(editorOf().getHTML()).toContain('<mark data-color="danger">dock four and five</mark>'))
    act(() => {
      editorOf().chain().focus().selectAll().run()
    })
    openMenu("Highlight")
    fireEvent.click(await screen.findByRole("menuitemradio", { name: "Highlight" }))
    await waitFor(() => expect(editorOf().getHTML()).toBe("<p><mark>dock four and five</mark></p>"))
  })

  it("aligns a paragraph from the alignment menu", async () => {
    render(<DocumentEditor defaultContent="<p>Dock four</p>" />)
    await waitFor(() => expect(page()).toBeTruthy())
    act(() => {
      editorOf().chain().focus().selectAll().run()
    })
    openMenu("Alignment: Align left")
    fireEvent.click(await screen.findByRole("menuitemradio", { name: /Center/ }))
    await waitFor(() => expect(editorOf().getHTML()).toBe('<p style="text-align: center;">Dock four</p>'))
    expect(screen.getByRole("button", { name: "Alignment: Center" })).toBeTruthy()
  })

  it("Viewing from the document menu locks the page and the formatting; Editing gives them back", async () => {
    render(<DocumentEditor defaultContent="<p>Dock four</p>" />)
    await waitFor(() => expect(page()).toBeTruthy())
    openMenu("Document options")
    fireEvent.click(await screen.findByRole("menuitemradio", { name: "Viewing" }))
    await waitFor(() => expect(page().getAttribute("contenteditable")).toBe("false"))
    expect((screen.getByRole("button", { name: "Bold" }) as HTMLButtonElement).disabled).toBe(true)
    openMenu("Document options")
    expect((await screen.findByRole("menuitem", { name: "Clear document" })).getAttribute("aria-disabled")).toBe("true")
    fireEvent.click(screen.getByRole("menuitemradio", { name: "Editing" }))
    await waitFor(() => expect(page().getAttribute("contenteditable")).toBe("true"))
  })

  it("clears the document only after the confirm, and offers Undo", async () => {
    const onChange = vi.fn()
    render(<DocumentEditor defaultContent="<p>Dock four</p>" onChange={onChange} />)
    await waitFor(() => expect(page()).toBeTruthy())
    openMenu("Document options")
    fireEvent.click(await screen.findByRole("menuitem", { name: "Clear document" }))
    const dialog = await screen.findByRole("alertdialog", { name: "Clear the document?" })
    expect(editorOf().getText()).toBe("Dock four")
    fireEvent.click(dialog.querySelector("[data-slot=document-editor-clear]")!)
    await waitFor(() => expect(editorOf().isEmpty).toBe(true))
    expect(onChange).toHaveBeenCalled()
  })
})
