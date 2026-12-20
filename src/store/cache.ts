import { api } from "./generated/api";

const MINUTE = 60;

/**
 * How long each response stays in the cache after the last component using it
 * unmounts (RTK Query's default is 60 s, which makes every page change refetch).
 * Anything a teacher changes is still refreshed at once by the tags in the
 * contract (`invalidatesTags`), so a longer life only saves repeat requests.
 *
 * - Curricula are reference data that changes a few times a year.
 * - Profile and usage change only when the teacher saves or generates, and both
 *   are invalidated when that happens.
 * - Saved items and lists are invalidated by every create, edit and delete.
 */
api.enhanceEndpoints({
  endpoints: {
    listCurricula: { keepUnusedDataFor: 60 * MINUTE },
    getMe: { keepUnusedDataFor: 10 * MINUTE },
    getUsage: { keepUnusedDataFor: 5 * MINUTE },
    listWorkspace: { keepUnusedDataFor: 5 * MINUTE },
    getLesson: { keepUnusedDataFor: 10 * MINUTE },
    getQuiz: { keepUnusedDataFor: 10 * MINUTE },
    getResource: { keepUnusedDataFor: 10 * MINUTE },
  },
});
