import { env } from "@/lib/env";
import { getAccessToken } from "@/lib/supabase/token";
import { baseApi } from "@/store/baseApi";

export interface PageImage {
  /** An object URL for the photo, good until the tab closes. */
  url: string;
  isPdf: boolean;
}

/**
 * A script page's photo, for showing beside its reading. An `<img>` can't send
 * the sign-in token, so the file is fetched with it and handed to the page as
 * an object URL. A page never changes once uploaded, so the answer is kept for
 * the whole visit (the API says to cache it).
 */
export const assessmentImages = baseApi.injectEndpoints({
  endpoints: (build) => ({
    pageImage: build.query<PageImage, { id: string; pageId: string }>({
      keepUnusedDataFor: 3600,
      async queryFn({ id, pageId }) {
        try {
          const token = await getAccessToken();
          const response = await fetch(
            `${env.NEXT_PUBLIC_API_URL}/assessments/${id}/pages/${pageId}/image`,
            { headers: token ? { Authorization: `Bearer ${token}` } : {} },
          );
          if (!response.ok) {
            return { error: { status: response.status, code: "PAGE_IMAGE", message: null } };
          }
          const blob = await response.blob();
          return {
            data: { url: URL.createObjectURL(blob), isPdf: blob.type === "application/pdf" },
          };
        } catch {
          return { error: { status: 0, code: "NETWORK_ERROR", message: null } };
        }
      },
    }),
  }),
});

export const { usePageImageQuery } = assessmentImages;
