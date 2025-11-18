import { statusTone } from "./status";

const labels: Array<{ key: keyof typeof statusTone; text: string }> = [
  { key: "scheduled", text: "Scheduled" },
  { key: "published", text: "Published" },
  { key: "failed", text: "Failed" },
  { key: "draft", text: "Draft" },
  { key: "generating", text: "Generating" },
];

export function Legend() {
  return (
    <div className="flex flex-wrap gap-3 text-xs text-slate-700" aria-label="Status legend">
      {labels.map((label) => (
        <div key={label.key} className="inline-flex items-center gap-1">
          <span className={`h-2.5 w-2.5 rounded-full ${statusTone[label.key]}`} aria-hidden />
          <span>{label.text}</span>
        </div>
      ))}
    </div>
  );
}
