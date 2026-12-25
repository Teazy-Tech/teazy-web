import { describe, expect, it } from "vitest";
import { assessment, assessmentPage } from "@/test/fixtures/assessment";
import {
  canConfirm,
  flagWhere,
  isChecking,
  isWorking,
  moveItem,
  pageProblem,
} from "../assessment.status";

describe("isWorking", () => {
  it("is true while a page is being read or the script is being marked", () => {
    expect(
      isWorking(assessment({ pages: [assessmentPage({ status: "pending", text: null })] })),
    ).toBe(true);
    expect(isWorking(assessment({ state: "marking" }))).toBe(true);
  });

  it("is false when everything is read, unreadable or failed, or the script is waiting for the teacher", () => {
    expect(isWorking(assessment())).toBe(false);
    expect(isWorking(assessment({ pages: [assessmentPage({ status: "unreadable" })] }))).toBe(
      false,
    );
    const failed = assessmentPage({
      status: "pending",
      readError: { code: "INTERNAL", message: "x", at: "2026-12-20T10:00:00.000Z" },
    });
    expect(isWorking(assessment({ pages: [failed] }))).toBe(false);
    expect(isWorking(assessment({ state: "marked" }))).toBe(false);
  });
});

describe("isChecking and canConfirm", () => {
  it("covers the states before the teacher confirms", () => {
    for (const state of ["uploaded", "ocr_pending", "ocr_failed", "ocr_done"] as const) {
      expect(isChecking(state)).toBe(true);
    }
    for (const state of ["teacher_checked", "marking", "marked", "reviewed", "released"] as const) {
      expect(isChecking(state)).toBe(false);
    }
  });

  it("needs at least one page and every page read", () => {
    expect(canConfirm([])).toBe(false);
    expect(canConfirm([assessmentPage(), assessmentPage({ id: "p2", status: "pending" })])).toBe(
      false,
    );
    expect(canConfirm([assessmentPage(), assessmentPage({ id: "p2", status: "unreadable" })])).toBe(
      false,
    );
    expect(canConfirm([assessmentPage(), assessmentPage({ id: "p2" })])).toBe(true);
  });
});

describe("pageProblem", () => {
  it("says nothing about a page that read fine", () => {
    expect(pageProblem(assessmentPage())).toBeNull();
  });

  it("explains an unreadable page in plain words", () => {
    expect(
      pageProblem(assessmentPage({ status: "unreadable", unreadableReason: "NO_READABLE_TEXT" })),
    ).toMatch(/couldn't read any writing/);
    expect(
      pageProblem(assessmentPage({ status: "unreadable", unreadableReason: "EMPTY_FILE" })),
    ).toMatch(/empty/);
  });

  it("explains a page whose reading failed", () => {
    const at = "2026-12-20T10:00:00.000Z";
    expect(
      pageProblem(
        assessmentPage({
          status: "pending",
          readError: { code: "PROVIDER_UNAVAILABLE", message: "x", at },
        }),
      ),
    ).toMatch(/busy/);
    expect(
      pageProblem(
        assessmentPage({ status: "pending", readError: { code: "INTERNAL", message: "x", at } }),
      ),
    ).toMatch(/Something went wrong/);
  });
});

describe("flagWhere", () => {
  it("names the page and question", () => {
    expect(flagWhere({ page: 2, question: "3b" })).toBe("Page 2, question 3b");
    expect(flagWhere({ page: null, question: "3b" })).toBe("Question 3b");
    expect(flagWhere({ page: 4, question: null })).toBe("Page 4");
    expect(flagWhere({ page: null, question: null })).toBe("Whole script");
  });
});

describe("moveItem", () => {
  it("swaps with a neighbour and stays inside the list", () => {
    expect(moveItem(["a", "b", "c"], 1, -1)).toEqual(["b", "a", "c"]);
    expect(moveItem(["a", "b", "c"], 1, 1)).toEqual(["a", "c", "b"]);
    expect(moveItem(["a", "b", "c"], 0, -1)).toEqual(["a", "b", "c"]);
    expect(moveItem(["a", "b", "c"], 2, 1)).toEqual(["a", "b", "c"]);
  });
});
