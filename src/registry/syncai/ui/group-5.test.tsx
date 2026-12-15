import { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "./alert-dialog";
import { Banner } from "./banner";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./collapsible";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "./hover-card";
import { Meter, meterLevel } from "./meter";

describe("Banner", () => {
  it("interrupts only for danger", () => {
    render(
      <>
        <Banner tone="danger" title="Connection lost" />
        <Banner tone="info" title="Update available" />
      </>,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Connection lost");
    expect(screen.getByRole("status")).toHaveTextContent("Update available");
  });

  it("offers a dismiss button only when it can be dismissed", () => {
    const onDismiss = vi.fn();
    const { rerender } = render(<Banner title="Maintenance" />);
    expect(screen.queryByRole("button", { name: "Dismiss" })).toBeNull();
    rerender(<Banner title="Maintenance" onDismiss={onDismiss} />);
    fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(onDismiss).toHaveBeenCalledOnce();
  });
});

describe("Collapsible", () => {
  it("shows its content once the trigger is pressed", () => {
    render(
      <Collapsible>
        <CollapsibleTrigger>Advanced settings</CollapsibleTrigger>
        <CollapsibleContent>Max speed 1.2 m/s</CollapsibleContent>
      </Collapsible>,
    );
    const trigger = screen.getByRole("button", { name: "Advanced settings" });
    expect(screen.queryByText("Max speed 1.2 m/s")).toBeNull();
    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Max speed 1.2 m/s")).toBeVisible();
  });
});

describe("HoverCard", () => {
  it("portals into the container it is given", () => {
    const host = document.createElement("div");
    document.body.append(host);
    render(
      <HoverCard defaultOpen>
        <HoverCardTrigger href="#">RBT-07</HoverCardTrigger>
        <HoverCardContent container={host}>Active · Mapping</HoverCardContent>
      </HoverCard>,
    );
    expect(host).toHaveTextContent("Active · Mapping");
    host.remove();
  });
});

function TypeToConfirm() {
  const [typed, setTyped] = useState("");
  return (
    <AlertDialog>
      <AlertDialogTrigger>Stop all</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogTitle>Stop 14 robots?</AlertDialogTitle>
        <AlertDialogDescription>Can’t be undone.</AlertDialogDescription>
        <input aria-label="Confirm" value={typed} onChange={(event) => setTyped(event.target.value)} />
        <AlertDialogCancel>Keep Running</AlertDialogCancel>
        <AlertDialogAction disabled={typed !== "North loop"}>Stop 14 Robots</AlertDialogAction>
      </AlertDialogContent>
    </AlertDialog>
  );
}

describe("AlertDialog", () => {
  it("starts on cancel and keeps confirm disabled until the phrase matches", () => {
    render(<TypeToConfirm />);
    fireEvent.click(screen.getByText("Stop all"));
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Keep Running" })).toHaveFocus();
    const confirm = screen.getByRole("button", { name: "Stop 14 Robots" });
    expect(confirm).toBeDisabled();
    fireEvent.change(screen.getByLabelText("Confirm"), { target: { value: "North loo" } });
    expect(confirm).toBeDisabled();
    fireEvent.change(screen.getByLabelText("Confirm"), { target: { value: "North loop" } });
    expect(confirm).toBeEnabled();
  });
});

describe("Meter", () => {
  it("turns low under 30% and critical under 10%", () => {
    expect([meterLevel(30), meterLevel(29), meterLevel(10), meterLevel(9)]).toEqual([
      "normal",
      "low",
      "low",
      "critical",
    ]);
  });

  it("takes its own thresholds", () => {
    render(<Meter label="Signal" value={35} low={40} critical={20} />);
    expect(screen.getByText("LOW")).toBeInTheDocument();
    expect(meterLevel(15, 40, 20)).toBe("critical");
  });

  it("names the reading and only words it once it is low", () => {
    const { rerender } = render(<Meter label="Battery" value={82} />);
    expect(screen.getByRole("progressbar", { name: "Battery" })).toBeInTheDocument();
    expect(screen.queryByText("LOW")).toBeNull();
    rerender(<Meter label="Battery" value={8} />);
    expect(screen.getByText("CRITICAL")).toBeInTheDocument();
    expect(screen.getByText("8%")).toBeInTheDocument();
  });
});
