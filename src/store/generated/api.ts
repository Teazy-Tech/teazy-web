import { baseApi as api } from "../baseApi";
export const addTagTypes = [
  "curriculum",
  "documents",
  "lessons",
  "me",
  "quizzes",
  "resources",
  "usage",
  "workspace",
] as const;
const injectedRtkApi = api
  .enhanceEndpoints({
    addTagTypes,
  })
  .injectEndpoints({
    endpoints: (build) => ({
      listCurricula: build.query<ListCurriculaApiResponse, ListCurriculaApiArg>(
        {
          query: () => ({ url: `/curricula` }),
          providesTags: ["curriculum"],
        },
      ),
      readDocumentText: build.mutation<
        ReadDocumentTextApiResponse,
        ReadDocumentTextApiArg
      >({
        query: (queryArg) => ({
          url: `/documents/ocr`,
          method: "POST",
          body: queryArg.ocrUploadBody,
        }),
        invalidatesTags: ["documents"],
      }),
      createLesson: build.mutation<CreateLessonApiResponse, CreateLessonApiArg>(
        {
          query: (queryArg) => ({
            url: `/lessons`,
            method: "POST",
            body: queryArg.createLessonBody,
          }),
          invalidatesTags: ["lessons"],
        },
      ),
      getLesson: build.query<GetLessonApiResponse, GetLessonApiArg>({
        query: (queryArg) => ({ url: `/lessons/${queryArg.id}` }),
        providesTags: ["lessons"],
      }),
      updateLesson: build.mutation<UpdateLessonApiResponse, UpdateLessonApiArg>(
        {
          query: (queryArg) => ({
            url: `/lessons/${queryArg.id}`,
            method: "PATCH",
            body: queryArg.updateLessonBody,
          }),
          invalidatesTags: ["lessons"],
        },
      ),
      deleteLesson: build.mutation<DeleteLessonApiResponse, DeleteLessonApiArg>(
        {
          query: (queryArg) => ({
            url: `/lessons/${queryArg.id}`,
            method: "DELETE",
          }),
          invalidatesTags: ["lessons"],
        },
      ),
      createLessonImages: build.mutation<
        CreateLessonImagesApiResponse,
        CreateLessonImagesApiArg
      >({
        query: (queryArg) => ({
          url: `/lessons/${queryArg.id}/images`,
          method: "POST",
        }),
        invalidatesTags: ["lessons"],
      }),
      getMe: build.query<GetMeApiResponse, GetMeApiArg>({
        query: () => ({ url: `/me` }),
        providesTags: ["me"],
      }),
      updateMe: build.mutation<UpdateMeApiResponse, UpdateMeApiArg>({
        query: (queryArg) => ({
          url: `/me`,
          method: "PATCH",
          body: queryArg.updateProfileBody,
        }),
        invalidatesTags: ["me"],
      }),
      createQuiz: build.mutation<CreateQuizApiResponse, CreateQuizApiArg>({
        query: (queryArg) => ({
          url: `/quizzes`,
          method: "POST",
          body: queryArg.createQuizBody,
        }),
        invalidatesTags: ["quizzes"],
      }),
      listQuizzes: build.query<ListQuizzesApiResponse, ListQuizzesApiArg>({
        query: () => ({ url: `/quizzes` }),
        providesTags: ["quizzes"],
      }),
      getQuiz: build.query<GetQuizApiResponse, GetQuizApiArg>({
        query: (queryArg) => ({ url: `/quizzes/${queryArg.id}` }),
        providesTags: ["quizzes"],
      }),
      updateQuiz: build.mutation<UpdateQuizApiResponse, UpdateQuizApiArg>({
        query: (queryArg) => ({
          url: `/quizzes/${queryArg.id}`,
          method: "PATCH",
          body: queryArg.updateQuizBody,
        }),
        invalidatesTags: ["quizzes"],
      }),
      deleteQuiz: build.mutation<DeleteQuizApiResponse, DeleteQuizApiArg>({
        query: (queryArg) => ({
          url: `/quizzes/${queryArg.id}`,
          method: "DELETE",
        }),
        invalidatesTags: ["quizzes"],
      }),
      createResource: build.mutation<
        CreateResourceApiResponse,
        CreateResourceApiArg
      >({
        query: (queryArg) => ({
          url: `/resources`,
          method: "POST",
          body: queryArg.createResourceBody,
        }),
        invalidatesTags: ["resources"],
      }),
      listResources: build.query<ListResourcesApiResponse, ListResourcesApiArg>(
        {
          query: (queryArg) => ({
            url: `/resources`,
            params: {
              kind: queryArg.kind,
            },
          }),
          providesTags: ["resources"],
        },
      ),
      createResourceImages: build.mutation<
        CreateResourceImagesApiResponse,
        CreateResourceImagesApiArg
      >({
        query: (queryArg) => ({
          url: `/resources/images`,
          method: "POST",
          body: queryArg.resourceImagesBody,
        }),
        invalidatesTags: ["resources"],
      }),
      getResource: build.query<GetResourceApiResponse, GetResourceApiArg>({
        query: (queryArg) => ({ url: `/resources/${queryArg.id}` }),
        providesTags: ["resources"],
      }),
      updateResource: build.mutation<
        UpdateResourceApiResponse,
        UpdateResourceApiArg
      >({
        query: (queryArg) => ({
          url: `/resources/${queryArg.id}`,
          method: "PATCH",
          body: queryArg.updateResourceBody,
        }),
        invalidatesTags: ["resources"],
      }),
      deleteResource: build.mutation<
        DeleteResourceApiResponse,
        DeleteResourceApiArg
      >({
        query: (queryArg) => ({
          url: `/resources/${queryArg.id}`,
          method: "DELETE",
        }),
        invalidatesTags: ["resources"],
      }),
      getUsage: build.query<GetUsageApiResponse, GetUsageApiArg>({
        query: () => ({ url: `/usage` }),
        providesTags: ["usage"],
      }),
      listWorkspace: build.query<ListWorkspaceApiResponse, ListWorkspaceApiArg>(
        {
          query: (queryArg) => ({
            url: `/workspace`,
            params: {
              kind: queryArg.kind,
              q: queryArg.q,
              curriculum: queryArg.curriculum,
              class: queryArg["class"],
              subject: queryArg.subject,
              cursor: queryArg.cursor,
              limit: queryArg.limit,
            },
          }),
          providesTags: ["workspace"],
        },
      ),
      deleteWorkspaceItem: build.mutation<
        DeleteWorkspaceItemApiResponse,
        DeleteWorkspaceItemApiArg
      >({
        query: (queryArg) => ({
          url: `/workspace/${queryArg.kind}/${queryArg.id}`,
          method: "DELETE",
        }),
        invalidatesTags: ["workspace"],
      }),
    }),
    overrideExisting: false,
  });
