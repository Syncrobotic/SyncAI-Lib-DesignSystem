import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { countWords, DocumentEditor, documentLinkHref } from "@/registry/syncrobotic/blocks/document-editor"

afterEach(cleanup)

const page = () => document.querySelector("[data-slot=document-editor-content]") as HTMLElement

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
    // Every control is disabled, so the toolbar itself is the Tab stop that scrolls it.
    expect(screen.getByRole("toolbar").tabIndex).toBe(0)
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
})
