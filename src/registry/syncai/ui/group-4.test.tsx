import { act, fireEvent, render, screen } from "@testing-library/react";
import { ButtonGroup } from "./button-group";
import { CodeBlock } from "./code-block";
import { CopyButton } from "./copy-button";
import { InlineStatus } from "./inline-status";
import { TierBadge } from "./tier-badge";

function mockClipboard(writeText: (s: string) => Promise<void>) {
  Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
}

describe("InlineStatus", () => {
  it("colours the word only for warning and danger", () => {
    render(
      <>
        <InlineStatus status="active">Active</InlineStatus>
        <InlineStatus status="danger">Critical</InlineStatus>
      </>,
    );
    expect(screen.getByText("Active").className).not.toMatch(/critical/);
    expect(screen.getByText("Critical").className).toMatch(/--status-critical-on-tint/);
  });
});

describe("TierBadge", () => {
  it("still names the tier when compact", () => {
    render(<TierBadge tier="T2" compact />);
    expect(screen.getByText("Restricted")).toHaveClass("sr-only");
    expect(screen.getByText("T2").parentElement).toHaveAttribute("title", "Restricted");
  });
});

describe("CopyButton", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("copies, says so, then goes back to idle after 1.5 s", async () => {
    const writeText = vi.fn(() => Promise.resolve());
    mockClipboard(writeText);
    const onCopied = vi.fn();
    render(<CopyButton value="RBT-7F3A" onCopied={onCopied} />);
    const button = screen.getByRole("button");
    await act(async () => fireEvent.click(button));
    expect(writeText).toHaveBeenCalledWith("RBT-7F3A");
    expect(onCopied).toHaveBeenCalledWith("copied");
    expect(button).toHaveAttribute("data-state", "copied");
    expect(document.querySelector("[data-slot=toast]")).toHaveTextContent("Copied");
    act(() => vi.advanceTimersByTime(1500));
    expect(button).toHaveAttribute("data-state", "idle");
  });

  it("reports a refused clipboard as failed", async () => {
    mockClipboard(() => Promise.reject(new Error("denied")));
    render(<CopyButton value="x" />);
    await act(async () => fireEvent.click(screen.getByRole("button")));
    expect(screen.getByRole("button")).toHaveAttribute("data-state", "failed");
    expect(document.querySelector("[data-slot=toast]")).toHaveTextContent("Not copied");
  });
});

describe("ButtonGroup", () => {
  it("is a labelled group", () => {
    render(
      <ButtonGroup aria-label="Zoom">
        <button>−</button>
      </ButtonGroup>,
    );
    expect(screen.getByRole("group", { name: "Zoom" })).toBeInTheDocument();
  });
});

describe("CodeBlock", () => {
  it("masks a secret until shown, and copies the real value either way", async () => {
    const writeText = vi.fn(() => Promise.resolve());
    mockClipboard(writeText);
    render(<CodeBlock variant="secret" code="sk_demo_ABCDEFGHIJKL3f9a" />);
    expect(screen.queryByText("sk_demo_ABCDEFGHIJKL3f9a")).toBeNull();
    expect(screen.getByText(/^sk_demo_•+3f9a$/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Show" }));
    expect(screen.getByText("sk_demo_ABCDEFGHIJKL3f9a")).toBeInTheDocument();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Copy code" })));
    expect(writeText).toHaveBeenCalledWith("sk_demo_ABCDEFGHIJKL3f9a");
  });

  it("numbers code lines without putting the numbers in the copy", () => {
    const { container } = render(<CodeBlock code={"a: 1\nb: 2\n"} />);
    expect(container.querySelector("pre")!.textContent).toBe("a: 1b: 2");
  });
});
