import { describe, expect, it } from "vitest";
import { toCurriculum } from "@/components/forms/useCurricula";
import { API_CURRICULA } from "@/test/api";
import { pageUpload, subjectProfileFor, toCreateAssessmentBody } from "../assessment.request";
import { ASSESSMENT_INITIAL_VALUES } from "../assessment.schema";

const curricula = API_CURRICULA.map(toCurriculum);

describe("subjectProfileFor", () => {
  it.each([
    ["Mathematics", "math"],
    ["Further Mathematics", "math"],
    ["Basic Science", "sciences"],
    ["Physics", "sciences"],
    ["English Language", "english"],
    ["Literature in English", "literature"],
    ["Government", "history"],
    ["French", "languages"],
    ["Christian Religious Studies", "religious"],
    ["Home Economics", "general"],
  ])("%s is marked with %s guidance", (subject, profile) => {
    expect(subjectProfileFor(subject)).toBe(profile);
  });
});

describe("toCreateAssessmentBody", () => {
  const values = {
    ...ASSESSMENT_INITIAL_VALUES,
    curriculumId: "nigeria-nerdc",
    classLevel: "JSS 1",
    subjectId: "basic-science",
    assessmentType: "mid-term",
    markingStyle: "strict",
    questionPaper: "  1. Define photosynthesis.  ",
    markingScheme: "",
  };

  it("sends the curriculum and subject by name, with the marking choices", () => {
    expect(toCreateAssessmentBody(values, curricula)).toEqual({
      subject: "Basic Science",
      classLevel: "JSS 1",
      curriculum: "Nigeria (NERDC)",
      subjectProfile: "sciences",
      assessmentType: "Mid-term examination",
      markingStyle: "strict",
      questionPaper: "1. Define photosynthesis.",
      markingScheme: undefined,
    });
  });
});

describe("pageUpload", () => {
  it("puts the page in a multipart form as `file`, keeping its name", () => {
    const file = new File(["x"], "page2.jpg", { type: "image/jpeg" });
    const form = pageUpload(file) as unknown as FormData;
    expect(form).toBeInstanceOf(FormData);
    expect((form.get("file") as File).name).toBe("page2.jpg");
  });
});
