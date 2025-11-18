import {
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from "date-fns";

export type CalendarView = "month" | "week" | "list";

export type CalendarBlog = {
  id: string;
  title: string;
  status: "draft" | "scheduled" | "published" | "generating" | "failed";
  scheduledFor?: number | null;
  seoScore?: number | null;
  errorMessage?: string;
};

export type CalendarDay = {
  date: Date;
  inCurrentMonth: boolean;
  events: CalendarBlog[];
  isToday: boolean;
};

export const formatDateKey = (date: Date) => format(startOfDay(date), "yyyy-MM-dd");

export function getFirstDayOfWeek(locale?: string): 0 | 1 {
  try {
    const resolved = locale || (typeof navigator !== "undefined" ? navigator.language : "en-US");
    const intlLocale = new (Intl as any).Locale(resolved);
    const firstDay = intlLocale.weekInfo?.firstDay;
    if (firstDay === 0 || firstDay === 1) {
      return firstDay;
    }
    const region = intlLocale.maximize().region?.toLowerCase();
    if (region === "us" || region === "ph" || region === "hk") {
      return 0;
    }
    return 1;
  } catch {
    // Fallback: US-style Sunday start, otherwise Monday
    if ((locale || "").toLowerCase().includes("us")) {
      return 0;
    }
    return 1;
  }
}

export function deriveDefaultView(width: number): CalendarView {
  if (width < 640) return "list"; // mobile
  if (width < 1024) return "week"; // tablet
  return "month"; // desktop
}

export function groupBlogsByDate(blogs: CalendarBlog[]): Record<string, CalendarBlog[]> {
  return blogs.reduce<Record<string, CalendarBlog[]>>((acc, blog) => {
    if (!blog.scheduledFor) return acc;
    const key = formatDateKey(new Date(blog.scheduledFor));
    if (!acc[key]) acc[key] = [];
    acc[key].push(blog);
    return acc;
  }, {});
}

export function buildMonthDays(
  currentDate: Date,
  firstDayOfWeek: 0 | 1 | 2 | 3 | 4 | 5 | 6,
  eventsByDate: Record<string, CalendarBlog[]>,
): CalendarDay[] {
  const start = startOfMonth(currentDate);
  const end = endOfMonth(currentDate);
  const startGrid = startOfWeek(start, { weekStartsOn: firstDayOfWeek });
  const endGrid = endOfWeek(end, { weekStartsOn: firstDayOfWeek });

  return eachDayOfInterval({ start: startGrid, end: endGrid }).map((date) => {
    const key = formatDateKey(date);
    return {
      date,
      inCurrentMonth: date.getMonth() === currentDate.getMonth(),
      events: eventsByDate[key] ?? [],
      isToday: formatDateKey(date) === formatDateKey(new Date()),
    };
  });
}

export function buildWeekDays(
  anchorDate: Date,
  firstDayOfWeek: 0 | 1 | 2 | 3 | 4 | 5 | 6,
  eventsByDate: Record<string, CalendarBlog[]>,
): CalendarDay[] {
  const start = startOfWeek(anchorDate, { weekStartsOn: firstDayOfWeek });
  const end = endOfWeek(anchorDate, { weekStartsOn: firstDayOfWeek });

  return eachDayOfInterval({ start, end }).map((date) => {
    const key = formatDateKey(date);
    return {
      date,
      inCurrentMonth: true,
      events: eventsByDate[key] ?? [],
      isToday: formatDateKey(date) === formatDateKey(new Date()),
    };
  });
}