export { injectedRtkApi as api };
export type ListCurriculaApiResponse =
  /** status 200 All curricula. */ CurriculaResponse;
export type ListCurriculaApiArg = void;
export type ReadDocumentTextApiResponse =
  /** status 200 The upload was read; its text is ready. */ DocumentTextResponse;
export type ReadDocumentTextApiArg = {
  ocrUploadBody: OcrUploadBody;
};
export type CreateLessonApiResponse =
  /** status 200 `text/event-stream` of LessonStreamEvent: `event: delta` lines with text, then `event: done` with the saved lesson (or `event: error`). A failed generation uses no quota. */ LessonStreamEvent;
export type CreateLessonApiArg = {
  createLessonBody: CreateLessonBody;
};
export type GetLessonApiResponse = /** status 200 The lesson. */ LessonResponse;
export type GetLessonApiArg = {
  id: string;
};
export type UpdateLessonApiResponse =
  /** status 200 The updated lesson. */ LessonResponse;
export type UpdateLessonApiArg = {
  id: string;
  updateLessonBody: UpdateLessonBody;
};
export type DeleteLessonApiResponse = unknown;
export type DeleteLessonApiArg = {
  id: string;
};
export type CreateLessonImagesApiResponse =
  /** status 200 Three diagrams. */ LessonImagesResponse;
export type CreateLessonImagesApiArg = {
  id: string;
};
export type GetMeApiResponse =
  /** status 200 The signed-in user's profile. */ ProfileResponse;
export type GetMeApiArg = void;
export type UpdateMeApiResponse =
  /** status 200 The updated profile. */ ProfileResponse;
