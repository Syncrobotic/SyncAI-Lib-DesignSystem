import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from "@/registry/syncrobotic/ui/alert-dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/registry/syncrobotic/ui/dropdown-menu"
import { DockActions } from "@/registry/syncrobotic/shell/dock"

afterEach(cleanup)

const noop = () => {}

// tone="danger" replaces the destructive boolean (0.85.0); the boolean draws the same until the next minor release.
describe("tone on actions, the deprecated destructive drawing the same", () => {
  it("AlertDialogAction", () => {
    render(
      <AlertDialog open>
        <AlertDialogContent>
          <AlertDialogTitle>Delete</AlertDialogTitle>
          <AlertDialogDescription>It cannot be undone.</AlertDialogDescription>
          <AlertDialogAction tone="danger">New</AlertDialogAction>
          <AlertDialogAction destructive>Old</AlertDialogAction>
          <AlertDialogAction>Plain</AlertDialogAction>
        </AlertDialogContent>
      </AlertDialog>,
    )
    const [n, o, p] = ["New", "Old", "Plain"].map((name) => screen.getByRole("button", { name }))
    expect(o.className).toBe(n.className)
    expect(n.className).toContain("ring-danger")
    expect([n, o, p].map((b) => b.getAttribute("data-tone"))).toEqual(["danger", "danger", "neutral"])
  })

  it("DropdownMenuItem", async () => {
    fireEvent.pointerDown(document.body)
    render(
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem tone="danger">New</DropdownMenuItem>
          <DropdownMenuItem destructive>Old</DropdownMenuItem>
          <DropdownMenuItem>Plain</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    )
    fireEvent.pointerDown(screen.getByRole("button", { name: "Actions" }), { button: 0, pointerType: "mouse" })
    await act(async () => {
      await new Promise((r) => setTimeout(r, 10))
    })
    const [n, o, p] = ["New", "Old", "Plain"].map((name) => screen.getByRole("menuitem", { name }))
    expect(o.className).toBe(n.className)
    expect(n.className).toContain("text-danger")
    expect(p.className).not.toContain("text-danger")
    expect([n, o, p].map((b) => b.getAttribute("data-tone"))).toEqual(["danger", "danger", "neutral"])
  })

  it("DockActions", () => {
    const actions = (props: { tone?: "danger"; destructive?: boolean }) => {
      const { container } = render(
        <DockActions
          secondary={{ label: "Cancel", onClick: noop }}
          primary={{ label: "Delete", onClick: noop }}
          {...props}
        />,
      )
      const html = container.innerHTML
      cleanup()
      return html
    }
    const danger = actions({ tone: "danger" })
    expect(actions({ destructive: true })).toBe(danger)
    expect(danger).toContain('data-tone="danger"')
    expect(danger).toContain("ring-danger")
    expect(actions({})).toContain('data-tone="neutral"')
  })
})
