import { getIn, setIn, type FormikErrors } from "formik";
import type { z } from "zod";

/**
 * Turns a Zod schema into Formik's `validate` function: the first message per
 * field, nested by path, and root-level issues under the "" key.
 *
 * Replaces `zod-formik-adapter`, which loads Zod through CommonJS
 * `require("zod/v4")`. Bundlers can't trim that, so every page with a form
 * shipped all of Zod, every locale included (about 70 KB compressed).
 */
export function formikValidate<S extends z.ZodType>(schema: S) {
  return async (values: z.input<S>): Promise<FormikErrors<z.input<S>> | undefined> => {
    const result = await schema.safeParseAsync(values);
    if (result.success) return undefined;

    let errors: Record<string, unknown> = {};
    for (const issue of result.error.issues) {
      const path = issue.path.map(String).join(".");
      if (!path) {
        errors[""] ??= issue.message;
      } else if (getIn(errors, path) === undefined) {
        errors = setIn(errors, path, issue.message);
      }
    }
    return errors as FormikErrors<z.input<S>>;
  };
}