export type UpdateMeApiArg = {
  updateProfileBody: UpdateProfileBody;
};
export type CreateQuizApiResponse =
  /** status 201 The saved quiz with its marking guide. */ QuizResponse;
export type CreateQuizApiArg = {
  createQuizBody: CreateQuizBody;
};
export type ListQuizzesApiResponse =
  /** status 200 Your quizzes. */ QuizListResponse;
export type ListQuizzesApiArg = void;
export type GetQuizApiResponse = /** status 200 The quiz. */ QuizResponse;
export type GetQuizApiArg = {
  id: string;
};
export type UpdateQuizApiResponse =
  /** status 200 The updated quiz. */ QuizResponse;
export type UpdateQuizApiArg = {
  id: string;
  updateQuizBody: UpdateQuizBody;
};
export type DeleteQuizApiResponse = unknown;
export type DeleteQuizApiArg = {
  id: string;
};
export type CreateResourceApiResponse =
  /** status 201 The saved resource. */ ResourceResponse;
export type CreateResourceApiArg = {
  createResourceBody: CreateResourceBody;
};
export type ListResourcesApiResponse =
  /** status 200 Your resources. */ ResourceListResponse;
export type ListResourcesApiArg = {
  kind?: "worksheet" | "slides" | "rubric";
};
export type CreateResourceImagesApiResponse =
  /** status 200 The pictures. */ ResourceImagesResponse;
export type CreateResourceImagesApiArg = {
  resourceImagesBody: ResourceImagesBody;
};
export type GetResourceApiResponse =
  /** status 200 The resource. */ ResourceResponse;
export type GetResourceApiArg = {
  id: string;
};
export type UpdateResourceApiResponse =
  /** status 200 The updated resource. */ ResourceResponse;
export type UpdateResourceApiArg = {
  id: string;
  updateResourceBody: UpdateResourceBody;
};
export type DeleteResourceApiResponse = unknown;
export type DeleteResourceApiArg = {
  id: string;
};
export type GetUsageApiResponse =
  /** status 200 The signed-in user's plan, allowances and what's used. */ UsageResponse;
export type GetUsageApiArg = void;
export type ListWorkspaceApiResponse =
  /** status 200 A page of workspace items and the cursor for the next page. */ WorkspaceListResponse;
export type ListWorkspaceApiArg = {
  /** Limit the mixed list to one kind. */
  kind?: WorkspaceKind & any;
  /** Case-insensitive search across the item's title and metadata. */
  q?: string;
  curriculum?: string;
  /** Class / grade level. */
  class?: string;
  subject?: string;
  /** Opaque cursor from `meta.nextCursor`. */
  cursor?: string;
  limit?: number;
};
export type DeleteWorkspaceItemApiResponse = unknown;
export type DeleteWorkspaceItemApiArg = {
  /** Which saved table an item comes from. */
  kind: WorkspaceKind;
  id: string;
};
export type Curriculum = {
  id: string;
  name: string;
  classLevels: string[];
  subjects: string[];
};
export type CurriculaResponse = {
  data: Curriculum[];
};
export type ErrorBody = {
  code: string;
  message: string;
  details?: any;
  requestId?: string;
};
export type ErrorEnvelope = {
  error: ErrorBody;
};
export type DocumentMimeType =
  | "image/jpeg"
  | "image/png"
  | "image/webp"
  | "image/heic"
  | "image/heif"
  | "application/pdf";
export type DocumentText = {
  /** Only a readable upload is ready; an unreadable one returns UNREADABLE_UPLOAD. */
  status: "ready";
  /** Transcribed text, pages in order, paragraph breaks kept. */
  text: string;
  mimeType: DocumentMimeType & any;
  characters: number;
  /** 1 for an image. For a PDF, its page count, or null when the file does not show it. */
  pageCount: number | null;
};
export type DocumentTextResponse = {
  data: DocumentText;
};
export type OcrUploadBody = {
  /** Handwritten page(s): JPEG, PNG, WebP, HEIC/HEIF or PDF, up to 10 MB and 20 PDF pages. Send one script page per request so a failed page can be retried or removed on its own. */
  file: Blob;
};
export type Lesson = {
  id: string;
  title: string;
  curriculum: string | null;
  subject: string | null;
  classLevel: string | null;
  topic: string | null;
  language: string | null;
  content: string;
  createdAt: string;
  updatedAt: string;
};
export type LessonStreamEvent =
  | {
      event: "delta";
      data: {
        text: string;
      };
    }
  | {
      event: "done";
      data: {
        data: Lesson;
      };
    }
  | {
      event: "error";
      data: ErrorEnvelope;
    };
