import * as React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { ChipGroup, formatCount } from "./chip-group";
import { Facets, FacetsDrawer, type Facet, type FacetValue } from "./facets";

const CHIPS = [
  { value: "all", label: "All", count: 67 },
  { value: "detection", label: "Detection", count: 42 },
  { value: "tracking", label: "Tracking", count: 18 },
  { value: "alerts", label: "Alerts", count: 7 },
  { value: "patrol", label: "Patrol", count: 12 },
];

function Single() {
  const [value, setValue] = React.useState("all");
  return <ChipGroup aria-label="Type" options={CHIPS} value={value} onValueChange={setValue} />;
}

function Multiple({ max }: { max?: number }) {
  const [value, setValue] = React.useState(["patrol"]);
  return <ChipGroup aria-label="Type" multiple options={CHIPS} value={value} onValueChange={setValue} max={max} />;
}

const FACETS: Facet[] = [
  {
    key: "sensor",
    label: "Sensor",
    options: [
      { value: "camera", label: "Camera", count: 4 },
      { value: "lidar", label: "Lidar", count: 9 },
      { value: "thermal", label: "Thermal", count: 0 },
      { value: "imu", label: "IMU", count: 8 },
    ],
  },
];

function Column() {
  const [value, setValue] = React.useState<FacetValue>({});
  return <Facets facets={FACETS} value={value} onValueChange={setValue} max={2} />;
}

function Phone() {
  const [value, setValue] = React.useState<FacetValue>({});
  return (
    <>
      <FacetsDrawer facets={FACETS} value={value} onValueChange={setValue} />
      <output>{JSON.stringify(value)}</output>
    </>
  );
}

describe("ChipGroup", () => {
  it("keeps one picked in single mode and puts the count in the name", () => {
    render(<Single />);
    const detection = screen.getByRole("button", { name: "Detection 42" });
    fireEvent.click(detection);
    expect(detection).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(detection);
    expect(detection).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "All 67" })).toHaveAttribute("aria-pressed", "false");
  });

  it("folds after max but keeps a picked chip, and opens on +N more", () => {
    render(<Multiple max={2} />);
    expect(screen.getByRole("button", { name: "Patrol 12" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Tracking 18" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "+2 more" }));
    fireEvent.click(screen.getByRole("button", { name: "Tracking 18" }));
    expect(screen.getByRole("button", { name: "Tracking 18" })).toHaveAttribute("aria-pressed", "true");
  });

  it("renders filter links with the current one marked", () => {
    render(
      <ChipGroup
        aria-label="Type"
        value="tracking"
        options={CHIPS.slice(0, 3).map((o) => ({ ...o, href: `?type=${o.value}` }))}
      />,
    );
    expect(screen.getByRole("link", { name: "Tracking 18" })).toHaveAttribute("aria-current", "page");
  });

  it("formats counts", () => {
    expect(formatCount(1234, "en")).toBe("1,234");
    expect(formatCount(12_400, "en")).toBe("12K");
  });
});

describe("Facets", () => {
  it("shows the first rows, Show all, disables empty rows and counts what is active", () => {
    render(<Column />);
    expect(screen.queryByRole("checkbox", { name: "Thermal" })).toBeNull();
    fireEvent.click(screen.getByRole("checkbox", { name: "Lidar" }));
    expect(screen.getByText("1 active")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Show all 4" }));
    expect(screen.getByRole("checkbox", { name: "Thermal" })).toBeDisabled();
  });

  it("applies the drawer's draft only on Done", () => {
    render(<Phone />);
    fireEvent.click(screen.getByRole("button", { name: "Filters" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Camera" }));
    expect(screen.getByText("{}")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Done" }));
    expect(screen.getByText('{"sensor":["camera"]}')).toBeInTheDocument();
  });
});
