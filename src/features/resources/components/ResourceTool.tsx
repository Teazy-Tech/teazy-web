"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";
import { FormSkeleton, useCurricula } from "@/components/forms";
import { Skeleton } from "@/components/ui/skeleton";
import { apiErrorMessage } from "@/store/apiError";
import { api, useCreateResourceMutation, useGetResourceQuery } from "@/store/generated/api";
import { useAppDispatch } from "@/store/hooks";
import { toCreateResourceBody } from "../resources.request";
import type { ResourceKind } from "../resources.schema";
import { ResourceForm } from "./ResourceForm";
import { ResourceOutput } from "./ResourceOutput";

const PATH = { worksheet: "/worksheets", slides: "/slides", rubric: "/rubrics" } as const;

/**
 * The worksheet, slides and rubric pages (WEB-14): the form, then the saved
 * resource with its toolbar. Its id goes in the address (`/worksheets?id=…`),
 * so reloading, or opening it from the workspace, brings it back. The form is
 * hidden when printing. A resource of another kind (the workspace opens every
 * resource on the worksheet page) is sent to the page for its kind.
 */
function ResourceToolInner({ kind }: { kind: ResourceKind }) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const savedId = useSearchParams().get("id");
  const { curricula } = useCurricula();
  const [createResource] = useCreateResourceMutation();
  // `currentData` is empty while another resource loads, so the old one never flashes under a new address.
  const saved = useGetResourceQuery({ id: savedId ?? "" }, { skip: !savedId });
  const resource = saved.currentData?.data;
  const shown = resource?.kind === kind && resource.content ? resource : null;
  const elsewhere = resource && resource.kind !== kind ? PATH[resource.kind as ResourceKind] : null;

  useEffect(() => {
    if (resource && elsewhere) router.replace(`${elsewhere}?id=${resource.id}`, { scroll: false });
  }, [resource, elsewhere, router]);

  return (
    <div className="space-y-8">
      <div className="print:hidden">
        <ResourceForm
          kind={kind}
          onGenerate={async (values) => {
            const { data } = await createResource({
              createResourceBody: toCreateResourceBody(kind, values, curricula),
            }).unwrap();
            dispatch(api.util.invalidateTags(["usage", "workspace"]));
            router.replace(`${PATH[kind]}?id=${data.id}`, { scroll: false });
          }}
        />
      </div>
      {shown && <ResourceOutput key={shown.id} resource={shown} />}
      {savedId && saved.isFetching && !resource && (
        <Skeleton className="h-64 w-full rounded-xl" aria-label="Loading your work" />
      )}
      {savedId && saved.isError && (
        <p role="alert" className="text-destructive text-sm">
          {apiErrorMessage(saved.error)}
        </p>
      )}
      {resource && !elsewhere && !shown && (
        <p role="alert" className="text-destructive text-sm">
          {resource.kind === kind
            ? `This ${kind} has no content to show.`
            : `That isn't a ${kind} that can be shown here.`}
        </p>
      )}
    </div>
  );
}

export function ResourceTool({ kind }: { kind: ResourceKind }) {
  return (
    <Suspense fallback={<FormSkeleton fields={5} />}>
      <ResourceToolInner kind={kind} />
    </Suspense>
  );
}
