import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Dialog, DialogBody, DialogContent, DialogTitle } from "./dialog";

describe("Dialog panel", () => {
  it("renders the panel size with a scrolling body", () => {
    render(
      <Dialog open>
        <DialogContent size="panel">
          <DialogTitle>Pick</DialogTitle>
          <DialogBody>rows</DialogBody>
        </DialogContent>
      </Dialog>,
    );
    const body = screen.getByText("rows");
    expect(body).toHaveAttribute("data-slot", "dialog-body");
    expect(body.className).toContain("overflow-y-auto");
    expect(document.querySelector('[data-slot="dialog-content"]')).toHaveAttribute("data-size", "panel");
  });
});
