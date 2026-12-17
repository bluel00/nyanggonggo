// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Chip } from "./chip";

afterEach(cleanup);

const classes = (element: HTMLElement) => element.className.split(" ");

describe("Chip", () => {
  it("누름은 움직임 줄이기면 줄어들지 않는다(motion-safe, #131)", () => {
    render(<Chip>보호중</Chip>);
    const list = classes(screen.getByRole("button", { name: "보호중" }));
    expect(list).toContain("motion-safe:active:not-disabled:scale-press");
    expect(list).not.toContain("active:not-disabled:scale-press");
  });
});
