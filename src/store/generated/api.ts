import { baseApi as api } from "../baseApi";
export const addTagTypes = [
  "documents",
  "assessments",
  "lessons",
  "curriculum",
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
      createAssessment: build.mutation<
        CreateAssessmentApiResponse,
        CreateAssessmentApiArg
      >({
        query: (queryArg) => ({
          url: `/assessments`,
          method: "POST",
          body: queryArg.createAssessmentBody,
        }),
        invalidatesTags: ["assessments"],
      }),
      listAssessments: build.query<
        ListAssessmentsApiResponse,
        ListAssessmentsApiArg
      >({
        query: (queryArg) => ({
          url: `/assessments`,
          params: {
            state: queryArg.state,
            cursor: queryArg.cursor,
            limit: queryArg.limit,
          },
        }),
        providesTags: ["assessments"],
      }),
      getAssessment: build.query<GetAssessmentApiResponse, GetAssessmentApiArg>(
        {
          query: (queryArg) => ({ url: `/assessments/${queryArg.id}` }),
          providesTags: ["assessments"],
        },
      ),
      deleteAssessment: build.mutation<
        DeleteAssessmentApiResponse,
        DeleteAssessmentApiArg
      >({
        query: (queryArg) => ({
          url: `/assessments/${queryArg.id}`,
          method: "DELETE",
        }),
        invalidatesTags: ["assessments"],
      }),
      addAssessmentPage: build.mutation<
        AddAssessmentPageApiResponse,
        AddAssessmentPageApiArg
      >({
        query: (queryArg) => ({
          url: `/assessments/${queryArg.id}/pages`,
          method: "POST",
          body: queryArg.assessmentPageUploadBody,
        }),
        invalidatesTags: ["assessments"],
      }),
      replaceAssessmentPage: build.mutation<
        ReplaceAssessmentPageApiResponse,
        ReplaceAssessmentPageApiArg
      >({
        query: (queryArg) => ({
          url: `/assessments/${queryArg.id}/pages/${queryArg.pageId}`,
          method: "PUT",
          body: queryArg.assessmentPageUploadBody,
        }),
        invalidatesTags: ["assessments"],
      }),
      removeAssessmentPage: build.mutation<
        RemoveAssessmentPageApiResponse,
        RemoveAssessmentPageApiArg
      >({
        query: (queryArg) => ({
          url: `/assessments/${queryArg.id}/pages/${queryArg.pageId}`,
          method: "DELETE",
        }),
        invalidatesTags: ["assessments"],
      }),
      getAssessmentPageImage: build.query<
        GetAssessmentPageImageApiResponse,
        GetAssessmentPageImageApiArg
      >({
        query: (queryArg) => ({
          url: `/assessments/${queryArg.id}/pages/${queryArg.pageId}/image`,
        }),
        providesTags: ["assessments"],
      }),
      confirmAssessment: build.mutation<
        ConfirmAssessmentApiResponse,
        ConfirmAssessmentApiArg
      >({
        query: (queryArg) => ({
          url: `/assessments/${queryArg.id}/confirm`,
          method: "POST",
          body: queryArg.confirmAssessmentBody,
        }),
        invalidatesTags: ["assessments"],
      }),
      markAssessment: build.mutation<
        MarkAssessmentApiResponse,
        MarkAssessmentApiArg
      >({
        query: (queryArg) => ({
          url: `/assessments/${queryArg.id}/mark`,
          method: "POST",
        }),
        invalidatesTags: ["assessments"],
      }),
      updateAssessmentMarks: build.mutation<
        UpdateAssessmentMarksApiResponse,
        UpdateAssessmentMarksApiArg
      >({
        query: (queryArg) => ({
          url: `/assessments/${queryArg.id}/marks`,
          method: "PATCH",
          body: queryArg.updateAssessmentMarksBody,
        }),
        invalidatesTags: ["assessments"],
      }),
      approveAssessment: build.mutation<
        ApproveAssessmentApiResponse,
        ApproveAssessmentApiArg
      >({
        query: (queryArg) => ({
          url: `/assessments/${queryArg.id}/approve`,
          method: "POST",
        }),
        invalidatesTags: ["assessments"],
      }),
      releaseAssessment: build.mutation<
        ReleaseAssessmentApiResponse,
        ReleaseAssessmentApiArg
      >({
        query: (queryArg) => ({
          url: `/assessments/${queryArg.id}/release`,
          method: "POST",
        }),
        invalidatesTags: ["assessments"],
      }),
      setAssessmentHumanMarks: build.mutation<
        SetAssessmentHumanMarksApiResponse,
        SetAssessmentHumanMarksApiArg
      >({
        query: (queryArg) => ({
          url: `/assessments/${queryArg.id}/human-marks`,
          method: "PUT",
          body: queryArg.assessmentHumanMarksBody,
        }),
        invalidatesTags: ["assessments"],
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
      listCurricula: build.query<ListCurriculaApiResponse, ListCurriculaApiArg>(
        {
          query: () => ({ url: `/curricula` }),
          providesTags: ["curriculum"],
        },
      ),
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
      deleteWorkspaceVideo: build.mutation<
        DeleteWorkspaceVideoApiResponse,
        DeleteWorkspaceVideoApiArg
      >({
        query: (queryArg) => ({
          url: `/workspace/video/${queryArg.id}`,
          method: "DELETE",
        }),
        invalidatesTags: ["workspace"],
      }),
    }),
    overrideExisting: false,
  });
