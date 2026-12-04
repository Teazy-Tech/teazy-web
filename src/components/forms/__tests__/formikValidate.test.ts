import { describe, expect, it } from "vitest";
import { z } from "zod";
import { formikValidate } from "../formikValidate";

const schema = z
  .object({
    email: z.string().min(1, "Enter your email").email("Enter a valid email"),
    school: z.object({ name: z.string().min(1, "Enter the school name") }),
    password: z.string(),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, "Passwords don't match");

describe("formikValidate", () => {
  it("returns undefined when the values are valid", async () => {
    const validate = formikValidate(schema);
    expect(
      await validate({ email: "a@b.co", school: { name: "X" }, password: "p", confirm: "p" }),
    ).toBeUndefined();
  });

  it("keeps the first message per field, nests by path and puts root issues under ''", async () => {
    const validate = formikValidate(schema);
    expect(
      await validate({ email: "", school: { name: "" }, password: "a", confirm: "b" }),
    ).toEqual({
      "": "Passwords don't match",
      email: "Enter your email",
      school: { name: "Enter the school name" },
    });
  });
});
