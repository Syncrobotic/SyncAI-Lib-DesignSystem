import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { SignInContent } from "@/registry/syncrobotic/blocks/sign-in"
import { AuthPasskeyContent } from "@/registry/syncrobotic/blocks/auth-passkey"
import { AuthInviteContent, sampleInvitation } from "@/registry/syncrobotic/blocks/auth-invite"
import { AuthTwoFactorContent } from "@/registry/syncrobotic/blocks/auth-2fa"
import {
  SettingsNotificationsContent,
  sampleChannels,
  sampleEvents,
  samplePreferences,
} from "@/registry/syncrobotic/blocks/settings-notifications"
import { SettingsBillingContent, sampleBilling } from "@/registry/syncrobotic/blocks/settings-billing"
import { StepUpCancelledError } from "@/registry/syncrobotic/hooks/use-step-up"
import { permissionsFrom } from "@/registry/syncrobotic/ui/permission-gate"
import * as zh from "@/registry/syncrobotic/lib/labels-zh-tw"

// The contract of the auth and account-settings blocks: they render only from props, word a refusal by its `code` (never
// its message), put focus on the first field in error, and say nothing when a step-up is cancelled.
afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

const flush = () => act(async () => {})
const apiError = (code: string) => Object.assign(new Error("server words, never shown"), { error: { code } })

describe("SignInContent", () => {
  const email = () => screen.getByRole("textbox", { name: "Work email" })
  const send = () => fireEvent.click(screen.getByRole("button", { name: "Email me a sign-in link" }))

  it("words a refusal by its code under the field, focused, and keeps the address", async () => {
    const onEmail = vi.fn().mockRejectedValue(apiError("EMAIL_NOT_ALLOWED"))
    render(<SignInContent onEmail={onEmail} labels={{ errors: { EMAIL_NOT_ALLOWED: "Not this address." } }} />)
    fireEvent.change(email(), { target: { value: "x@example.com" } })
    send()
    await flush()
    expect(screen.getByText("Not this address.")).toBeTruthy()
    expect(screen.queryByText("server words, never shown")).toBeNull()
    expect(document.activeElement).toBe(email())
    expect((email() as HTMLInputElement).value).toBe("x@example.com")
  })

  it("focuses the invalid field before calling anything", async () => {
    const onEmail = vi.fn()
    render(<SignInContent onEmail={onEmail} />)
    send()
    await flush()
    expect(document.activeElement).toBe(email())
    expect(email().getAttribute("aria-invalid")).toBe("true")
    expect(onEmail).not.toHaveBeenCalled()
  })

  it("waits resendAfter seconds before Send again, then resends", async () => {
    vi.useFakeTimers()
    const onEmail = vi.fn(() => Promise.resolve())
    render(<SignInContent onEmail={onEmail} resendAfter={5} />)
    fireEvent.change(email(), { target: { value: "mei@example.com" } })
    send()
    await flush()
    expect(screen.getByRole("status").textContent).toContain("We sent a sign-in link to mei@example.com")
    const wait = screen.getByRole("button", { name: "Send again in 0:05" }) as HTMLButtonElement
    expect(wait.disabled).toBe(true)
    for (let i = 0; i < 5; i++) await act(async () => void vi.advanceTimersByTime(1000))
    fireEvent.click(screen.getByRole("button", { name: "Send again" }))
    await flush()
    expect(onEmail).toHaveBeenCalledTimes(2)
    expect(screen.getByText("Sent a new link to mei@example.com.")).toBeTruthy()
  })

  it("shows only the ways in it has callbacks for; a cancelled step-up says nothing", async () => {
    const onSso = vi.fn().mockRejectedValue(new StepUpCancelledError())
    render(<SignInContent onSso={onSso} />)
    expect(screen.queryByRole("textbox")).toBeNull()
    fireEvent.click(screen.getByRole("button", { name: "Continue with company SSO" }))
    await flush()
    expect(screen.queryByRole("alert")).toBeNull()
  })

  it("speaks zh-TW from its labels", () => {
    render(<SignInContent onEmail={vi.fn()} labels={zh.signInLabels} />)
    expect(screen.getByRole("button", { name: "寄送登入連結給我" })).toBeTruthy()
  })
})

