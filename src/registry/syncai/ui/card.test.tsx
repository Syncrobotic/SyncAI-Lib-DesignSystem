import { render, screen } from "@testing-library/react";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardMedia,
  CardTitle,
} from "./card";

describe("Card", () => {
  it("renders with default elevated variant and data attributes", () => {
    render(<Card data-testid="card">Content</Card>);
    const card = screen.getByTestId("card");
    expect(card).toHaveAttribute("data-slot", "card");
    expect(card).toHaveAttribute("data-variant", "elevated");
    expect(card).toHaveClass("shadow-(--cd-shadow)", "border-(--cd-border)", "bg-(--cd-bg)");
  });

  it("switches to a borderless fill for the flat variant", () => {
    render(
      <Card variant="flat" data-testid="card">
        Content
      </Card>,
    );
    const card = screen.getByTestId("card");
    expect(card).toHaveAttribute("data-variant", "flat");
    expect(card).not.toHaveClass("shadow-(--cd-shadow)");
    expect(card).not.toHaveClass("border");
  });

  it("uses a plain hairline border with no shadow for the outlined variant", () => {
    render(
      <Card variant="outlined" data-testid="card">
        Content
      </Card>,
    );
    const card = screen.getByTestId("card");
    expect(card).toHaveClass("border", "border-border");
    expect(card).not.toHaveClass("shadow-(--cd-shadow)");
  });

  it("adds a hover lift only when hoverable is set", () => {
    render(
      <Card hoverable data-testid="card">
        Content
      </Card>,
    );
    expect(screen.getByTestId("card")).toHaveClass("hover:shadow-e3", "hover:-translate-y-0.5");
  });

  it("composes header/title/description/action/content/footer with data-slot markers", () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>Deploy New Unit</CardTitle>
          <CardDescription>Configure the parameters for unit initialization.</CardDescription>
          <CardAction>
            <button type="button">More</button>
          </CardAction>
        </CardHeader>
        <CardContent>Body</CardContent>
        <CardFooter>Footer</CardFooter>
      </Card>,
    );
    expect(screen.getByText("Deploy New Unit")).toHaveAttribute("data-slot", "card-title");
    expect(screen.getByText("Configure the parameters for unit initialization.")).toHaveAttribute(
      "data-slot",
      "card-description",
    );
    expect(screen.getByText("More").closest('[data-slot="card-action"]')).toBeInTheDocument();
    expect(screen.getByText("Body")).toHaveAttribute("data-slot", "card-content");
    expect(screen.getByText("Footer")).toHaveAttribute("data-slot", "card-footer");
  });

  it("renders an optional status dot on CardMedia", () => {
    render(<CardMedia status="online" data-testid="media" />);
    const media = screen.getByTestId("media");
    const dot = media.querySelector('[data-slot="card-media-status"]');
    expect(dot).toHaveAttribute("data-status", "online");
    expect(dot).toHaveClass("bg-(--semantic-success)");
  });

  it("omits the status dot when none is passed", () => {
    render(<CardMedia data-testid="media" />);
    expect(screen.getByTestId("media").querySelector('[data-slot="card-media-status"]')).not.toBeInTheDocument();
  });

  it("merges a caller className with variant classes", () => {
    render(
      <Card className="mt-4" data-testid="card">
        Content
      </Card>,
    );
    expect(screen.getByTestId("card")).toHaveClass("mt-4");
  });
});
