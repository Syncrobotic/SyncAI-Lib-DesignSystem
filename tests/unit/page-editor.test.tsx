import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import type { Editor } from "@tiptap/react"
import { PageEditor } from "@/registry/syncrobotic/blocks/page-editor"

afterEach(cleanup)

const page = () => document.querySelector("[data-slot=page-editor-content]") as HTMLElement
const editorOf = () => (page() as HTMLElement & { editor: Editor }).editor
const openMenu = (name: string) =>
  fireEvent.pointerDown(screen.getByRole("button", { name }), { button: 0, ctrlKey: false, pointerType: "mouse" })

describe("PageEditor", () => {
  it("names the page in its head row, with context and status", async () => {
    render(<PageEditor title="Runbook" context="Warehouse B" status="Saved" defaultContent="<p>Dock four</p>" />)
    await waitFor(() => expect(page()).toBeTruthy())
    expect(screen.getByRole("textbox", { name: "Page" })).toBe(page())
    expect(document.querySelector("[data-slot=page-editor-header]")?.textContent).toContain("Warehouse B·Saved")
  })

  it("/ adds Table and Contents to the document editor's blocks; Contents lists the page's headings", async () => {
    render(<PageEditor title="Runbook" defaultContent="<h2>First</h2><h3>Then</h3><p></p>" />)
    await waitFor(() => expect(page()).toBeTruthy())
    act(() => {
      editorOf().chain().focus("end").insertContent("/").run()
    })
    const list = await screen.findByRole("listbox", { name: "Insert a block" })
    const names = [...list.querySelectorAll("[role=option]")].map((o) => o.textContent)
    expect(names.slice(-2)).toEqual(["Table", "Contents"])
    act(() => {
      editorOf().chain().insertContent("con").run()
    })
    await waitFor(() => expect(list.querySelectorAll("[role=option]")).toHaveLength(1))
    fireEvent.keyDown(page(), { key: "Enter" })
    const nav = await screen.findByRole("navigation", { name: "Contents" })
    expect([...nav.querySelectorAll("button")].map((b) => b.textContent)).toEqual(["First", "Then"])
  })

  it("/ Table inserts a table with a header row, and the table bar works on it", async () => {
    render(<PageEditor title="Runbook" defaultContent="<p></p>" />)
    await waitFor(() => expect(page()).toBeTruthy())
    act(() => {
      editorOf().chain().focus().insertContent("/table").run()
    })
    await screen.findByRole("listbox", { name: "Insert a block" })
    fireEvent.keyDown(page(), { key: "Enter" })
    await waitFor(() => expect(page().querySelectorAll("tr")).toHaveLength(3))
    expect(page().querySelectorAll("th")).toHaveLength(3)
    const bar = await screen.findByRole("toolbar", { name: "Table" })
    fireEvent.click(bar.querySelector("[aria-label='Add a row below']")!)
    await waitFor(() => expect(page().querySelectorAll("tr")).toHaveLength(4))
    // Deleting the whole table asks first.
    fireEvent.click(bar.querySelector("[aria-label='Delete table']")!)
    const dialog = await screen.findByRole("alertdialog", { name: "Delete the table?" })
    expect(page().querySelector("table")).toBeTruthy()
    fireEvent.click(dialog.querySelector("[data-slot=page-editor-delete-table]")!)
    await waitFor(() => expect(page().querySelector("table")).toBeNull())
  })

  it("⌥⇧↓ and ⌥⇧↑ move the block the caret is in", async () => {
    const onChange = vi.fn()
    render(<PageEditor title="Runbook" defaultContent="<p>One</p><p>Two</p><p>Three</p>" onChange={onChange} />)
    await waitFor(() => expect(page()).toBeTruthy())
    act(() => {
      editorOf().commands.setTextSelection(2)
    })
    fireEvent.keyDown(page(), { key: "ArrowDown", altKey: true, shiftKey: true })
    expect(editorOf().getText({ blockSeparator: "|" })).toBe("Two|One|Three")
    fireEvent.keyDown(page(), { key: "ArrowDown", altKey: true, shiftKey: true })
    expect(editorOf().getText({ blockSeparator: "|" })).toBe("Two|Three|One")
    fireEvent.keyDown(page(), { key: "ArrowUp", altKey: true, shiftKey: true })
    expect(editorOf().getText({ blockSeparator: "|" })).toBe("Two|One|Three")
    expect(onChange).toHaveBeenCalled()
  })

  it("the block handle drags: a press on it is never cancelled, and a click opens the block menu", async () => {
    render(<PageEditor title="Runbook" defaultContent="<p>One</p><p>Two</p>" />)
    await waitFor(() => expect(page()).toBeTruthy())
    act(() => {
      editorOf().commands.setTextSelection(2)
    })
    const handle = await screen.findByRole("button", { name: "Block actions, or drag to move" })
    expect(handle.getAttribute("draggable")).toBe("true")
    // A cancelled pointerdown stops the browser from starting a drag.
    expect(fireEvent.pointerDown(handle, { button: 0, pointerType: "mouse" })).toBe(true)
    expect(handle.getAttribute("aria-expanded")).toBe("false")
    fireEvent.click(handle)
    await screen.findByRole("menuitem", { name: "Duplicate" })
    expect(handle.getAttribute("aria-expanded")).toBe("true")
  })

  it("Lock page in the page menu stops editing; read-only keeps it locked with the reason over the page", async () => {
    render(<PageEditor title="Runbook" defaultContent="<p>Dock four</p>" />)
    await waitFor(() => expect(page()).toBeTruthy())
    openMenu("Page options")
    fireEvent.click(await screen.findByRole("menuitemcheckbox", { name: "Lock page" }))
    await waitFor(() => expect(editorOf().isEditable).toBe(false))
    expect(screen.getByRole("button", { name: "Undo" })).toHaveProperty("disabled", true)
    cleanup()
    render(<PageEditor title="Runbook" defaultContent="<p>Dock four</p>" readOnly readOnlyReason="Operators only." />)
    await waitFor(() => expect(page()).toBeTruthy())
    expect(editorOf().isEditable).toBe(false)
    expect(screen.getByText("Operators only.")).toBeTruthy()
    openMenu("Page options")
    const lock = await screen.findByRole("menuitemcheckbox", { name: "Lock page" })
    expect(lock.getAttribute("aria-checked")).toBe("true")
    expect(lock.getAttribute("aria-disabled")).toBe("true")
  })

  it("clears the page only after the confirm", async () => {
    render(<PageEditor title="Runbook" defaultContent="<p>Dock four</p>" />)
    await waitFor(() => expect(page()).toBeTruthy())
    openMenu("Page options")
    fireEvent.click(await screen.findByRole("menuitem", { name: "Clear page" }))
    const dialog = await screen.findByRole("alertdialog", { name: "Clear the page?" })
    expect(editorOf().getText()).toBe("Dock four")
    fireEvent.click(dialog.querySelector("[data-slot=page-editor-clear]")!)
    await waitFor(() => expect(editorOf().isEmpty).toBe(true))
  })

  it("loading shows a skeleton, not the page", () => {
    render(<PageEditor title="Runbook" state="loading" />)
    expect(page()).toBeNull()
  })
})
