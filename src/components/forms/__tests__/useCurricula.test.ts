import { describe, expect, it } from "vitest";
import { subjectsForClass } from "@/lib/curriculum";
import { toCurriculum } from "../useCurricula";

const NERDC = {
  id: "nigeria-nerdc",
  name: "Nigeria (NERDC)",
  country: "Nigeria",
  flag: "🇳🇬",
  terminology: { exam: "WAEC", class: "Class" },
  classLevels: ["JSS 1", "SS 1"],
  subjects: ["Basic Science", "Physics", "Physical & Health Education"],
  subjectsByClassLevel: {
    "JSS 1": ["Basic Science", "Physical & Health Education"],
    "SS 1": ["Physics"],
  },
};

describe("toCurriculum", () => {
  it("takes the country, the class wording and the subjects for each class from the API", () => {
    const curriculum = toCurriculum(NERDC);
    expect(curriculum).toEqual({
      id: "nigeria-nerdc",
      label: "Nigeria (NERDC)",
      country: "Nigeria",
      classTerm: "Class",
      classes: ["JSS 1", "SS 1"],
      subjects: [
        { id: "basic-science", label: "Basic Science" },
        { id: "physics", label: "Physics" },
        { id: "physical-health-education", label: "Physical & Health Education" },
      ],
      subjectsByClass: {
        "JSS 1": ["basic-science", "physical-health-education"],
        "SS 1": ["physics"],
      },
    });
  });

  it("uses the wording the API gives, whatever the class names look like", () => {
    const curriculum = toCurriculum({
      ...NERDC,
      id: "kenya-cbc",
      classLevels: ["Grade 7"],
      terminology: { exam: "KCSE", class: "Form" },
      subjectsByClassLevel: {},
    });
    expect(curriculum.classTerm).toBe("Form");
  });

  it("still works with an older API that doesn't send the new fields", () => {
    const curriculum = toCurriculum({
      id: "kenya-cbc",
      name: "Kenya CBC",
      classLevels: ["Grade 7"],
      subjects: ["Mathematics"],
    });
    expect(curriculum.classTerm).toBe("Grade");
    expect(curriculum.country).toBe("");
    expect(curriculum.subjectsByClass).toBeUndefined();
    // With no list per class, every subject is offered.
    expect(subjectsForClass(curriculum, "Grade 7").map((s) => s.label)).toEqual(["Mathematics"]);
  });
});

describe("subjectsForClass with the API's subjects per class", () => {
  const curriculum = toCurriculum(NERDC);

  it("offers exactly the subjects taught at the chosen class", () => {
    expect(subjectsForClass(curriculum, "JSS 1").map((s) => s.label)).toEqual([
      "Basic Science",
      "Physical & Health Education",
    ]);
    expect(subjectsForClass(curriculum, "SS 1").map((s) => s.label)).toEqual(["Physics"]);
  });

  it("offers every subject until a class is chosen", () => {
    expect(subjectsForClass(curriculum, null)).toHaveLength(3);
  });

  it("falls back to the school level for a class the API did not list", () => {
    const partial = { ...curriculum, subjectsByClass: { "SS 1": ["physics"] } };
    // JSS 1 isn't listed: the level-based rule applies, and these subjects have no levels, so all show.
    expect(subjectsForClass(partial, "JSS 1")).toHaveLength(3);
  });
});
