"use client";

import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorSummary, Form, SubmitButton, TextField } from "@/components/forms";
import { apiErrorMessage } from "@/store/apiError";
import { useGetMeQuery, useUpdateMeMutation } from "@/store/generated/api";
import { useSession } from "@/store/hooks";
import { profileSchema } from "../account.schema";

/** Name and email, from `GET /me`; the name is saved with `PATCH /me` (API-06). */
export function ProfileForm() {
  const { user: sessionUser } = useSession();
  const { data, isLoading } = useGetMeQuery();
  const [updateMe] = useUpdateMeMutation();
  const profile = data?.data;
  const email = profile?.email ?? sessionUser?.email;

  return (
    <section aria-labelledby="account-profile" className="bg-card rounded-xl border p-5 sm:p-6">
      <h2 id="account-profile" className="text-navy text-lg font-semibold">
        Profile
      </h2>
      {email && (
        <p className="text-muted-foreground mt-1 text-sm">
          Signed in as <span className="text-foreground font-medium">{email}</span>
        </p>
      )}
      {isLoading ? (
        <Skeleton className="mt-5 h-32 w-full rounded-lg" aria-label="Loading your profile" />
      ) : (
        <Form
          schema={profileSchema}
          initialValues={{ displayName: profile?.displayName ?? "" }}
          enableReinitialize
          aria-label="Profile"
          className="mt-5"
          onSubmit={async (values, helpers) => {
            helpers.setStatus(undefined);
            try {
              await updateMe({ updateProfileBody: values }).unwrap();
              toast.success("Profile saved.");
            } catch (error) {
              helpers.setStatus({ formError: apiErrorMessage(error) });
            }
          }}
        >
          <ErrorSummary title="We couldn't save your profile" />
          <TextField
            name="displayName"
            label="Your name"
            required
            autoComplete="name"
            maxLength={100}
          />
          <SubmitButton pendingLabel="Saving…" className="self-start">
            Save profile
          </SubmitButton>
        </Form>
      )}
    </section>
  );
}
