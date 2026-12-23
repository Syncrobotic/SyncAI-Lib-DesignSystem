// What a product relies on from Questionnaire: required checks that block Next with a message, paging that lands focus
// on the next question, the review page, and the answers onSubmit receives.
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { type Question, QuestionField, Questionnaire } from "@/registry/syncrobotic/ui/questionnaire"

const questions: Question[] = [
  {
    id: "zone",
    type: "single",
    title: "Which zone?",
    required: true,
    options: [
      { value: "a", label: "Dock A", description: "North" },
      { value: "b", label: "Dock B" },
    ],
  },
  {
    id: "checks",
    type: "multiple",
    title: "What did you check?",
    max: 2,
    options: [
      { value: "tyres", label: "Tyres" },
      { value: "lidar", label: "Lidar" },
      { value: "arm", label: "Arm" },
    ],
  },
  { id: "rating", type: "scale", title: "How did it go?", minLabel: "Badly", maxLabel: "Well" },
  { id: "notes", type: "text", title: "Anything else?", required: true, placeholder: "Notes" },
]

// The page switch waits for the leaving animation, or 400 ms when animations never run, then focuses on the next frame.
const settle = () =>
  act(() => {
    vi.advanceTimersByTime(400)
    vi.runOnlyPendingTimers()
  })
const next = () => fireEvent.click(screen.getByRole("button", { name: "Next" }))
const progress = () => screen.getByRole("progressbar", { name: "Progress" }).getAttribute("aria-valuenow")

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

