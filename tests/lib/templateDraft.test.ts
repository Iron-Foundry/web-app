import { describe, expect, test } from "bun:test";
import { draftProblem, emptyField, resolvedFields, slugify } from "@/components/members/surveys/templateDraft";

const field = (label: string, id = "") => ({ ...emptyField(), label, id });

describe("survey template draft", () => {
  test.each([
    ["  ", [], "Title is required."],
    ["Screening", [field("RSN"), field(" ")], "All fields must have a label."],
    ["Screening", [field("RSN")], null],
  ])("title %p with fields gives %p", (title, fields, problem) => {
    expect(draftProblem(title, fields)).toBe(problem);
  });

  test("a field with no ID takes one from its label", () => {
    expect(resolvedFields([field("Your RSN?"), field("Age", "years")]).map((f) => f.id)).toEqual(["your_rsn", "years"]);
    expect(slugify("!!!")).toBe("field");
  });
});
