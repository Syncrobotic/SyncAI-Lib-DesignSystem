import { act, fireEvent, render, screen } from "@testing-library/react";
import { BarList } from "./bar-list";
import { LoadMore } from "./load-more";
import { Marker, MarkerRow } from "./marker";
import { ROUTE_PROGRESS_DELAY, ROUTE_PROGRESS_GIVE_UP, RouteProgress } from "./route-progress";
import { ShareBar, foldParts } from "./share-bar";

describe("ShareBar", () => {
  it("folds a fifth part onward into Other", () => {
    const parts = [1, 2, 3, 4, 5].map((value) => ({ label: `P${value}`, value }));
    expect(foldParts(parts)).toEqual([
      { label: "P1", value: 1 },
      { label: "P2", value: 2 },
      { label: "P3", value: 3 },
      { label: "Other", value: 9 },
    ]);
  });

  it("names every share for screen readers, legend or not", () => {
    render(
      <ShareBar
        legend={false}
        label="Split"
        parts={[
          { label: "Train", value: 8 },
          { label: "Test", value: 2 },
        ]}
      />,
    );
    expect(screen.getByRole("img", { name: "Split: Train 80%, Test 20%" })).toBeInTheDocument();
  });
});

describe("BarList", () => {
  it("ranks largest first, caps rows and counts the rest", () => {
    render(
      <BarList
        max={2}
        items={[
          { label: "Robot", value: 5 },
          { label: "Person", value: 20 },
          { label: "Vehicle", value: 10 },
        ]}
      />,
    );
    const bars = screen.getAllByRole("progressbar");
    expect(bars.map((bar) => bar.getAttribute("aria-label"))).toEqual(["Person", "Vehicle"]);
    expect(screen.getByText("1 more")).toBeInTheDocument();
  });

  it("shows the empty slot when there is nothing to rank", () => {
    render(<BarList items={[]} empty={<p>No detections yet</p>} />);
    expect(screen.getByText("No detections yet")).toBeInTheDocument();
  });
});

describe("Marker", () => {
  it("is a separator and only glyphs warning and danger", () => {
    const { container } = render(
      <>
        <Marker>Today</Marker>
        <Marker status="danger">E-stop</Marker>
      </>,
    );
    expect(screen.getAllByRole("separator")).toHaveLength(2);
    expect(container.querySelectorAll("[data-slot=status-glyph]")).toHaveLength(1);
  });

  it("keeps a row's title uncoloured", () => {
    render(<MarkerRow status="danger" title="E-stop pressed" detail="Console 2" time="22:11:30" />);
    expect(screen.getByText("E-stop pressed").className).toContain("text-(--text-primary)");
  });
});

describe("LoadMore", () => {
  it("offers the next batch, spins while loading and ends with the total", () => {
    const onLoadMore = vi.fn();
    const { rerender } = render(<LoadMore shown={12} total={53} step={12} onLoadMore={onLoadMore} />);
    fireEvent.click(screen.getByRole("button", { name: "Show 12 More (41 Left)" }));
    expect(onLoadMore).toHaveBeenCalledOnce();
    rerender(<LoadMore shown={12} total={53} step={12} loading onLoadMore={onLoadMore} />);
    expect(screen.queryByRole("button")).toBeNull();
    rerender(<LoadMore shown={53} total={53} step={12} onLoadMore={onLoadMore} />);
    expect(screen.getByText("Showing all 53")).toBeInTheDocument();
  });
});

describe("RouteProgress", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("never shows for a navigation shorter than the delay", () => {
    const { rerender } = render(<RouteProgress active />);
    act(() => vi.advanceTimersByTime(ROUTE_PROGRESS_DELAY - 50));
    rerender(<RouteProgress active={false} />);
    act(() => vi.advanceTimersByTime(1000));
    expect(screen.queryByRole("progressbar")).toBeNull();
  });

  it("shows after the delay, finishes when the page lands, then leaves", () => {
    const { rerender } = render(<RouteProgress active />);
    act(() => vi.advanceTimersByTime(ROUTE_PROGRESS_DELAY + 50));
    expect(screen.getByRole("progressbar")).toBeInTheDocument();
    rerender(<RouteProgress active={false} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("data-state", "done");
    act(() => vi.advanceTimersByTime(600));
    expect(screen.queryByRole("progressbar")).toBeNull();
  });

  it("gives up after ten seconds", () => {
    render(<RouteProgress active />);
    act(() => vi.advanceTimersByTime(ROUTE_PROGRESS_DELAY + ROUTE_PROGRESS_GIVE_UP + 400));
    expect(screen.queryByRole("progressbar")).toBeNull();
  });
});