describe("AuthPasskeyContent", () => {
  it("a dismissed prompt is no passkey here, not an error", async () => {
    const dismissed = Object.assign(new Error("not allowed"), { name: "NotAllowedError" })
    render(<AuthPasskeyContent onPasskey={() => Promise.reject(dismissed)} />)
    fireEvent.click(screen.getByRole("button", { name: /Sign in with a passkey/ }))
    await flush()
    expect(screen.getByText(/No passkey for Fleet console on this device/)).toBeTruthy()
  })

  it("words a refused code by its code and focuses the field", async () => {
    const onCode = vi.fn().mockRejectedValue(apiError("RATE_LIMITED"))
    render(<AuthPasskeyContent onPasskey={vi.fn()} onCode={onCode} />)
    fireEvent.click(screen.getByRole("button", { name: "Use a code from an authenticator app" }))
    const field = document.querySelector("input")!
    fireEvent.change(field, { target: { value: "123456" } })
    fireEvent.click(screen.getByRole("button", { name: "Sign in with code" }))
    await flush()
    expect(screen.getByText(/Too many tries in a short time/)).toBeTruthy()
    expect(document.activeElement).toBe(document.querySelector("input[aria-invalid=true]"))
  })

  it("offers a passkey after a code sign-in, and signs in on either answer", async () => {
    const onRegister = vi.fn(() => Promise.resolve())
    const onSignedIn = vi.fn()
    render(
      <AuthPasskeyContent
        onPasskey={vi.fn()}
        onCode={() => Promise.resolve(true)}
        onRegister={onRegister}
        onSignedIn={onSignedIn}
      />,
    )
    fireEvent.click(screen.getByRole("button", { name: "Use a code from an authenticator app" }))
    fireEvent.change(document.querySelector("input")!, { target: { value: "123456" } })
    fireEvent.click(screen.getByRole("button", { name: "Sign in with code" }))
    await flush()
    expect(screen.getByText("Add a passkey to this device?")).toBeTruthy()
    expect(onSignedIn).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole("button", { name: "Add a passkey" }))
    await flush()
    expect(onRegister).toHaveBeenCalledOnce()
    expect(onSignedIn).toHaveBeenCalledOnce()
    expect(document.activeElement?.textContent).toMatch(/Passkey added/)
  })
})

describe("AuthInviteContent", () => {
  const now = new Date("2026-11-20T10:00:00Z")

  it("words a refusal by its code; a cancelled step-up says nothing", async () => {
    const onAccept = vi
      .fn()
      .mockRejectedValueOnce(new StepUpCancelledError())
      .mockRejectedValueOnce(apiError("INVITATION_EMAIL_MISMATCH"))
    render(<AuthInviteContent invitation={sampleInvitation} askName={false} now={now} onAccept={onAccept} />)
    fireEvent.click(screen.getByRole("button", { name: "Accept and join" }))
    await flush()
    expect(onAccept).toHaveBeenCalledWith({})
    expect(screen.queryByRole("alert")).toBeNull()
    fireEvent.click(screen.getByRole("button", { name: "Accept and join" }))
    await flush()
    expect(screen.getByRole("alert").textContent).toMatch(/for another email/)
  })

  it("focuses the name field when it is empty, and sends the name", async () => {
    const onAccept = vi.fn(() => Promise.resolve())
    render(<AuthInviteContent invitation={sampleInvitation} now={now} onAccept={onAccept} />)
    fireEvent.click(screen.getByRole("button", { name: "Accept and join" }))
    await flush()
    expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "Your name" }))
    fireEvent.change(screen.getByRole("textbox", { name: "Your name" }), { target: { value: " Chen Wei " } })
    fireEvent.click(screen.getByRole("button", { name: "Accept and join" }))
    await flush()
    expect(onAccept).toHaveBeenCalledWith({ name: "Chen Wei" })
    expect(document.activeElement?.textContent).toContain("You have joined Taoyuan plant")
  })

  it("writes the expiry through Intl and cannot be accepted once expired", () => {
    const { rerender } = render(
      <AuthInviteContent invitation={sampleInvitation} now={now} timeZone="UTC" onAccept={vi.fn()} />,
    )
    expect(screen.getByText("This invitation expires on 24 November.")).toBeTruthy()
    rerender(
      <AuthInviteContent
        invitation={sampleInvitation}
        now={new Date("2026-12-01T00:00:00Z")}
        timeZone="UTC"
        onAccept={vi.fn()}
        onDecline={vi.fn()}
      />,
    )
    expect(screen.queryByRole("button", { name: "Accept and join" })).toBeNull()
    expect(screen.getByText(/expired on 24 November/)).toBeTruthy()
  })

  it("loads, and words a failed load by its code", () => {
    const { rerender } = render(<AuthInviteContent invitation={null} onAccept={vi.fn()} />)
    expect(screen.getByText("Loading the invitation…")).toBeTruthy()
    rerender(<AuthInviteContent invitation={null} state="error" error={{ code: "NOT_FOUND" }} onAccept={vi.fn()} />)
    expect(screen.getByText(/does not exist or was revoked/)).toBeTruthy()
  })
})

