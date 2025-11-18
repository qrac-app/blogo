import { useEffect, useState } from "react";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "~/components/ui/select";
import type { TimezonePreference } from "~/lib/timezone";
import { loadTimezonePreference, saveTimezonePreference } from "~/lib/timezone";

const COMMON_TIMEZONES = [
  "UTC",
  "America/Los_Angeles",
  "America/New_York",
  "Europe/London",
  "Europe/Berlin",
  "Asia/Singapore",
  "Asia/Tokyo",
];

type Props = {
  onChange?: (pref: TimezonePreference) => void;
};

export function TimezoneSelector({ onChange }: Props) {
  const [pref, setPref] = useState<TimezonePreference>(loadTimezonePreference());

  useEffect(() => {
    setPref(loadTimezonePreference());
  }, []);

  const handleChange = (zone: string) => {
    const updated = { zone, source: "override" as const };
    setPref(updated);
    saveTimezonePreference(updated);
    onChange?.(updated);
  };

  return (
    <div className="space-y-1">
      <div className="text-xs font-medium text-slate-700">Timezone</div>
      <Select value={pref.zone} onValueChange={handleChange}>
        <SelectTrigger className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {COMMON_TIMEZONES.map((tz) => (
            <SelectItem key={tz} value={tz}>
              {tz}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <p className="text-[11px] text-slate-500">Applies to scheduling and confirmations.</p>
    </div>
  );
}
