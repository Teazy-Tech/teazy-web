import type { Assessment, AssessmentPage } from "@/store/generated/api";

/** One script page, already read. Override what a test cares about. */
export function assessmentPage(over: Partial<AssessmentPage> = {}): AssessmentPage {
  return {
    id: "p1",
    position: 1,
    uploadPosition: 1,
    status: "read",
    mimeType: "image/jpeg",
    text: "1. (a) Photosynthesis is how plants make food.",
    unreadableReason: null,
    readError: null,
    sourcePage: null,
    width: 1600,
    height: 2200,
    ...over,
  };
}

/** A script that is read and waiting for the teacher to check it. */
export function assessment(over: Partial<Assessment> = {}): Assessment {
  return {
    id: "a1",
    title: "Basic Science script",
    studentName: "Ada Obi",
    subject: "Basic Science",
    classLevel: "JSS 1",
    curriculum: "Nigeria (NERDC)",
    assessmentType: "Mixed examination script",
    markingStyle: "standard",
    language: "English",
    state: "ocr_done",
    pages: [assessmentPage()],
    pageOrder: { inOrder: true, suggestedOrder: null },
    flags: [],
    marking: null as unknown as Assessment["marking"],
    markingError: null,
    reviews: [],
    humanMarks: null,
    reviewedAt: null,
    releasedAt: null,
    createdAt: "2026-12-20T10:00:00.000Z",
    updatedAt: "2026-12-20T10:05:00.000Z",
    ...over,
  };
}

/** A marked script with two questions. */
export function markedAssessment(over: Partial<Assessment> = {}): Assessment {
  return assessment({
    state: "marked",
    marking: {
      total: 5,
      maxTotal: 8,
      percentage: 62.5,
      grade: "B",
      confidence: 80,
      manualReviewRecommended: false,
      summary: "A good attempt with one missing step.",
      perQuestion: [
        {
          questionId: "1a",
          number: "1a",
          awarded: 3,
          max: 4,
          studentAnswer: "Plants make food",
          feedback: "Add the role of light.",
        },
        {
          questionId: "1b",
          number: "1b",
          awarded: 2,
          max: 4,
          studentAnswer: "In the leaf",
          feedback: null,
        },
      ],
      strengths: [],
      improvements: [],
      teacherComment: "",
    },
    ...over,
  });
}
