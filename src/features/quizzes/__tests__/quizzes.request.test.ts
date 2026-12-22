import { describe, expect, it } from "vitest";
import { toCurriculum } from "@/components/forms/useCurricula";
import { API_CURRICULA } from "@/test/api";
import { QUIZ } from "@/test/fixtures/quiz";
import { quizSubtitle, toCreateQuizBody } from "../quizzes.request";
import { QUIZ_INITIAL_VALUES } from "../quizzes.schema";

const curricula = API_CURRICULA.map(toCurriculum);
const values = {
  ...QUIZ_INITIAL_VALUES,
  curriculumId: "nigeria-nerdc",
  classLevel: "JSS 1",
  subjectId: "basic-science",
  lessonContent: "  Plants make food from light.  ",
};

describe("toCreateQuizBody", () => {
  it("sends the lesson text with the curriculum and subject by name", () => {
    expect(toCreateQuizBody(values, curricula)).toEqual({
      lessonContent: "Plants make food from light.",
      curriculum: "Nigeria (NERDC)",
      classLevel: "JSS 1",
      subject: "Basic Science",
      topic: undefined,
      multipleChoiceCount: 8,
      shortAnswerCount: 2,
    });
  });

  it("sends the question counts the teacher chose, as numbers", () => {
    const body = toCreateQuizBody(
      { ...values, multipleChoiceCount: "15", shortAnswerCount: "0" },
      curricula,
    );
    expect(body.multipleChoiceCount).toBe(15);
    expect(body.shortAnswerCount).toBe(0);
  });

  it("sends the topic only when the teacher gave one", () => {
    expect(toCreateQuizBody({ ...values, topic: " Photosynthesis " }, curricula).topic).toBe(
      "Photosynthesis",
    );
  });
});

describe("quizSubtitle", () => {
  it("joins subject, class and curriculum", () => {
    expect(quizSubtitle(QUIZ)).toBe("Basic Science · JSS 1 · Nigeria (NERDC)");
  });
});
