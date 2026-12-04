import { describe, expect, it } from "vitest";
import { toCurriculum } from "../useCurricula";

describe("toCurriculum", () => {
  it("maps the API curriculum to the form's shape", () => {
    expect(
      toCurriculum({
        id: "nigeria-nerdc",
        name: "Nigeria (NERDC)",
        classLevels: ["JSS 1", "SS 1"],
        subjects: ["Basic Science", "Physical & Health Education"],
      }),
    ).toEqual({
      id: "nigeria-nerdc",
      label: "Nigeria (NERDC)",
      country: "",
      classTerm: "Class",
      classes: ["JSS 1", "SS 1"],
      subjects: [
        { id: "basic-science", label: "Basic Science" },
        { id: "physical-health-education", label: "Physical & Health Education" },
      ],
    });
  });

  it("uses Grade wording when the classes are grades", () => {
    expect(
      toCurriculum({ id: "kenya-cbc", name: "Kenya CBC", classLevels: ["Grade 7"], subjects: [] })
        .classTerm,
    ).toBe("Grade");
  });
});
