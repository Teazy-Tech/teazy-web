import { baseApi as api } from "../baseApi";
export const addTagTypes = ["curriculum", "me"] as const;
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
export const { useListCurriculaQuery, useGetMeQuery, useUpdateMeMutation } =
  injectedRtkApi;
