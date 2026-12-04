import { existsSync } from "node:fs";
import { join } from "node:path";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ALL_TOOLS, PERSONAL_ITEMS, toolById } from "../nav";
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

describe("app routes", () => {
  /**
   * Pages still to build, with their owners. Remove an id when its page lands;
   * every other page in the sidebar and bottom bar must exist, so none 404s.
   */
  const NOT_BUILT_YET = new Set([
    "videos", // AI-17, Goodness
    "simplifier", // AI-16, Goodness
    "bulk-marking", // WEB-17, Goodness
  ]);
  const pages = [...ALL_TOOLS, ...PERSONAL_ITEMS].filter((item) => !NOT_BUILT_YET.has(item.id));

  it.each(pages.map((item) => [item.href]))("%s has a page, so it never 404s", (href) => {
    expect(existsSync(join(process.cwd(), "src/app/(app)", href, "page.tsx"))).toBe(true);
  });
});