describe("Questionnaire, paged", () => {
  it("shows where you are, and Back is off on the first question", () => {
    render(<Questionnaire questions={questions} onSubmit={vi.fn()} />)
    expect(screen.getByText("Question 1 of 4")).toBeTruthy()
    expect(screen.getByText("25 %")).toBeTruthy()
    expect(progress()).toBe("25")
    expect((screen.getByRole("button", { name: "Back" }) as HTMLButtonElement).disabled).toBe(true)
    expect(screen.getByText("North")).toBeTruthy()
  })

  it("blocks Next on an empty required question with a message, and focuses its first control", () => {
    render(<Questionnaire questions={questions} onSubmit={vi.fn()} />)
    next()
    settle()
    expect(screen.getByText("Answer this question to continue.")).toBeTruthy()
    expect(screen.getByText("Question 1 of 4")).toBeTruthy()
    expect(document.activeElement).toBe(screen.getAllByRole("radio")[0])
    expect(screen.getByRole("group").getAttribute("aria-invalid")).toBe("true")
  })

  it("clears the message once answered, then moves on and focuses the new question", () => {
    render(<Questionnaire questions={questions} onSubmit={vi.fn()} />)
    next()
    fireEvent.click(screen.getByRole("radio", { name: "Dock B" }))
    expect(screen.getByRole("group").getAttribute("aria-invalid")).toBeNull()
    next()
    settle()
    expect(screen.getByText("Question 2 of 4")).toBeTruthy()
    expect(progress()).toBe("50")
    expect(document.activeElement?.textContent).toContain("What did you check?")
    expect((screen.getByRole("button", { name: "Back" }) as HTMLButtonElement).disabled).toBe(false)
  })

  it("switches page as soon as the leaving animation ends", () => {
    const { container } = render(<Questionnaire questions={questions} defaultStep={1} onSubmit={vi.fn()} />)
    next()
    const step = container.querySelector("[tabindex='-1']")!
    expect(step.hasAttribute("inert")).toBe(true)
    fireEvent.animationEnd(step)
    expect(screen.getByText("Question 3 of 4")).toBeTruthy()
  })

  it("caps a multiple choice at max, and unticking frees it again", () => {
    render(<Questionnaire questions={questions} defaultStep={1} onSubmit={vi.fn()} />)
    expect(screen.getByText("Up to 2.")).toBeTruthy()
    const box = (name: string) => screen.getByRole("checkbox", { name }) as HTMLButtonElement
    fireEvent.click(box("Tyres"))
    fireEvent.click(box("Lidar"))
    expect(box("Arm").disabled).toBe(true)
    expect(box("Tyres").disabled).toBe(false)
    fireEvent.click(box("Tyres"))
    expect(box("Arm").disabled).toBe(false)
  })

  it("draws a scale as named points with its end labels", () => {
    render(<Questionnaire questions={questions} defaultStep={2} onSubmit={vi.fn()} />)
    const points = screen.getAllByRole("radio")
    expect(points.map((p) => p.getAttribute("aria-label"))).toEqual(["1", "2", "3", "4", "5"])
    expect(screen.getByText("Badly")).toBeTruthy()
    expect(screen.getByText("Well")).toBeTruthy()
    fireEvent.click(screen.getByRole("radio", { name: "4" }))
    expect(screen.getByRole("radio", { name: "4" }).getAttribute("aria-checked")).toBe("true")
  })

  it("does not count a whitespace-only text answer, and sends on the last page", () => {
    const onSubmit = vi.fn()
    render(<Questionnaire questions={questions} defaultAnswers={{ zone: "a" }} defaultStep={3} onSubmit={onSubmit} />)
    const box = screen.getByRole("textbox", { name: /Anything else\?/ })
    expect(box.getAttribute("aria-required")).toBe("true")
    expect(box.getAttribute("placeholder")).toBe("Notes")
    fireEvent.change(box, { target: { value: "   " } })
    fireEvent.click(screen.getByRole("button", { name: "Send answers" }))
    expect(onSubmit).not.toHaveBeenCalled()
    expect(box.getAttribute("aria-invalid")).toBe("true")
    fireEvent.change(box, { target: { value: "All good" } })
    fireEvent.click(screen.getByRole("button", { name: "Send answers" }))
    expect(onSubmit).toHaveBeenCalledWith({ zone: "a", notes: "All good" })
  })

  it("on the last page, a required question left empty earlier sends you back to it", () => {
    const onSubmit = vi.fn()
    render(<Questionnaire questions={questions} defaultAnswers={{ notes: "ok" }} defaultStep={3} onSubmit={onSubmit} />)
    fireEvent.click(screen.getByRole("button", { name: "Send answers" }))
    settle()
    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByText("Question 1 of 4")).toBeTruthy()
    expect(screen.getByText("Answer this question to continue.")).toBeTruthy()
  })

  it("Back goes to the previous question", () => {
    render(<Questionnaire questions={questions} defaultStep={2} onSubmit={vi.fn()} />)
    fireEvent.click(screen.getByRole("button", { name: "Back" }))
    settle()
    expect(screen.getByText("Question 2 of 4")).toBeTruthy()
  })
})

describe("Questionnaire, review page", () => {
  const answers = { zone: "b", checks: ["tyres", "lidar"], rating: 4, notes: "Fine" }

  it("lists every answer in words, with Not answered for a gap", () => {
    render(
      <Questionnaire
        questions={questions}
        review
        defaultStep={4}
        defaultAnswers={{ ...answers, rating: undefined }}
        onSubmit={vi.fn()}
      />,
    )
    expect(screen.getByText("Review")).toBeTruthy()
    expect(progress()).toBe("100")
    const list = screen.getByRole("list", { name: "Your answers" })
    const items = within(list).getAllByRole("listitem")
    expect(items.map((li) => li.textContent)).toEqual([
      "Which zone?Dock BEdit, question 1",
      "What did you check?Tyres, LidarEdit, question 2",
      "How did it go?Not answeredEdit, question 3",
      "Anything else?FineEdit, question 4",
    ])
  })

  it("writes a scale answer against its max, and falls back to the raw value for an unknown option", () => {
    render(
      <Questionnaire
        questions={questions}
        review
        defaultStep={4}
        defaultAnswers={{ ...answers, zone: "z", checks: ["gone"] }}
        onSubmit={vi.fn()}
      />,
    )
    expect(screen.getByText("4 of 5")).toBeTruthy()
    expect(screen.getByText("z")).toBeTruthy()
    expect(screen.getByText("gone")).toBeTruthy()
  })

  it("Edit opens that question, and the last question then leads back to the review", () => {
    render(<Questionnaire questions={questions} review defaultStep={4} defaultAnswers={answers} onSubmit={vi.fn()} />)
    fireEvent.click(screen.getByRole("button", { name: /question 3/ }))
    settle()
    expect(screen.getByText("Question 3 of 4")).toBeTruthy()
    expect(screen.getByRole("radio", { name: "4" }).getAttribute("aria-checked")).toBe("true")
  })

  it("the last question says Next, not Send, when a review follows", () => {
    const onSubmit = vi.fn()
    render(<Questionnaire questions={questions} review defaultStep={3} defaultAnswers={answers} onSubmit={onSubmit} />)
    next()
    settle()
    expect(screen.getByText("Review")).toBeTruthy()
    fireEvent.click(screen.getByRole("button", { name: "Send answers" }))
    expect(onSubmit).toHaveBeenCalledWith(answers)
  })
})

