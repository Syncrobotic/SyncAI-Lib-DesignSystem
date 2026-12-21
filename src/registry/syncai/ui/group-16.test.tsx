import * as React from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { PermissionGate, isAllowed, permissionsFrom } from "./permission-gate";
import { StepUpDialog, useStepUp, type StepUpProof } from "./step-up-dialog";

beforeAll(() => {
  // input-otp measures itself; jsdom has no ResizeObserver or elementFromPoint.
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  document.elementFromPoint ??= () => null;
});
afterAll(() => vi.unstubAllGlobals());

const can = permissionsFrom(["devices:read", "devices:write"]);

describe("PermissionGate", () => {
  it("decides by permission strings, all by default or any", () => {
    expect(isAllowed({ can, permission: "devices:write" })).toBe(true);
    expect(isAllowed({ can, permission: ["devices:write", "members:manage"] })).toBe(false);
    expect(isAllowed({ can, permission: ["devices:write", "members:manage"], match: "any" })).toBe(true);
    expect(isAllowed({ allowed: false, can, permission: "devices:read" })).toBe(false);
    expect(isAllowed({})).toBe(false);
  });

  it("hides, or shows the fallback", () => {
    render(
      <PermissionGate can={can} permission="members:manage" fallback={<span>Ask an admin</span>}>
        <button>Invite</button>
      </PermissionGate>,
    );
    expect(screen.queryByRole("button", { name: "Invite" })).toBeNull();
    expect(screen.getByText("Ask an admin")).toBeInTheDocument();
  });

  it("keeps a disabled action focusable, explains why and never runs it", () => {
    const onClick = vi.fn();
    render(
      <PermissionGate
        can={can}
        permission="devices:delete"
        mode="disabled"
        reason="Only a project admin or owner can remove devices."
      >
        <button onClick={onClick}>Remove device</button>
      </PermissionGate>,
    );
    const button = screen.getByRole("button", { name: "Remove device" });
    expect(button).toHaveAttribute("aria-disabled", "true");
    expect(button).not.toBeDisabled();
    expect(button).toHaveAccessibleDescription("Only a project admin or owner can remove devices.");
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("makes a form read-only, or hands readOnly to a function", () => {
    const { rerender } = render(
      <PermissionGate can={can} permission="settings:write" mode="read-only" reason="Only admins can change these.">
        <input aria-label="Name" defaultValue="Taipei DC" />
      </PermissionGate>,
    );
    expect(screen.getByRole("textbox", { name: "Name" })).toBeDisabled();
    expect(screen.getByText(/Only admins can change these\./)).toBeInTheDocument();
    rerender(
      <PermissionGate can={can} permission="devices:write" mode="read-only">
        {({ readOnly }) => <span>{readOnly ? "text" : "form"}</span>}
      </PermissionGate>,
    );
    expect(screen.getByText("form")).toBeInTheDocument();
  });

  it("says a region is forbidden, with the reason", () => {
    render(
      <PermissionGate can={can} permission="audit:read" mode="forbidden" reason="Ask an owner for audit access.">
        <p>Audit log</p>
      </PermissionGate>,
    );
    expect(screen.queryByText("Audit log")).toBeNull();
    expect(screen.getByText("You don't have access to this")).toBeInTheDocument();
    expect(screen.getByText("Ask an owner for audit access.")).toBeInTheDocument();
  });
});

function Revoke({ verify, action }: { verify: (p: StepUpProof) => Promise<void>; action: () => Promise<string> }) {
  const { run, dialog } = useStepUp();
  const [result, setResult] = React.useState("idle");
  return (
    <>
      <button onClick={() => void run(action).then((r) => setResult(r ?? "cancelled"))}>Revoke API key</button>
      <output>{result}</output>
      <StepUpDialog {...dialog} verify={verify} methods={["totp", "password"]} />
    </>
  );
}

describe("StepUpDialog", () => {
  it("opens on the server's answer, sends the code on its sixth digit and runs the action again", async () => {
    let fresh = false;
    const action = vi.fn(async () => {
      if (!fresh) throw Object.assign(new Error("step up"), { code: "STEP_UP_REQUIRED" });
      return "revoked";
    });
    const verify = vi.fn(async (proof: StepUpProof) => {
      if (proof.method === "totp" && proof.code === "000000") throw Object.assign(new Error("bad"), { code: "INVALID_CODE" });
      fresh = true;
    });
    render(<Revoke verify={verify} action={action} />);
    fireEvent.click(screen.getByRole("button", { name: "Revoke API key" }));
    const code = await screen.findByRole("textbox", { name: "Authentication code" });

    fireEvent.change(code, { target: { value: "000000" } });
    expect(await screen.findByRole("alert")).toHaveTextContent("That code didn't work.");
    await waitFor(() => expect(code).toHaveValue(""));

    fireEvent.change(code, { target: { value: "123456" } });
    expect(await screen.findByText("revoked")).toBeInTheDocument();
    expect(verify).toHaveBeenLastCalledWith({ method: "totp", code: "123456" });
    expect(action).toHaveBeenCalledTimes(2);
  });

  it("switches to the password, and cancelling leaves the action undone", async () => {
    const action = vi.fn(async (): Promise<string> => {
      throw Object.assign(new Error("step up"), { code: "STEP_UP_REQUIRED" });
    });
    render(<Revoke verify={async () => {}} action={action} />);
    fireEvent.click(screen.getByRole("button", { name: "Revoke API key" }));
    fireEvent.click(await screen.findByRole("button", { name: "Use your password instead" }));
    expect(screen.getByLabelText("Password")).toHaveAttribute("type", "password");
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Cancel" })));
    expect(await screen.findByText("cancelled")).toBeInTheDocument();
    expect(action).toHaveBeenCalledTimes(1);
  });

  it("offers setup instead of a field when there is no second factor, and cancels the action", () => {
    const onSetup = vi.fn();
    const onCancel = vi.fn();
    render(<StepUpDialog open setup verify={async () => {}} onVerified={() => {}} onCancel={onCancel} onSetup={onSetup} />);
    expect(screen.queryByRole("textbox")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Set up" }));
    expect(onSetup).toHaveBeenCalled();
    expect(onCancel).toHaveBeenCalled();
  });
});