describe("AuthTwoFactorContent", () => {
  const code = () => screen.getByLabelText("6-digit code") as HTMLInputElement
  const submit = () => fireEvent.click(screen.getByRole("button", { name: "Verify and sign in" }))

  it("sends rememberBrowser, on by default when asked", async () => {
    const onVerify = vi.fn(() => Promise.resolve())
    render(<AuthTwoFactorContent onVerify={onVerify} defaultRemember />)
    expect(screen.getByRole("checkbox", { name: /Remember this browser for 30 days/ }).getAttribute("data-state")).toBe(
      "checked",
    )
    fireEvent.change(code(), { target: { value: "123456" } })
    submit()
    await flush()
    expect(onVerify).toHaveBeenCalledWith({ code: "123456", method: "app", rememberBrowser: true })
    expect(screen.getByRole("status").textContent).toBe("Verified. Opening Fleet console…")
  })

  it("words a refusal by its code on the field, focused; a cancelled step-up says nothing", async () => {
    const onVerify = vi
      .fn()
      .mockRejectedValueOnce(new StepUpCancelledError())
      .mockRejectedValueOnce(apiError("RATE_LIMITED"))
    render(<AuthTwoFactorContent onVerify={onVerify} />)
    fireEvent.change(code(), { target: { value: "123456" } })
    submit()
    await flush()
    expect(code().getAttribute("aria-invalid")).toBeNull()
    submit()
    await flush()
    expect(screen.getByText(/Too many tries in a short time/)).toBeTruthy()
    expect(document.activeElement).toBe(code())
  })

  it("waits out a pause the server already holds", () => {
    render(<AuthTwoFactorContent onVerify={vi.fn()} lockedUntil={new Date(Date.now() + 90_000)} />)
    expect((screen.getByRole("button", { name: /^Try again in 1:(29|30)$/ }) as HTMLButtonElement).disabled).toBe(true)
    expect(code().disabled).toBe(true)
  })

  it("checks a recovery code against recoveryPattern", async () => {
    const onVerify = vi.fn(() => Promise.resolve())
    render(
      <AuthTwoFactorContent
        onVerify={onVerify}
        defaultMethod="recovery"
        recoveryPattern={/^[A-Z0-9]{5}-[A-Z0-9]{5}$/}
      />,
    )
    fireEvent.change(screen.getByLabelText("Recovery code"), { target: { value: "abcde-12345" } })
    submit()
    await flush()
    expect(onVerify).toHaveBeenCalledWith({ code: "ABCDE-12345", method: "recovery", rememberBrowser: false })
  })
})

describe("SettingsNotificationsContent", () => {
  const box = (name: string) => screen.getByRole("checkbox", { name }) as HTMLButtonElement

  it("sends one box at a time and puts it back when refused, worded by code", async () => {
    const onChange = vi.fn().mockRejectedValueOnce(apiError("RATE_LIMITED"))
    render(
      <SettingsNotificationsContent
        channels={sampleChannels}
        events={sampleEvents}
        preferences={samplePreferences}
        onChange={onChange}
        labels={{ errors: { RATE_LIMITED: "Slow down." } }}
      />,
    )
    expect(box("Mission failed, Phone").getAttribute("data-state")).toBe("unchecked")
    fireEvent.click(box("Mission failed, Phone"))
    expect(onChange).toHaveBeenCalledWith({ event: "failed", channel: "push", enabled: true })
    await flush()
    expect(screen.getByRole("alert").textContent).toBe("Slow down.")
    expect(box("Mission failed, Phone").getAttribute("data-state")).toBe("unchecked")
  })

  it("a cancelled step-up puts the box back and says nothing", async () => {
    const onChange = vi.fn().mockRejectedValue(new StepUpCancelledError())
    render(
      <SettingsNotificationsContent
        channels={sampleChannels}
        events={sampleEvents}
        preferences={samplePreferences}
        onChange={onChange}
      />,
    )
    fireEvent.click(box("Weekly report, Email"))
    await flush()
    expect(screen.queryByRole("alert")).toBeNull()
    expect(box("Weekly report, Email").getAttribute("data-state")).toBe("checked")
  })

  it("locks always-on channels, marks unavailable ones, groups events, and is read-only on request", () => {
    render(
      <SettingsNotificationsContent
        channels={sampleChannels}
        events={[
          { key: "a", label: "Key created", group: "security", locked: ["app"], channels: ["app", "email"] },
          { key: "b", label: "Member joined", group: "team" },
        ]}
        groups={[
          { key: "team", title: "Team" },
          { key: "security", title: "Security" },
        ]}
        preferences={{}}
        onChange={vi.fn()}
        readOnly
      />,
    )
    expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual(["Team", "Security"])
    expect(box("Key created, In app, always on").disabled).toBe(true)
    expect(screen.queryByRole("checkbox", { name: "Key created, Phone" })).toBeNull()
    expect(screen.getByText("Key created, Phone, Not available")).toBeTruthy()
    expect(box("Member joined, Email").disabled).toBe(true)
  })
})

