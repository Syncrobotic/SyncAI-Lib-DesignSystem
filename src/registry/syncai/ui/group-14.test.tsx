import * as React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ItemStrip, type ItemStripItem } from "./item-strip";
import { Questionnaire, type Question } from "./questionnaire";

globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

const QUESTIONS: Question[] = [
  {
    id: "area",
    type: "single",
    title: "Which area?",
    required: true,
    options: [
      { value: "north", label: "North gate" },
      { value: "hall", label: "Hall B" },
    ],
  },
  {
    id: "checks",
    type: "multiple",
    title: "Which checks?",
    max: 2,
    options: [
      { value: "doors", label: "Doors" },
      { value: "lights", label: "Lights" },
      { value: "cameras", label: "Cameras" },
    ],
  },
  { id: "route", type: "scale", title: "How clear?", min: 1, max: 5 },
  { id: "notes", type: "text", title: "Notes", required: true },
];

describe("Questionnaire", () => {
  it("pages through, blocks Next on an empty required question, and sends", async () => {
    const onSubmit = vi.fn();
    render(<Questionnaire questions={QUESTIONS} onSubmit={onSubmit} />);
    expect(screen.getByText("Question 1 of 4")).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "Progress" })).toHaveAttribute("aria-valuenow", "25");
    expect(screen.getByRole("button", { name: "Back" })).toBeDisabled();

    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Answer this question to continue.");
    await waitFor(() => expect(screen.getByRole("radio", { name: "North gate" })).toHaveFocus());

    fireEvent.click(screen.getByRole("radio", { name: "Hall B" }));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Next" }));

    // At the max, the rest switch off and the hint says so.
    expect(screen.getByText("Up to 2.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("checkbox", { name: "Doors" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Lights" }));
    expect(screen.getByRole("checkbox", { name: "Cameras" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Next" }));

    fireEvent.click(screen.getByRole("radio", { name: "4" }));
    fireEvent.click(screen.getByRole("button", { name: "Next" }));

    expect(screen.getByText("Question 4 of 4")).toBeInTheDocument();
    fireEvent.change(screen.getByRole("textbox", { name: /Notes/ }), { target: { value: "All quiet" } });
    fireEvent.click(screen.getByRole("button", { name: "Send answers" }));
    expect(onSubmit).toHaveBeenCalledWith({ area: "hall", checks: ["doors", "lights"], route: 4, notes: "All quiet" });
  });

  it("lists every answer on the review page and edits from there", () => {
    const onSubmit = vi.fn();
    render(
      <Questionnaire
        questions={QUESTIONS}
        review
        defaultStep={4}
        defaultAnswers={{ area: "north", checks: ["doors"], route: 3, notes: "" }}
        onSubmit={onSubmit}
      />,
    );
    const list = screen.getByRole("list", { name: "Your answers" });
    expect(list).toHaveTextContent("North gate");
    expect(list).toHaveTextContent("3 of 5");
    expect(list).toHaveTextContent("Not answered");

    // Sending with an empty required answer goes back to it.
    fireEvent.click(screen.getByRole("button", { name: "Send answers" }));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText("Question 4 of 4")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(screen.getByText("Question 1 of 4")).toBeInTheDocument();
  });

  it("checks every question at once in list mode", async () => {
    const onSubmit = vi.fn();
    render(<Questionnaire mode="list" questions={QUESTIONS} onSubmit={onSubmit} />);
    fireEvent.click(screen.getByRole("button", { name: "Send answers" }));
    expect(screen.getAllByRole("alert")).toHaveLength(2);
    expect(onSubmit).not.toHaveBeenCalled();
    await waitFor(() => expect(screen.getByRole("radio", { name: "North gate" })).toHaveFocus());
  });
});

const ITEMS: ItemStripItem[] = [
  { key: "a", label: "Question 1", state: "done" },
  { key: "b", label: "Question 2", state: "changed" },
  { key: "c", label: "Question 3" },
];

function Strip({ keys }: { keys?: React.ComponentProps<typeof ItemStrip>["keys"] }) {
  const [current, setCurrent] = React.useState("b");
  return (
    <>
      <input aria-label="Answer" />
      <ItemStrip items={ITEMS} current={current} onCurrentChange={setCurrent} keys={keys} />
    </>
  );
}

describe("ItemStrip", () => {
  it("names each segment with its state, moves with the arrows, and stops at the ends", () => {
    render(<Strip />);
    expect(screen.getByText("2 / 3")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Question 2, Changed" })).toHaveAttribute("aria-current", "step");
    expect(screen.getByRole("button", { name: "Question 3, Not started" })).toHaveAttribute("tabindex", "-1");

    fireEvent.click(screen.getByRole("button", { name: "Next item" }));
    expect(screen.getByText("3 / 3")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next item" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Question 1, Done" }));
    expect(screen.getByRole("button", { name: "Previous item" })).toBeDisabled();
  });

  it("keeps one tab stop that arrow keys move, and binds page keys except while typing", () => {
    render(<Strip keys={{ previous: "[", next: "]" }} />);
    const second = screen.getByRole("button", { name: "Question 2, Changed" });
    second.focus();
    fireEvent.keyDown(second, { key: "End" });
    expect(screen.getByRole("button", { name: "Question 3, Not started" })).toHaveFocus();
    expect(screen.getByText("2 / 3")).toBeInTheDocument();

    fireEvent.keyDown(screen.getByRole("textbox", { name: "Answer" }), { key: "]" });
    expect(screen.getByText("2 / 3")).toBeInTheDocument();
    fireEvent.keyDown(document.body, { key: "]" });
    expect(screen.getByText("3 / 3")).toBeInTheDocument();
  });

  it("shows nothing for a single item", () => {
    const { container } = render(<ItemStrip items={[ITEMS[0]]} current="a" onCurrentChange={() => {}} />);
    expect(container).toBeEmptyDOMElement();
  });
});
