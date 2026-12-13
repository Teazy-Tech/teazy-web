import type { Rubric } from "@/store/generated/api";

/** The rubric as a grid: a row per criterion (with its weight), a column per performance level. */
export function RubricDocument({ rubric }: { rubric: Rubric }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-xl border-collapse text-sm">
        <thead>
          <tr>
            <th scope="col" className="border px-3 py-2 text-left">
              Criterion
            </th>
            {rubric.levels.map((level) => (
              <th key={level} scope="col" className="border px-3 py-2 text-left">
                {level}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rubric.criteria.map((c) => (
            <tr key={c.name} className="break-inside-avoid align-top">
              <th scope="row" className="border px-3 py-2 text-left">
                {c.name}
                <span className="text-muted-foreground block font-normal">{c.weight}%</span>
              </th>
              {rubric.levels.map((level, i) => (
                <td key={level} className="border px-3 py-2">
                  {c.descriptors[i]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
