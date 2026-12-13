import { baseApi as api } from "../baseApi";
export const addTagTypes = ["curriculum", "me", "usage"] as const;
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
      getUsage: build.query<GetUsageApiResponse, GetUsageApiArg>({
        query: () => ({ url: `/usage` }),
        providesTags: ["usage"],
      }),
    }),
    overrideExisting: false,
  });
export { injectedRtkApi as api };
export type ListCurriculaApiResponse =
  /** status 200 All curricula. */ CurriculaResponse;
export type ListCurriculaApiArg = void;
export type GetMeApiResponse =
  /** status 200 The signed-in user's profile. */ ProfileResponse;
export type GetMeApiArg = void;
export type UpdateMeApiResponse =
  /** status 200 The updated profile. */ ProfileResponse;
export type UpdateMeApiArg = {
  updateProfileBody: UpdateProfileBody;
};
export type GetUsageApiResponse =
  /** status 200 The signed-in user's plan, allowances and what's used. */ UsageResponse;
export type GetUsageApiArg = void;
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
export const {
  useListCurriculaQuery,
  useGetMeQuery,
  useUpdateMeMutation,
  useGetUsageQuery,
} = injectedRtkApi;
