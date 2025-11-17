import { useEffect, useState } from "react";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "~/components/ui/select";

type Prefs = {
  email: boolean;
  frequency: "immediate" | "daily" | "weekly";
};

const STORAGE_KEY = "blogo_notify_prefs";

function loadPrefs(): Prefs {
  if (typeof window === "undefined") return { email: true, frequency: "immediate" };
  try {
    const data = window.localStorage.getItem(STORAGE_KEY);
    if (data) {
      return { email: true, frequency: "immediate", ...JSON.parse(data) };
    }
  } catch {
    /* ignore */
  }
  return { email: true, frequency: "immediate" };
}

export function NotificationPreferences() {
  const [prefs, setPrefs] = useState<Prefs>(loadPrefs());

  useEffect(() => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    }
  }, [prefs]);

  return (
    <div className="rounded-lg border bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <div>
          <div className="text-sm font-semibold text-slate-900">Publish failure notifications</div>
          <div className="text-xs text-slate-600">Email + in-app alerts when publishes fail.</div>
        </div>
        <input
          type="checkbox"
          className="h-4 w-4 accent-blue-600"
          checked={prefs.email}
          onChange={(e) => setPrefs((p) => ({ ...p, email: e.target.checked }))}
        />
      </div>
      <div className="mt-3 space-y-1">
        <div className="text-xs font-medium text-slate-700">Frequency</div>
        <Select
          value={prefs.frequency}
          onValueChange={(value) =>
            setPrefs((p) => ({
              ...p,
              frequency: value as Prefs["frequency"],
            }))
          }
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="immediate">Immediate</SelectItem>
            <SelectItem value="daily">Daily</SelectItem>
            <SelectItem value="weekly">Weekly</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <p className="mt-2 text-[11px] text-slate-500">Preferences stored locally; wire to backend when available.</p>
    </div>
  );
}