describe("SettingsBillingContent", () => {
  const { payment: _payment, invoices, ...summary } = sampleBilling
  const base = { account: summary, currency: "USD", invoices: { items: invoices.slice(0, 2), total: 27 } }

  it("counts and pages invoices from total, and takes the overdue count from the server", () => {
    const onInvoicesQueryChange = vi.fn()
    render(
      <SettingsBillingContent
        {...base}
        invoicesQuery={{ page: 1, limit: 2 }}
        onInvoicesQueryChange={onInvoicesQueryChange}
        overdue={{ count: 3 }}
      />,
    )
    expect(screen.getByRole("heading", { name: /Invoices/ }).textContent).toContain("27")
    expect(screen.getByText("3 invoices are overdue")).toBeTruthy()
    fireEvent.click(screen.getByRole("button", { name: "Next page" }))
    expect(onInvoicesQueryChange).toHaveBeenCalledWith({ page: 2, limit: 2 })
  })

  it("takes no card details: a payment method shows only from the slot", () => {
    const { rerender } = render(<SettingsBillingContent {...base} onManageBilling={vi.fn()} />)
    expect(screen.queryByText(/ending in/)).toBeNull()
    expect(screen.getByRole("button", { name: "Manage billing" })).toBeTruthy()
    rerender(<SettingsBillingContent {...base} paymentMethod={<p>Paid by bank transfer</p>} />)
    expect(screen.getByText("Paid by bank transfer")).toBeTruthy()
  })

  it("disables plan actions with the reason without billing:write", () => {
    render(
      <SettingsBillingContent
        {...base}
        can={permissionsFrom(["billing:read"])}
        onCancelPlan={vi.fn()}
        onManageBilling={vi.fn()}
      />,
    )
    expect(screen.getByRole("button", { name: "Cancel plan" }).getAttribute("aria-disabled")).toBe("true")
    expect(screen.getByRole("button", { name: /Manage billing/ }).getAttribute("aria-disabled")).toBe("true")
    expect(screen.getAllByText(/billing:write/).length).toBeGreaterThan(0)
  })

  it("a cancelled step-up cancels nothing and says nothing; a refusal is worded by code", async () => {
    const onCancelPlan = vi
      .fn()
      .mockRejectedValueOnce(new StepUpCancelledError())
      .mockRejectedValueOnce(apiError("PLAN_LOCKED"))
    render(
      <SettingsBillingContent
        {...base}
        onCancelPlan={onCancelPlan}
        labels={{ errors: { PLAN_LOCKED: "This plan is under contract." } }}
      />,
    )
    const confirm = async () => {
      fireEvent.click(screen.getByRole("button", { name: "Cancel plan" }))
      fireEvent.click(within(await screen.findByRole("alertdialog")).getByRole("button", { name: "Cancel plan" }))
      await flush()
    }
    await confirm()
    expect(screen.queryByRole("alert")).toBeNull()
    expect(screen.getByText("Renews on 1 Dec 2026")).toBeTruthy()
    await confirm()
    expect(screen.getByRole("alert").textContent).toBe("This plan is under contract.")
  })

  it("words a failed load by its code", () => {
    render(
      <SettingsBillingContent
        account={null}
        invoices={{ items: [], total: 0 }}
        currency="USD"
        state="error"
        error={{ code: "RATE_LIMITED" }}
      />,
    )
    expect(screen.getByText(/Too many requests in a short time/)).toBeTruthy()
  })
})
