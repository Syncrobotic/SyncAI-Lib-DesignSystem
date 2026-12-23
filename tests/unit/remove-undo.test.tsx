import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"

const toast = vi.fn()
vi.mock("@/registry/syncrobotic/ui/toast", async (orig) => ({
  ...(await orig<typeof import("@/registry/syncrobotic/ui/toast")>()),
  toast: (t: unknown) => toast(t),
}))

const { ProjectMembersContent } = await import("@/registry/syncrobotic/blocks/project-members")

afterEach(() => {
  cleanup()
  toast.mockClear()
})

const roles = [
  { id: "owner", name: "Owner", permissions: ["members:write"] },
  { id: "viewer", name: "Viewer", permissions: ["project:read"] },
]
const tom = { id: "u3", name: "Tom Okafor", email: "tom@example.com", roleId: "viewer" }

describe("ProjectMembersContent remove", () => {
  it("says who was removed and offers Undo, which restores them", async () => {
    const onRemove = vi.fn(() => Promise.resolve())
    const onRestore = vi.fn(() => Promise.resolve())
    render(
      <ProjectMembersContent
        members={{ items: [tom], total: 1 }}
        roles={roles}
        ownerRoleId="owner"
        currentUserId="u1"
        onRoleChange={() => Promise.resolve()}
        onRemove={onRemove}
        onRestore={onRestore}
      />,
    )
    fireEvent.keyDown(screen.getByRole("button", { name: /More actions for Tom Okafor/ }), { key: "Enter" })
    await act(async () => fireEvent.click(await screen.findByRole("menuitem", { name: "Remove from project" })))
    expect(onRemove).toHaveBeenCalledWith(tom)
    const shown = toast.mock.calls[0]![0] as { title: string; action: { label: string; onClick: () => void } }
    expect(shown.title).toBe("Tom Okafor removed")
    expect(shown.action.label).toBe("Undo")
    await act(async () => shown.action.onClick())
    expect(onRestore).toHaveBeenCalledWith(tom)
  })
})
