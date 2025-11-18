const DEFAULT_TZ = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

export type TimezonePreference = {
  zone: string;
  source: "browser" | "user" | "override";
};

export function detectTimezone(): TimezonePreference {
  return {
    zone: DEFAULT_TZ,
    source: "browser",
  };
}

export function loadTimezonePreference(): TimezonePreference {
  if (typeof window === "undefined") return detectTimezone();
  const stored = window.localStorage.getItem("blogo_timezone_pref");
  if (stored) {
    try {
      const parsed = JSON.parse(stored) as TimezonePreference;
      if (parsed.zone) return parsed;
    } catch {
      /* ignore */
    }
  }
  return detectTimezone();
}

export function saveTimezonePreference(pref: TimezonePreference) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem("blogo_timezone_pref", JSON.stringify(pref));
}

export function formatTimezoneLabel(tz?: string) {
  const zone = tz || DEFAULT_TZ;
  return `Scheduling in ${zone}`;
}

export function toUtcTimestamp(date: Date, tz?: string) {
  // date is already local time; store UTC millis
  const zone = tz || DEFAULT_TZ;
  const asString = date.toLocaleString("en-US", { timeZone: zone });
  const normalized = new Date(asString);
  return normalized.getTime();
}

export function formatLocalTime(timestamp: number, tz?: string) {
  const zone = tz || DEFAULT_TZ;
  return new Intl.DateTimeFormat("en-US", {
    timeZone: zone,
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(timestamp));
}

export function formatLocalDate(timestamp: number, tz?: string) {
  const zone = tz || DEFAULT_TZ;
  return new Intl.DateTimeFormat("en-US", {
    timeZone: zone,
    month: "short",
    day: "numeric",
  }).format(new Date(timestamp));
}
