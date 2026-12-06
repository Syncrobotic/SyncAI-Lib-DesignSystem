import { cleanup, render } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { Avatar, AvatarFallback, AvatarGroup } from "@/registry/syncrobotic/ui/avatar"

afterEach(cleanup)

const avatars = () => [...document.querySelectorAll<HTMLElement>("[data-slot=avatar]")]

describe("Avatar outlined", () => {
  it("is off by default and marks the avatar when asked", () => {
    render(
      <>
        <Avatar>
          <AvatarFallback>ML</AvatarFallback>
        </Avatar>
        <Avatar outlined>
          <AvatarFallback>AR</AvatarFallback>
        </Avatar>
      </>,
    )
    expect(avatars().map((a) => a.hasAttribute("data-outlined"))).toEqual([false, true])
  })

  it("AvatarGroup outlined passes it to every avatar and to the +N", () => {
    render(
      <AvatarGroup outlined max={2}>
        {["ML", "AR", "SK"].map((i) => (
          <Avatar key={i}>
            <AvatarFallback>{i}</AvatarFallback>
          </Avatar>
        ))}
      </AvatarGroup>,
    )
    const all = avatars()
    expect(all.map((a) => a.textContent)).toEqual(["ML", "AR", "+1"])
    expect(all.every((a) => a.hasAttribute("data-outlined"))).toBe(true)
  })
})