export type CreateLessonBody = {
  environment?: "classroom" | "online";
  /** Curriculum name from GET /curricula, e.g. "Nigeria (NERDC)". */
  curriculum?: string;
  subject: string;
  /** Required for classroom lessons. */
  classLevel?: string;
  topic: string;
  duration?: string;
  teachingStyle?: string;
  objectives?: string;
  additionalInstructions?: string;
  language?: string;
  /** Required for online lessons. */
  ageGroup?: string;
  /** Required for online lessons, e.g. Zoom. */
  platform?: string;
  /** Defaults to "<subject>: <topic>". */
  title?: string;
};
export type LessonResponse = {
  data: Lesson;
};
export type UpdateLessonBody = {
  title?: string;
  content?: string;
};
export type LessonImagesResponse = {
  data: {
    /** Three diagram data URLs (base64 PNG or JPEG); null where a picture failed. */
    images: (string | null)[];
  };
};
export type Profile = {
  id: string;
  email: string | null;
  displayName: string | null;
  role: "admin" | "user";
  createdAt: string;
  updatedAt: string;
};
export type ProfileResponse = {
  data: Profile;
};
export type UpdateProfileBody = {
  displayName?: string;
};
export type QuizContent = {
  multipleChoice: {
    question: string;
    options: {
      A: string;
      B: string;
      C: string;
      D: string;
    };
    answer: "A" | "B" | "C" | "D";
  }[];
  shortAnswer: {
    question: string;
    answer: string;
  }[];
};
export type QuizMarkingGuide = {
  totalMarks: number;
  multipleChoice: {
    number: number;
    answer: "A" | "B" | "C" | "D";
    marks: number;
  }[];
  shortAnswer: {
    number: number;
    modelAnswer: string;
    marks: number;
  }[];
};
export type Quiz = {
  id: string;
  title: string;
  curriculum: string | null;
  subject: string | null;
  classLevel: string | null;
  topic: string | null;
  language: string | null;
  quiz: QuizContent;
  markingGuide: QuizMarkingGuide;
  createdAt: string;
  updatedAt: string;
};
export type QuizResponse = {
  data: Quiz;
};
export type CreateQuizBody = {
  /** The lesson text. Only the first 4,000 characters are used. */
  lessonContent: string;
  subject: string;
  classLevel: string;
  curriculum?: string;
  topic?: string;
  language?: string;
  /** Defaults to "<subject> quiz" or "<topic> quiz". */
  title?: string;
  /** How many multiple-choice questions to generate. Defaults to 8. */
  multipleChoiceCount?: number;
  /** How many short-answer questions to generate. Defaults to 2. */
  shortAnswerCount?: number;
};
export type QuizListResponse = {
  data: Quiz[];
};
export type UpdateQuizBody = {
  title?: string;
  quiz?: QuizContent;
};
export type Worksheet = {
  title: string;
  subject: string;
  level: string;
  topic: string;
  ageBand: "early" | "primary" | "secondary" | "university";
  instructions: string;
  totalMarks: number;
  sections: {
    heading: string;
    instructions: string;
    format:
      | "mcq"
      | "fill_blank"
      | "short"
      | "long"
      | "matching"
      | "true_false"
      | "labelling"
      | "maths"
      | "table"
      | "drawing"
      | "tracing"
      | "sequencing";
    questions: {
      prompt: string;
      marks: number;
      lines: number;
      options: string[];
      left: string[];
      right: string[];
      items: string[];
      labels: string[];
      tableHeaders: string[];
      tableRows: string[][];
      imagePrompt: string;
      answer: string;
      [key: string]: any;
    }[];
  }[];
};
export type SlideDeck = {
  title: string;
  subtitle: string;
  slides: {
    title: string;
    bullets: string[];
    notes: string;
    imagePrompt: string;
  }[];
};
export type Rubric = {
  title: string;
  levels: string[];
  criteria: {
    name: string;
    weight: number;
    descriptors: string[];
  }[];
};
export type Resource = {
  id: string;
  /** worksheet, slides or rubric. */
  kind: string;
  title: string;
  content: Worksheet | SlideDeck | Rubric | null;
  metadata: {
    topic?: string;
    subject?: string;
    level?: string;
    audience?: string;
  };
  createdAt: string;
  updatedAt: string;
};
export type ResourceResponse = {
  data: Resource;
};
export type CreateResourceBody = {
  kind: "worksheet" | "slides" | "rubric";
  topic: string;
  subject?: string;
  /** Class or level, e.g. JSS 1. */
  level?: string;
  /** Extra details, e.g. the number or type of questions. */
  details?: string;
  /** Teacher notes or lesson text to build from. */
  notes?: string;
  audience?: "k12" | "higher-ed";
  /** Defaults to the generated title. */
  title?: string;
};
export type ResourceListResponse = {
  data: Resource[];
};
export type ResourceImagesResponse = {
  data: {
    /** One PNG data URL per prompt, in order; null where that picture failed. */
    images: (string | null)[];
  };
};
export type ResourceImagesBody = {
  /** One picture description per slide or question. */
  prompts: string[];
  topic: string;
  style?: "slides" | "worksheet";
};
export type UpdateResourceBody = {
  title?: string;
  /** The full edited resource; must match the schema for the resource's kind. */
  content?: {
    [key: string]: any;
  };
};
export type UsagePlan = "free" | "standard" | "pro";
export type Allowance = {
  /** Uses counted in the current period. */
  used: number;
  /** Uses allowed per period; `null` = unlimited. */
  limit: number | null;
  /** `limit - used`, never below 0; `null` = unlimited. */
  remaining: number | null;
};
export type VideoAllowance = Allowance & {
  /** Purchased video credits left, usable beyond the monthly limit. */
  credits: number;
};
export type FeatureUsage = {
  /** First day of the current calendar month (UTC). */
  periodStart: string;
  /** When these counters reset: start of next month. */
  resetsAt: string;
  lesson: Allowance;
  quiz: Allowance;
  worksheet: Allowance;
  slides: Allowance;
  video: VideoAllowance;
};
export type AssessmentUsage = {
  /** Start of the assessment period: the calendar month, or for Assessment Pro the 30 days before the subscription's period end. */
  periodStart: string;
  resetsAt: string;
  /** Scripts uploaded for marking in this period. */
  used: number;
  /** Free 2, Teazy AI Pro 40, Assessment Pro 1000. */
  limit: number;
  remaining: number;
  /** Purchased assessment credits left. */
  packRemaining: number;
};
export type Usage = {
  plan: UsagePlan;
  features: FeatureUsage;
  assessment: AssessmentUsage;
};
export type UsageResponse = {
  data: Usage;
};
export type WorkspaceKind =
  "lesson" | "quiz" | "assessment" | "resource" | "marking-scheme";
export type WorkspaceItem = {
  kind: WorkspaceKind;
  id: string;
  title: string;
  curriculum: string | null;
  subject: string | null;
  classLevel: string | null;
  createdAt: string;
  updatedAt: string;
};
export type WorkspaceListResponse = {
  data: WorkspaceItem[];
  meta: {
    nextCursor: string | null;
  };
};
export const {
  useListCurriculaQuery,
  useReadDocumentTextMutation,
  useCreateLessonMutation,
  useGetLessonQuery,
  useUpdateLessonMutation,
  useDeleteLessonMutation,
  useCreateLessonImagesMutation,
  useGetMeQuery,
  useUpdateMeMutation,
  useCreateQuizMutation,
  useListQuizzesQuery,
  useGetQuizQuery,
  useUpdateQuizMutation,
  useDeleteQuizMutation,
  useCreateResourceMutation,
  useListResourcesQuery,
  useCreateResourceImagesMutation,
  useGetResourceQuery,
  useUpdateResourceMutation,
  useDeleteResourceMutation,
  useGetUsageQuery,
  useListWorkspaceQuery,
  useDeleteWorkspaceItemMutation,
} = injectedRtkApi;
