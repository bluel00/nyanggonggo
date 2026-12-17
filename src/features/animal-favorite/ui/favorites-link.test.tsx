// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { FavoritesLink } from "./favorites-link";

afterEach(cleanup);

const classes = (element: HTMLElement) => element.className.split(" ");

describe("FavoritesLink", () => {
  it("누름은 움직임 줄이기면 줄어들지 않는다(motion-safe, #131)", () => {
    render(<FavoritesLink />);
    const list = classes(screen.getByRole("link", { name: "관심 공고" }));
    expect(list).toContain("motion-safe:active:scale-press");
    expect(list).not.toContain("active:scale-press");
  });
});