export { injectedRtkApi as api };
export type ReadDocumentTextApiResponse =
  /** status 200 The upload was read; its text is ready. */ DocumentTextResponse;
export type ReadDocumentTextApiArg = {
  ocrUploadBody: OcrUploadBody;
};
export type CreateAssessmentApiResponse =
  /** status 201 The new script, in state uploaded with no pages. */ AssessmentResponse;
export type CreateAssessmentApiArg = {
  createAssessmentBody: CreateAssessmentBody;
};
export type ListAssessmentsApiResponse =
  /** status 200 Your scripts. Pass `meta.nextCursor` as `cursor` for the next page. */ AssessmentListResponse;
export type ListAssessmentsApiArg = {
  /** Only scripts in this state. */
  state?: AssessmentState & any;
  /** Opaque cursor from `meta.nextCursor`. */
  cursor?: string;
  limit?: number;
};
export type GetAssessmentApiResponse =
  /** status 200 The script. */ AssessmentResponse;
export type GetAssessmentApiArg = {
  id: string;
};
export type DeleteAssessmentApiResponse = unknown;
export type DeleteAssessmentApiArg = {
  id: string;
};
export type AddAssessmentPageApiResponse =
  /** status 202 The new pages, in state pending, in upload order. Poll GET /assessments/{id} until each is read or unreadable; new flags appear on the script. */ AssessmentPagesResponse;
export type AddAssessmentPageApiArg = {
  id: string;
  assessmentPageUploadBody: AssessmentPageUploadBody;
};
export type ReplaceAssessmentPageApiResponse =
  /** status 202 The page, back in state pending. Poll GET /assessments/{id} for the reading. */ AssessmentPageResponse;
export type ReplaceAssessmentPageApiArg = {
  id: string;
  pageId: string;
  assessmentPageUploadBody: AssessmentPageUploadBody;
};
export type RemoveAssessmentPageApiResponse = unknown;
export type RemoveAssessmentPageApiArg = {
  id: string;
  pageId: string;
};
export type GetAssessmentPageImageApiResponse =
  /** status 200 The page file, with its own Content-Type. Cache it privately; it never changes. */ Blob;
export type GetAssessmentPageImageApiArg = {
  id: string;
  pageId: string;
};
export type ConfirmAssessmentApiResponse =
  /** status 200 The script, now teacher_checked. */ AssessmentResponse;
export type ConfirmAssessmentApiArg = {
  id: string;
  confirmAssessmentBody: ConfirmAssessmentBody;
};
export type MarkAssessmentApiResponse =
  /** status 202 The script, now in state marking. Poll GET /assessments/{id} until it is marked. If no model could mark it, it goes back to teacher_checked with markingError set and no quota used. */ AssessmentResponse;
export type MarkAssessmentApiArg = {
  id: string;
};
export type UpdateAssessmentMarksApiResponse =
  /** status 200 The script with the new marks and total. */ AssessmentResponse;
export type UpdateAssessmentMarksApiArg = {
  id: string;
  updateAssessmentMarksBody: UpdateAssessmentMarksBody;
};
export type ApproveAssessmentApiResponse =
  /** status 200 The script, now reviewed. */ AssessmentResponse;
export type ApproveAssessmentApiArg = {
  id: string;
};
export type ReleaseAssessmentApiResponse =
  /** status 200 The script, now released. */ AssessmentResponse;
export type ReleaseAssessmentApiArg = {
  id: string;
};
export type SetAssessmentHumanMarksApiResponse =
  /** status 200 The script with the examiner comparison. */ AssessmentResponse;
