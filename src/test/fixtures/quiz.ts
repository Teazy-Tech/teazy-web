import type { Quiz } from "@/store/generated/api";

/** A saved quiz as `GET /quizzes/:id` sends it (AI-11): two multiple choice, one short answer. */
export const QUIZ: Quiz = {
  id: "22222222-2222-4222-8222-222222222222",
  title: "Photosynthesis quiz",
  curriculum: "Nigeria (NERDC)",
  subject: "Basic Science",
  classLevel: "JSS 1",
  topic: "Photosynthesis",
  language: "English",
  quiz: {
    multipleChoice: [
      {
        question: "What do plants need to make food?",
        options: { A: "Sunlight", B: "Sand", C: "Salt", D: "Smoke" },
        answer: "A",
      },
      {
        question: "Which gas do plants take in?",
        options: { A: "Oxygen", B: "Carbon dioxide", C: "Helium", D: "Neon" },
        answer: "B",
      },
    ],
    shortAnswer: [{ question: "Name the green substance in leaves.", answer: "Chlorophyll" }],
  },
  markingGuide: {
    totalMarks: 4,
    multipleChoice: [
      { number: 1, answer: "A", marks: 1 },
      { number: 2, answer: "B", marks: 1 },
    ],
    shortAnswer: [{ number: 3, modelAnswer: "Chlorophyll", marks: 2 }],
  },
  createdAt: "2026-12-14T08:00:00.000Z",
  updatedAt: "2026-12-14T08:00:00.000Z",
};
