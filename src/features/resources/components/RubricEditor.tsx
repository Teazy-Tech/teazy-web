"use client";

import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Rubric } from "@/store/generated/api";
import { replaceAt, without } from "../resources.edit";
import { NumberBox, TextBox } from "./EditorFields";

/** Edits the rubric: level names, and each criterion's name, weight and what each level looks like. At least one criterion must stay. */
export function RubricEditor({
  rubric,
  onChange,
}: {
  rubric: Rubric;
  onChange: (rubric: Rubric) => void;
}) {
  const setCriterion = (index: number, patch: Partial<Rubric["criteria"][number]>) =>
    onChange({
      ...rubric,
      criteria: replaceAt(rubric.criteria, index, { ...rubric.criteria[index]!, ...patch }),
    });

  return (
    <div className="space-y-6">
      <fieldset className="grid gap-3 rounded-lg border p-4 sm:grid-cols-2">
        <legend className="px-1 text-sm font-medium">Performance levels</legend>
        {rubric.levels.map((level, i) => (
          <TextBox
            key={i}
            label={`Name of level ${i + 1}`}
            value={level}
            onChange={(value) =>
              onChange({ ...rubric, levels: replaceAt(rubric.levels, i, value) })
            }
          />
        ))}
      </fieldset>
      {rubric.criteria.map((criterion, c) => (
        <fieldset key={c} className="space-y-3 rounded-lg border p-4">
          <legend className="px-1 text-sm font-medium">Criterion {c + 1}</legend>
          <div className="flex flex-wrap items-end gap-3">
            <TextBox
              className="min-w-48 flex-1"
              label={`Name of criterion ${c + 1}`}
              value={criterion.name}
              onChange={(name) => setCriterion(c, { name })}
            />
            <NumberBox
              label={`Weight of criterion ${c + 1} (%)`}
              value={criterion.weight}
              onChange={(weight) => setCriterion(c, { weight })}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Remove criterion ${c + 1}`}
              disabled={rubric.criteria.length <= 1}
              onClick={() => onChange({ ...rubric, criteria: without(rubric.criteria, c) })}
            >
              <Trash2 aria-hidden />
            </Button>
          </div>
          {rubric.levels.map((level, l) => (
            <TextBox
              key={l}
              label={`${criterion.name || `Criterion ${c + 1}`}: ${level}`}
              value={criterion.descriptors[l] ?? ""}
              onChange={(text) =>
                setCriterion(c, {
                  descriptors: rubric.levels.map((_, i) =>
                    i === l ? text : (criterion.descriptors[i] ?? ""),
                  ),
                })
              }
            />
          ))}
        </fieldset>
      ))}
    </div>
  );
}