export type SetAssessmentHumanMarksApiArg = {
  id: string;
  assessmentHumanMarksBody: AssessmentHumanMarksBody;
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
export type ListCurriculaApiResponse =
  /** status 200 All curricula. Responses are public and cached for one hour. */ CurriculaResponse;
export type ListCurriculaApiArg = void;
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
export type DeleteWorkspaceVideoApiResponse = unknown;
export type DeleteWorkspaceVideoApiArg = {
  /** Video job id from a workspace item. */
  id: string;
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
export type ErrorBody = {
  code: string;
  message: string;
  details?: any;
  requestId?: string;
};
export type ErrorEnvelope = {
  error: ErrorBody;
};
export type OcrUploadBody = {
  /** Handwritten page(s): JPEG, PNG, WebP, HEIC/HEIF or PDF, up to 10 MB and 20 PDF pages. Send one script page per request so a failed page can be retried or removed on its own. */
  file: Blob;
};
export type AssessmentState =
  | "uploaded"
  | "ocr_pending"
  | "ocr_failed"
  | "ocr_done"
  | "teacher_checked"
  | "marking"
  | "marked"
  | "reviewed"
  | "released";
export type AssessmentPage = {
  id: string;
  /** Current order, from 1. */
  position: number;
  /** Order the page was uploaded in; never changes. */
  uploadPosition: number;
  /** An unreadable page can be retried with a new photo or removed. */
  status: "pending" | "read" | "unreadable";
  mimeType: string;
  /** The teacher-confirmed text if any, else the first reading; null until read. */
  text: string | null;
  unreadableReason:
    | ("EMPTY_FILE" | "UNRECOGNISED_CONTENT" | "NO_READABLE_TEXT" | null)
    | ("EMPTY_FILE" | "UNRECOGNISED_CONTENT" | "NO_READABLE_TEXT" | null);
  /** Set when the reading failed (the page stays pending). Retry with PUT, or remove the page. */
  readError: {
    /** PROVIDER_UNAVAILABLE: every model failed. INTERNAL: anything else. */
    code: "PROVIDER_UNAVAILABLE" | "INTERNAL";
    message: string;
    at: string;
  } | null;
  /** Page number inside the uploaded PDF, or null for a photo. */
  sourcePage: number | null;
  width: number | null;
  height: number | null;
};
export type AssessmentFlag = {
  id: string;
  kind:
    | "unclear_handwriting"
    | "unclear_symbol"
    | "diagram"
    | "code_indentation"
    | "uncertain_criterion"
    | "scheme_interpretation"
    | "alternative_method"
    | "carried_forward_error"
    | "photo_quality"
    | "reading_disagreement"
    | "page_order"
    | "total_mismatch"
    | "allocation_mismatch"
    | "low_confidence";
  source: "reading" | "page_order" | "photo" | "marking";
  /** Page position, or null for the whole script. */
  page: number | null;
  /** As on the script, e.g. "2b", or null. */
  question: string | null;
  excerpt: string | null;
  /** Why the teacher should check it, in plain words. */
  reason: string;
};
export type AssessmentQuestionMark = {
  /** Normalised id, e.g. "1a". */
  questionId: string;
  /** As the marker wrote it. */
  number: string;
  awarded: number;
  max: number;
  studentAnswer: string | null;
  feedback: string | null;
};
export type AssessmentMarking = {
  /** Recomputed on the server from the question marks. */
  total: number;
  maxTotal: number;
  percentage: number;
  grade: string;
  confidence: number;
  manualReviewRecommended: boolean;
  summary: string;
  perQuestion: AssessmentQuestionMark[];
  strengths: string[];
  improvements: string[];
  teacherComment: string;
};
export type AssessmentMarkReview = {
  questionId: string;
  reviewerId: string;
  changedAt: string;
  oldAwarded: number;
  newAwarded: number;
  reason: string;
};
export type AssessmentAgreement = {
  questions: {
    questionId: string;
    ai: number | null;
    human: number | null;
    max: number | null;
    /** AI minus human. */
    difference: number | null;
  }[];
  aiTotal: number;
  humanTotal: number;
  totalDifference: number;
  exactQuestions: number;
  comparedQuestions: number;
};
export type Assessment = {
  id: string;
  title: string;
  studentName: string | null;
  subject: string;
  classLevel: string;
  curriculum: string | null;
  assessmentType: string | null;
  markingStyle: "strict" | "standard" | "lenient";
  language: string;
  state: AssessmentState;
  pages: AssessmentPage[];
  /** The page-order check, once every page is read. */
  pageOrder: {
    inOrder: boolean;
    /** Page ids in the suggested order, when one can be suggested. */
    suggestedOrder: string[] | null;
  } | null;
  flags: AssessmentFlag[];
  marking: AssessmentMarking & (object | null);
  /** Set when the last marking failed; the script is back in teacher_checked and uses no quota. */
  markingError: {
    /** PROVIDER_UNAVAILABLE: every model failed. INTERNAL: anything else. */
    code: "PROVIDER_UNAVAILABLE" | "INTERNAL";
    message: string;
    at: string;
  } | null;
  /** Every mark change, oldest first. */
  reviews: AssessmentMarkReview[];
  humanMarks: {
    examiner: string | null;
    agreement: AssessmentAgreement;
  } | null;
  reviewedAt: string | null;
  releasedAt: string | null;
  createdAt: string;
  updatedAt: string;
};
export type AssessmentResponse = {
  data: Assessment;
};
export type CreateAssessmentBody = {
  subject: string;
  classLevel: string;
  curriculum?: string;
  /** Which subject guidance the marker gets. Defaults to general. */
  subjectProfile?:
    | "math"
    | "sciences"
    | "english"
    | "literature"
    | "geography"
    | "history"
    | "languages"
    | "religious"
    | "general";
  assessmentType?: string;
  markingStyle?: "strict" | "standard" | "lenient";
  language?: string;
  studentName?: string;
  /** Defaults to "<subject> script". */
  title?: string;
  folderId?: string;
  questionPaper?: string;
  /** Authoritative when given. */
  markingScheme?: string;
  /** Question id → maximum mark, e.g. {"1a": 4}. Overrides the marker's maximums. */
  schemeAllocations?: {
    [key: string]: number;
  };
};
export type AssessmentSummary = {
  id: string;
  title: string;
  studentName: string | null;
  subject: string;
  classLevel: string;
  state: AssessmentState;
  createdAt: string;
  updatedAt: string;
  total: number | null;
  maxTotal: number | null;
  flagCount: number;
};
export type AssessmentListResponse = {
  data: AssessmentSummary[];
  meta: {
    nextCursor: string | null;
  };
};
export type AssessmentPagesResponse = {
  data: AssessmentPage[];
};
export type AssessmentPageUploadBody = {
  /** A photo of one page (JPEG, PNG, WebP, HEIC/HEIF), or a PDF of up to 20 pages, which is split into one page per PDF page. Up to 10 MB. PUT takes a photo or a one-page PDF. */
  file: Blob;
};
export type AssessmentPageResponse = {
  data: AssessmentPage;
};
export type ConfirmAssessmentBody = {
  /** Every page id, in the order to mark them. Send the suggested order to apply it. */
  pageOrder: string[];
  /** Teacher-corrected text for pages the reading got wrong. */
  corrections?: {
    pageId: string;
    text: string;
  }[];
};
export type UpdateAssessmentMarksBody = {
  changes: {
    questionId: string;
    awarded: number;
    reason: string;
  }[];
};
export type AssessmentHumanMarksBody = {
  /** Who marked it, e.g. a name or role. */
  examiner?: string;
  total: number;
  perQuestion: {
    questionId: string;
    awarded: number;
  }[];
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
export type CurriculumTerminology = {
  /** Wording for an exam, e.g. "Examination" or "Assessment". */
  exam: string;
  /** Wording for a class, e.g. "Class" or "Grade". */
  class: string;
};
export type Curriculum = {
  id: string;
  name: string;
  country: string;
  flag: string;
  terminology: CurriculumTerminology;
  classLevels: string[];
  /** Canonical subject names for the whole curriculum. Names are the stable identifier used by lessons and workspace filters. */
  subjects: string[];
  /** Subjects taught at each class level from classLevels, keyed by the exact class label. */
  subjectsByClassLevel: {
    [key: string]: string[];
  };
};
export type CurriculaResponse = {
  data: Curriculum[];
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
  "lesson" | "quiz" | "assessment" | "resource" | "marking-scheme" | "video";
export type WorkspaceType =
  | "lesson"
  | "quiz"
  | "assessment"
  | "marking-scheme"
  | "worksheet"
  | "slides"
  | "rubric"
  | "simplification"
  | "video"
  | "resource";
export type WorkspaceItem = {
  kind: WorkspaceKind;
  type: WorkspaceType;
  /** Item id; UUID for saved_* rows, video job id for videos. */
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
  useReadDocumentTextMutation,
  useCreateAssessmentMutation,
  useListAssessmentsQuery,
  useGetAssessmentQuery,
  useDeleteAssessmentMutation,
  useAddAssessmentPageMutation,
  useReplaceAssessmentPageMutation,
  useRemoveAssessmentPageMutation,
  useGetAssessmentPageImageQuery,
  useConfirmAssessmentMutation,
  useMarkAssessmentMutation,
  useUpdateAssessmentMarksMutation,
  useApproveAssessmentMutation,
  useReleaseAssessmentMutation,
  useSetAssessmentHumanMarksMutation,
  useCreateLessonMutation,
  useGetLessonQuery,
  useUpdateLessonMutation,
  useDeleteLessonMutation,
  useCreateLessonImagesMutation,
  useListCurriculaQuery,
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
  useDeleteWorkspaceVideoMutation,
} = injectedRtkApi;
