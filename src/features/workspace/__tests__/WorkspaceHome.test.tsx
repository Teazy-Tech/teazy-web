import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { WorkspaceHome } from "..";

describe("WorkspaceHome", () => {
  it("shows an empty state that links to every tool", () => {
    render(<WorkspaceHome />);
    expect(screen.getByRole("heading", { name: "Nothing saved here yet" })).toBeInTheDocument();
    const links = within(screen.getByRole("list", { name: "Create something" })).getAllByRole(
      "link",
    );
    expect(links.map((l) => l.getAttribute("href"))).toEqual([
      "/lessons",
      "/quizzes",
      "/worksheets",
      "/slides",
      "/rubrics",
      "/videos",
      "/simplifier",
      "/assessment",
    ]);
  });
});
