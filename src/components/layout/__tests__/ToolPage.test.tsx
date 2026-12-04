import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { toolById } from "../nav";
import { ToolPage } from "../ToolPage";

describe("ToolPage", () => {
  it("titles the page from nav.ts", () => {
    render(
      <ToolPage item={toolById("quizzes")}>
        <p>form</p>
      </ToolPage>,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Quiz generator" })).toBeInTheDocument();
    expect(screen.getByText(toolById("quizzes").description)).toBeInTheDocument();
    expect(screen.queryByText("Coming soon")).toBeNull();
  });

  it("says up front when the tool isn't connected yet", () => {
    render(
      <ToolPage item={toolById("videos")} connected={false} notConnectedText="Not live yet.">
        <p>form</p>
      </ToolPage>,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Coming soonNot live yet.");
  });
});
