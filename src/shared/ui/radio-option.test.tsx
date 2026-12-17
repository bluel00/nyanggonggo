// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { RadioOption } from "./radio-option";

afterEach(cleanup);

const classes = (element: Element) => element.className.split(" ");

describe("RadioOption", () => {
  it("누름은 움직임 줄이기면 줄어들지 않는다(motion-safe, #131)", () => {
    render(
      <RadioOption checked={false} onSelect={() => {}}>
        최신순
      </RadioOption>,
    );
    // 누름 효과는 버튼 안의 원(i)에 걸린다
    const circle = screen.getByRole("radio", { name: "최신순" }).querySelector("i")!;
    const list = classes(circle);
    expect(list).toContain("motion-safe:group-active:scale-press");
    expect(list).not.toContain("group-active:scale-press");
  });
});
