import type { Resource, Rubric, SlideDeck, Worksheet } from "@/store/generated/api";

const base = {
  metadata: { topic: "Fractions", subject: "Mathematics", level: "JSS 1" },
  createdAt: "2026-12-14T08:00:00.000Z",
  updatedAt: "2026-12-14T08:00:00.000Z",
};
const blank = {
  marks: 0,
  lines: 0,
  options: [],
  left: [],
  right: [],
  items: [],
  labels: [],
  tableHeaders: [],
  tableRows: [],
  imagePrompt: "",
  answer: "",
};

const worksheet: Worksheet = {
  title: "Adding fractions",
  subject: "Mathematics",
  level: "JSS 1",
  topic: "Fractions",
  ageBand: "secondary",
  instructions: "Answer every question.",
  totalMarks: 3,
  sections: [
    {
      heading: "Section A",
      instructions: "Choose the best answer.",
      format: "mcq",
      questions: [
        { ...blank, prompt: "What is 1/2 + 1/2?", marks: 1, options: ["1", "2", "3"], answer: "A" },
      ],
    },
    {
      heading: "Section B",
      instructions: "",
      format: "short",
      questions: [{ ...blank, prompt: "Add 1/4 and 1/4.", marks: 2, lines: 3, answer: "1/2" }],
    },
  ],
};

const slides: SlideDeck = {
  title: "Photosynthesis",
  subtitle: "How plants make food",
  slides: [
    {
      title: "Sunlight",
      bullets: ["Plants need light", "Light is energy"],
      notes: "Ask what plants need.",
      imagePrompt: "A leaf in sunlight",
    },
  ],
};

const rubric: Rubric = {
  title: "Essay rubric",
  levels: ["Beginning", "Proficient"],
  criteria: [{ name: "Argument", weight: 60, descriptors: ["Unclear", "Clear and supported"] }],
};

/** Saved resources as `GET /resources/:id` sends them (AI-12). */
export const WORKSHEET: Resource = {
  ...base,
  id: "33333333-3333-4333-8333-333333333333",
  kind: "worksheet",
  title: "Adding fractions",
  content: worksheet,
};
export const SLIDES: Resource = {
  ...base,
  id: "44444444-4444-4444-8444-444444444444",
  kind: "slides",
  title: "Photosynthesis",
  content: slides,
};
export const RUBRIC: Resource = {
  ...base,
  id: "55555555-5555-4555-8555-555555555555",
  kind: "rubric",
  title: "Essay rubric",
  content: rubric,
};
