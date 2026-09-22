import { render, screen } from "@testing-library/react";
import { LoadingOverlay } from "./loading-overlay";

describe("LoadingOverlay", () => {
  it("renders nothing until it is opened", () => {
    render(<LoadingOverlay open={false} />);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("blocks with a scrim, a card and the loading caption", () => {
    render(<LoadingOverlay />);
    const overlay = screen.getByRole("status");
    expect(overlay).toHaveAttribute("data-slot", "loading-overlay");
    expect(overlay).toHaveAttribute("data-state", "loading");
    expect(overlay).toHaveAttribute("aria-busy", "true");
    // 1966:391 — the block portals to the body, over everything.
    expect(overlay.parentElement).toBe(document.body);
    expect(screen.getByText("載入中...")).toBeInTheDocument();
    expect(document.querySelector('[data-slot="orbital-spinner"]')).toBeInTheDocument();
  });

  it("resolves into the tick and its own caption", () => {
    render(<LoadingOverlay state="complete" />);
    const overlay = screen.getByRole("status");
    expect(overlay).toHaveAttribute("data-state", "complete");
    expect(overlay).not.toHaveAttribute("aria-busy");
    expect(screen.getByText("完成")).toBeInTheDocument();
    expect(document.querySelector('[data-slot="loading-overlay-mark"]')).toBeInTheDocument();
    // Both halves stay mounted so the rings can hand over to the tick rather
    // than being swapped for it; the rings are on their way out.
    expect(document.querySelector('[data-slot="loading-overlay-indicator"]')).toHaveAttribute("data-state", "complete");
    expect(document.querySelector('[data-slot="orbital-spinner"]')).toHaveClass("opacity-0");
  });

  it("takes the captions it is given", () => {
    const { rerender } = render(<LoadingOverlay label="Uploading…" completeLabel="Done" />);
    expect(screen.getByText("Uploading…")).toBeInTheDocument();
    rerender(<LoadingOverlay state="complete" label="Uploading…" completeLabel="Done" />);
    expect(screen.getByText("Done")).toBeInTheDocument();
  });

  it("holds the page still while it is up, and gives it back after", () => {
    const { rerender } = render(<LoadingOverlay />);
    expect(document.body.style.overflow).toBe("hidden");
    rerender(<LoadingOverlay open={false} />);
    expect(document.body.style.overflow).toBe("");
  });
});
