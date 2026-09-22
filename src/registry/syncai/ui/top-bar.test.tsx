import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { TopBar, TopBarLink, topBarVariants } from "./top-bar";

/* The bar's six compositions differ only in what sits inside them, so what is
 * worth pinning is the shell's two axes and the one piece of state the parts
 * carry: which link is the current page. */

describe("TopBar", () => {
  it("keeps the file's two heights on the size axis", () => {
    // 854:11335 is 72 tall; the bars without a chip or a field (389:10116,
    // 854:11618) are 64.
    expect(topBarVariants({ size: "lg" })).toContain("h-18");
    expect(topBarVariants({ size: "md" })).toContain("h-16");
    expect(topBarVariants({})).toContain("h-18");
  });

  it("only frosts on the glass surface", () => {
    expect(topBarVariants({ surface: "glass" })).toContain("backdrop-blur-[12px]");
    expect(topBarVariants({ surface: "transparent" })).toContain("bg-transparent");
    expect(topBarVariants({ surface: "transparent" })).not.toContain("backdrop-blur");
    expect(topBarVariants({ surface: "solid" })).toContain("bg-(--tbar-bg)");
  });

  it("marks the selected link as the current page", () => {
    render(
      <TopBar>
        <TopBarLink href="#a">Foundations</TopBarLink>
        <TopBarLink href="#b" active>
          Components
        </TopBarLink>
      </TopBar>,
    );

    const resting = screen.getByText("Foundations");
    const selected = screen.getByText("Components");

    // The rule is on both so their baselines line up; only the selected one
    // colours it in, and only it is announced as the current page.
    expect(resting.className).toContain("border-transparent");
    expect(resting).not.toHaveAttribute("aria-current");
    expect(selected.className).toContain("border-(--tbar-link-active-line)");
    expect(selected).toHaveAttribute("aria-current", "page");
    expect(selected).toHaveAttribute("data-active");
  });
});
