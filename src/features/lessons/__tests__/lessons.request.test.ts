import { describe, expect, it } from "vitest";
import { toCurriculum } from "@/components/forms/useCurricula";
import { API_CURRICULA } from "@/test/api";
import { LESSON_INITIAL_VALUES } from "../lessons.schema";
import { lessonSubtitle, toCreateLessonBody } from "../lessons.request";

const curricula = API_CURRICULA.map(toCurriculum);
const values = {
  ...LESSON_INITIAL_VALUES,
  curriculumId: "nigeria-nerdc",
  classLevel: "JSS 1",
  subjectId: "basic-science",
  topic: "  Photosynthesis ",
  teachingStyle: "activity",
};

describe("toCreateLessonBody", () => {
  it("sends the curriculum and subject by name, as POST /lessons expects", () => {
    expect(toCreateLessonBody(values, curricula)).toMatchObject({
      environment: "classroom",
      curriculum: "Nigeria (NERDC)",
      classLevel: "JSS 1",
      subject: "Basic Science",
      topic: "Photosynthesis",
      teachingStyle: "Activity-based",
      duration: "40 minutes",
      language: "English",
    });
  });

  it("leaves out optional text the teacher didn't fill in, and renames 'Anything else?'", () => {
    const empty = toCreateLessonBody(values, curricula);
    expect(empty.objectives).toBeUndefined();
    expect(empty.additionalInstructions).toBeUndefined();

    const filled = toCreateLessonBody(
      { ...values, objectives: " Add fractions ", instructions: "Use bottle tops" },
      curricula,
    );
    expect(filled.objectives).toBe("Add fractions");
    expect(filled.additionalInstructions).toBe("Use bottle tops");
  });
});

describe("lessonSubtitle", () => {
  it("joins what is known", () => {
    expect(
      lessonSubtitle({ subject: "Basic Science", classLevel: "JSS 1", curriculum: null }),
    ).toBe("Basic Science · JSS 1");
  });
});
