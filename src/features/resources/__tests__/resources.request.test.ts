import { describe, expect, it } from "vitest";
import type { Curriculum } from "@/lib/curriculum";
import { toCreateResourceBody } from "../resources.request";

const curricula = [
  {
    id: "nigeria-nerdc",
    label: "Nigeria (NERDC)",
    classLevels: ["JSS 1"],
    subjects: [{ id: "mathematics", label: "Mathematics" }],
  },
] as unknown as Curriculum[];

const values = {
  curriculumId: "nigeria-nerdc",
  classLevel: "JSS 1",
  subjectId: "mathematics",
  topic: " Fractions ",
  details: "Focus on word problems.",
};

describe("toCreateResourceBody", () => {
  it("names the subject and class, and folds the question count into the details", () => {
    expect(
      toCreateResourceBody("worksheet", { ...values, questionCount: "10" }, curricula),
    ).toEqual({
      kind: "worksheet",
      topic: "Fractions",
      subject: "Mathematics",
      level: "JSS 1",
      details: "Number of questions: 10. Focus on word problems.",
    });
  });

  it("says how many slides, and how many levels a rubric has", () => {
    expect(
      toCreateResourceBody("slides", { ...values, slideCount: "8", details: "" }, curricula)
        .details,
    ).toBe("Number of slides: 8.");
    expect(
      toCreateResourceBody(
        "rubric",
        { ...values, assignmentType: "essay", levels: "4", details: "" },
        curricula,
      ).details,
    ).toBe("Assignment type: Essay. 4 performance levels.");
  });
});