describe("Questionnaire, list mode", () => {
  it("checks every required question at once and focuses the first gap", () => {
    const onSubmit = vi.fn()
    render(<Questionnaire mode="list" questions={questions} onSubmit={onSubmit} />)
    fireEvent.click(screen.getByRole("button", { name: "Send answers" }))
    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getAllByText("Answer this question to continue.")).toHaveLength(2)
    expect(document.activeElement).toBe(screen.getAllByRole("radio")[0])
    expect(screen.queryByRole("progressbar")).toBeNull()
  })

  it("sends the answers once the required ones are filled", () => {
    const onSubmit = vi.fn()
    render(<Questionnaire mode="list" questions={questions} onSubmit={onSubmit} />)
    fireEvent.click(screen.getByRole("radio", { name: /Dock A/ }))
    fireEvent.click(screen.getByRole("checkbox", { name: "Arm" }))
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Done" } })
    fireEvent.click(screen.getByRole("button", { name: "Send answers" }))
    expect(onSubmit).toHaveBeenCalledWith({ zone: "a", checks: ["arm"], notes: "Done" })
  })
})

describe("Questionnaire labels", () => {
  it("submitLabel and requiredMessage win over labels", () => {
    render(
      <Questionnaire
        mode="list"
        questions={questions}
        submitLabel="Go"
        requiredMessage="Needed"
        labels={{ submit: "Ignored", required: "Ignored too" }}
        onSubmit={vi.fn()}
      />,
    )
    fireEvent.click(screen.getByRole("button", { name: "Go" }))
    expect(screen.getAllByText("Needed")).toHaveLength(2)
  })
})

describe("QuestionField on its own", () => {
  it("marks a required title for screen readers", () => {
    render(<QuestionField question={questions[0]!} value={undefined} onValueChange={vi.fn()} />)
    expect(screen.getByText("(required)", { exact: false }).className).toContain("sr-only")
  })

  it("a long scale keeps every point and reports numbers", () => {
    const onChange = vi.fn()
    render(
      <QuestionField
        question={{ id: "nps", type: "scale", title: "NPS", min: 0, max: 10 }}
        value={7}
        onValueChange={onChange}
      />,
    )
    expect(screen.getAllByRole("radio")).toHaveLength(11)
    fireEvent.click(screen.getByRole("radio", { name: "0" }))
    expect(onChange).toHaveBeenCalledWith(0)
  })

  it("still calls the deprecated onChange", () => {
    const onChange = vi.fn()
    render(
      <QuestionField
        question={{ id: "nps", type: "scale", title: "NPS", min: 0, max: 10 }}
        value={7}
        onChange={onChange}
      />,
    )
    fireEvent.click(screen.getByRole("radio", { name: "3" }))
    expect(onChange).toHaveBeenCalledWith(3)
  })
})
