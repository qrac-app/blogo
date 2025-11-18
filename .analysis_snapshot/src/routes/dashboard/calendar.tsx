import { useEffect, useMemo, useState } from "react";

import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { api } from "convex/_generated/api";
import { useMutation, useQuery } from "convex/react";
import { addDays, addMonths, format, startOfDay, subMonths } from "date-fns";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Hand,
  LayoutList,
  Rows3,
  Sparkles,
  SunMedium,
} from "lucide-react";
import { toast } from "sonner";

import { CalendarGrid } from "~/components/calendar/CalendarGrid";
import { Legend } from "~/components/calendar/Legend";
import { ScheduleModal } from "~/components/calendar/ScheduleModal";
import { TimezoneSelector } from "~/components/calendar/TimezoneSelector";
import { UnscheduledPanel } from "~/components/calendar/UnscheduledPanel";
import { NotificationPreferences } from "~/components/calendar/NotificationPreferences";
import type { CalendarBlog, CalendarView } from "~/components/calendar/calendarUtils";
import {
  buildMonthDays,
  buildWeekDays,
  deriveDefaultView,
  formatDateKey,
  getFirstDayOfWeek,
  groupBlogsByDate,
} from "~/components/calendar/calendarUtils";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { Separator } from "~/components/ui/separator";
import type { TimezonePreference } from "~/lib/timezone";
import { formatLocalTime, formatTimezoneLabel, loadTimezonePreference } from "~/lib/timezone";

const apiAny = api as any;

export const Route = createFileRoute("/dashboard/calendar")({
  beforeLoad: ({ context }) => {
    if (!context.userId) {
      throw redirect({ to: "/login" });
    }
  },
  component: CalendarPage,
});

type BlogRecord = {
  _id: string;
  title?: string;
  status: CalendarBlog["status"];
  scheduledFor?: number | null;
  publishedAt?: number | null;
  createdAt?: number;
  seoScore?: number | null;
  errorMessage?: string | null;
};

function mapBlogs(items: BlogRecord[]): CalendarBlog[] {
  return items.map((blog) => ({
    id: blog._id,
    title: blog.title || "Untitled",
    status: blog.status,
    scheduledFor: blog.scheduledFor ?? blog.publishedAt ?? blog.createdAt ?? undefined,
    seoScore: blog.seoScore,
    errorMessage: blog.errorMessage ?? undefined,
  }));
}

type PendingSchedule = {
  blogIds: string[];
  targetDate: Date;
  source: "unscheduled" | "scheduled";
  currentTime?: number;
};

function CalendarPage() {
  const [locale, setLocale] = useState<string>("en-US");
  const [view, setView] = useState<CalendarView>(() =>
    deriveDefaultView(typeof window !== "undefined" ? window.innerWidth : 1200),
  );
  const [currentDate, setCurrentDate] = useState<Date>(startOfDay(new Date()));
  const [selectedDate, setSelectedDate] = useState<Date>(startOfDay(new Date()));
  const [activeDropDate, setActiveDropDate] = useState<string>();
  const [dragging, setDragging] = useState<{ blog: CalendarBlog; source: "unscheduled" | "scheduled" } | null>(null);
  const [pendingSchedule, setPendingSchedule] = useState<PendingSchedule | null>(null);
  const [selectedForBulk, setSelectedForBulk] = useState<string[]>([]);
  const [optimistic, setOptimistic] = useState<Record<string, CalendarBlog>>({});
  const [dropFlash, setDropFlash] = useState<string | null>(null);
  const [tzPref, setTzPref] = useState<TimezonePreference>(loadTimezonePreference());

  useEffect(() => {
    if (typeof window !== "undefined") {
      setLocale(window.navigator.language || "en-US");
      const derived = deriveDefaultView(window.innerWidth);
      setView(derived);
      const handleResize = () => setView(deriveDefaultView(window.innerWidth));
      window.addEventListener("resize", handleResize);
      return () => window.removeEventListener("resize", handleResize);
    }
  }, []);

  const firstDayOfWeek = getFirstDayOfWeek(locale);
  const updateScheduled = useMutation(apiAny.mutations.blogs.updateScheduledFor);

  const scheduled = useQuery(apiAny.queries.blogs.listBlogs, {
    page: 0,
    pageSize: 200,
    status: "scheduled",
    sortBy: "createdAt",
    sortDir: "desc",
  });
  const published = useQuery(apiAny.queries.blogs.listBlogs, {
    page: 0,
    pageSize: 200,
    status: "published",
    sortBy: "createdAt",
    sortDir: "desc",
  });
  const drafts = useQuery(apiAny.queries.blogs.listBlogs, {
    page: 0,
    pageSize: 200,
    status: "draft",
    sortBy: "createdAt",
    sortDir: "desc",
  });
  const failed = useQuery(apiAny.queries.blogs.listBlogs, {
    page: 0,
    pageSize: 200,
    status: "failed",
    sortBy: "createdAt",
    sortDir: "desc",
  });

  const scheduledBase = useMemo(
    () => mapBlogs([...(scheduled?.items ?? []), ...(published?.items ?? []), ...(failed?.items ?? [])]),
    [scheduled?.items, published?.items, failed?.items],
  );
  const draftBase = useMemo(() => mapBlogs(drafts?.items ?? []), [drafts?.items]);

  const scheduledItems = useMemo(() => {
    const merged = scheduledBase.map((item) => optimistic[item.id] ?? item);
    const extras = Object.values(optimistic).filter(
      (item) =>
        (item.status === "scheduled" || item.status === "published" || item.status === "failed") &&
        !merged.find((existing) => existing.id === item.id),
    );
    return [...merged, ...extras];
  }, [optimistic, scheduledBase]);

  const draftItems = useMemo(() => {
    const merged = draftBase.map((item) => optimistic[item.id] ?? item);
    const extras = Object.values(optimistic).filter(
      (item) => item.status === "draft" && !merged.find((existing) => existing.id === item.id),
    );
    return [...merged, ...extras];
  }, [draftBase, optimistic]);

  const blogLookup = useMemo(() => {
    const map = new Map<string, CalendarBlog>();
    [...scheduledBase, ...draftBase].forEach((blog) => map.set(blog.id, blog));
    Object.values(optimistic).forEach((blog) => map.set(blog.id, blog));
    return map;
  }, [draftBase, optimistic, scheduledBase]);

  const eventsByDate = useMemo(() => groupBlogsByDate(scheduledItems), [scheduledItems]);
  const monthDays = useMemo(
    () => buildMonthDays(currentDate, firstDayOfWeek, eventsByDate),
    [currentDate, firstDayOfWeek, eventsByDate],
  );
  const weekDays = useMemo(
    () => buildWeekDays(selectedDate, firstDayOfWeek, eventsByDate),
    [selectedDate, firstDayOfWeek, eventsByDate],
  );

  const selectedKey = formatDateKey(selectedDate);
  const selectedBlogs = eventsByDate[selectedKey] ?? [];

  const listViewGroups = useMemo(() => {
    const keys = Object.keys(eventsByDate).sort((a, b) => (a > b ? 1 : -1));
    return keys.map((key) => ({
      key,
      date: new Date(key),
      items: eventsByDate[key],
    }));
  }, [eventsByDate]);

  const handlePrev = () => {
    if (view === "month") {
      setCurrentDate((prev) => subMonths(prev, 1));
    } else {
      setSelectedDate((prev) => addDays(prev, -7));
    }
  };

  const handleNext = () => {
    if (view === "month") {
      setCurrentDate((prev) => addMonths(prev, 1));
    } else {
      setSelectedDate((prev) => addDays(prev, 7));
    }
  };

  const handleToday = () => {
    const today = startOfDay(new Date());
    setCurrentDate(today);
    setSelectedDate(today);
  };

  const handleDragStart = (blog: CalendarBlog, source: "unscheduled" | "scheduled") => {
    setDragging({ blog, source });
  };

  const openScheduleModal = (data: PendingSchedule) => {
    setPendingSchedule(data);
  };

  const handleDropOnDate = (date: Date) => {
    if (!dragging) return;
    const key = formatDateKey(date);
    setActiveDropDate(key);
    setDropFlash(key);
    openScheduleModal({
      blogIds: [dragging.blog.id],
      targetDate: date,
      source: dragging.source,
      currentTime: dragging.blog.scheduledFor ?? undefined,
    });
    setDragging(null);
    setTimeout(() => setActiveDropDate(undefined), 250);
    setTimeout(() => setDropFlash(null), 700);
  };

  const handleUnschedule = async (blogId: string) => {
    const base = blogLookup.get(blogId);
    if (!base) return;
    const optimisticBlog: CalendarBlog = { ...base, status: "draft", scheduledFor: undefined };
    setOptimistic((prev) => ({ ...prev, [blogId]: optimisticBlog }));
    try {
      await updateScheduled({ blogId, scheduledFor: null });
    } catch (err) {
      setOptimistic((prev) => {
        const copy = { ...prev };
        delete copy[blogId];
        return copy;
      });
      toast.error("Failed to unschedule. Please try again.");
      console.error(err);
    }
    setDragging(null);
  };

  const confirmSchedule = async (scheduledFor: number, blogId: string) => {
    const base = blogLookup.get(blogId);
    if (!base) return;
    const optimisticBlog: CalendarBlog = {
      ...base,
      scheduledFor,
      status: "scheduled",
    };
    setOptimistic((prev) => ({ ...prev, [optimisticBlog.id]: optimisticBlog }));

    try {
      await updateScheduled({ blogId: optimisticBlog.id, scheduledFor });
      toast.success("Scheduled");
    } catch (err) {
      setOptimistic((prev) => {
        const copy = { ...prev };
        delete copy[optimisticBlog.id];
        return copy;
      });
      toast.error("Failed to schedule. Rolled back change.");
      console.error(err);
    }
  };

  const handleTapSchedule = (blog: CalendarBlog) => {
    openScheduleModal({
      blogIds: [blog.id],
      targetDate: selectedDate,
      source: "unscheduled",
      currentTime: blog.scheduledFor ?? undefined,
    });
  };

  const summaryCounts = {
    scheduled: scheduled?.items?.length ?? 0,
    published: published?.items?.length ?? 0,
    drafts: draftItems.length,
    failed: failed?.items?.length ?? 0,
  };

  const weekdayLabel = firstDayOfWeek === 1 ? "Monday-Sunday" : "Sunday-Saturday";

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Calendar</h1>
            <p className="text-sm text-slate-600">
              {formatTimezoneLabel(tzPref.zone)} · Week starts {weekdayLabel}
            </p>
            <p className="text-xs text-slate-500">
              Drag to schedule/reschedule; tap cards on mobile to open the time picker.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <TimezoneSelector
              onChange={(pref) => {
                setTzPref(pref);
              }}
            />
            <Button variant="outline" size="sm" onClick={handleToday}>
              <SunMedium className="mr-2 h-4 w-4" />
              Today
            </Button>
            <div className="flex rounded-md border bg-white shadow-sm">
              <Button
                variant={view === "month" ? "default" : "ghost"}
                size="sm"
                className="rounded-none"
                onClick={() => setView("month")}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                Month
              </Button>
              <Separator orientation="vertical" />
              <Button
                variant={view === "week" ? "default" : "ghost"}
                size="sm"
                className="rounded-none"
                onClick={() => setView("week")}
              >
                <Rows3 className="mr-2 h-4 w-4" />
                Week
              </Button>
              <Separator orientation="vertical" />
              <Button
                variant={view === "list" ? "default" : "ghost"}
                size="sm"
                className="rounded-none"
                onClick={() => setView("list")}
              >
                <LayoutList className="mr-2 h-4 w-4" />
                List
              </Button>
            </div>
          </div>
        </div>

        <div className="mb-4 flex flex-wrap items-center gap-3">
          <Legend />
          {summaryCounts.failed > 0 && (
            <Badge variant="destructive">Failed publishes: {summaryCounts.failed}</Badge>
          )}
        </div>

        <div className="mb-6 grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarIcon className="h-4 w-4 text-blue-600" />
                Scheduled
              </CardTitle>
              <CardDescription>Blogs with a scheduled date</CardDescription>
            </CardHeader>
            <CardContent className="text-2xl font-semibold text-slate-900">
              {summaryCounts.scheduled}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-emerald-600" />
                Published
              </CardTitle>
              <CardDescription>Already live</CardDescription>
            </CardHeader>
            <CardContent className="text-2xl font-semibold text-slate-900">
              {summaryCounts.published}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Hand className="h-4 w-4 text-amber-600" />
                Drafts
              </CardTitle>
              <CardDescription>Ready to schedule</CardDescription>
            </CardHeader>
            <CardContent className="text-2xl font-semibold text-slate-900">
              {summaryCounts.drafts}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Hand className="h-4 w-4 text-rose-600" />
                Failed
              </CardTitle>
              <CardDescription>Needs attention</CardDescription>
            </CardHeader>
            <CardContent className="text-2xl font-semibold text-slate-900">
              {summaryCounts.failed}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <CardTitle className="text-2xl">
                {format(currentDate, "MMMM yyyy")} {view === "week" && "(Week view)"}
              </CardTitle>
              <CardDescription>
                Navigate with arrows, click a day to open details. Indicators stack per day.
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={handlePrev} aria-label="Previous">
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={handleNext} aria-label="Next">
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <Separator />
          <CardContent className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              {view === "list" ? (
                <div className="space-y-3">
                  {listViewGroups.length === 0 && (
                    <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-600">
                      No scheduled blogs yet. Use the schedule action to add one.
                    </div>
                  )}
                  {listViewGroups.map((group) => (
                    <div key={group.key} className="rounded-lg border bg-white p-4 shadow-sm">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-semibold text-slate-900">
                          {format(group.date, "EEEE, MMM d")}
                        </h3>
                        <Badge variant="outline">{group.items.length}</Badge>
                      </div>
                      <div className="mt-3 space-y-2">
                        {group.items.map((blog) => (
                          <div
                            key={blog.id}
                            className="rounded-md border border-slate-100 bg-slate-50 p-3 text-sm"
                            draggable
                            onDragStart={() => handleDragStart(blog, "scheduled")}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-medium text-slate-900">{blog.title}</span>
                              <Badge variant="secondary" className="capitalize">
                                {blog.status}
                              </Badge>
                            </div>
                            {blog.scheduledFor && (
                              <div className="mt-1 text-xs text-slate-600">
                                {formatLocalTime(blog.scheduledFor, tzPref.zone)} {tzPref.zone}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <CalendarGrid
                  days={view === "month" ? monthDays : weekDays}
                  selectedDate={selectedDate}
                  onSelectDate={(date) => {
                    setSelectedDate(startOfDay(date));
                    setCurrentDate(date);
                  }}
                  view={view === "month" ? "month" : "week"}
                  firstDayOfWeek={firstDayOfWeek}
                  activeDropDate={activeDropDate || dropFlash || undefined}
                  draggingId={dragging?.blog.id}
                  onDragOverDate={(date) => setActiveDropDate(formatDateKey(date))}
                  onDropOnDate={handleDropOnDate}
                />
              )}
            </div>
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Date details</CardTitle>
                  <CardDescription>
                    {format(selectedDate, "EEEE, MMM d")} · {selectedBlogs.length} scheduled
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {selectedBlogs.length === 0 ? (
                    <div className="rounded-md border border-dashed border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                      No blogs scheduled for this date yet.
                    </div>
                  ) : (
                    selectedBlogs.map((blog) => (
                      <div
                        key={blog.id}
                        className="rounded-md border bg-slate-50 p-3 text-sm"
                        draggable
                        onDragStart={() => handleDragStart(blog, "scheduled")}
                      >
                        <div className="mb-2 flex items-center gap-2">
                          <input
                            type="checkbox"
                            className="h-4 w-4 accent-blue-600"
                            checked={selectedForBulk.includes(blog.id)}
                            onChange={(e) => {
                              setSelectedForBulk((prev) =>
                                e.target.checked ? [...prev, blog.id] : prev.filter((id) => id !== blog.id),
                              );
                            }}
                          />
                          <span className="text-xs text-slate-600">Select for bulk</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-slate-900">{blog.title}</span>
                          <Badge variant="secondary" className="capitalize">
                            {blog.status}
                          </Badge>
                        </div>
                        <div className="mt-1 text-xs text-slate-600">
                          {blog.scheduledFor
                            ? `${formatLocalTime(blog.scheduledFor, tzPref.zone)} ${tzPref.zone}`
                            : "TBD"}{" "}
                          · SEO {blog.seoScore ?? "-"}
                        </div>
                        {blog.errorMessage && blog.status === "failed" && (
                          <div className="mt-2 rounded-md bg-rose-50 p-2 text-xs text-rose-700">
                            Failed publish: {blog.errorMessage}
                          </div>
                        )}
                        <div className="mt-2 flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              openScheduleModal({
                                blogIds: [blog.id],
                                targetDate: selectedDate,
                                source: "scheduled",
                                currentTime: blog.scheduledFor ?? undefined,
                              })
                            }
                          >
                            Reschedule
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleUnschedule(blog.id)}>
                            Move to unscheduled
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                  <Link to="/dashboard/drafts">
                    <Button className="w-full">
                      Schedule New Blog
                    </Button>
                  </Link>
                </CardContent>
              </Card>
              <UnscheduledPanel
                blogs={draftItems}
                draggingBlogId={dragging?.blog.id}
                onDragStart={(blog) => handleDragStart(blog, "unscheduled")}
                onDropToUnscheduled={handleUnschedule}
                onSelectSchedule={handleTapSchedule}
              />
              {selectedForBulk.length > 1 && (
                <Button
                  variant="default"
                  className="w-full"
                  onClick={() =>
                    openScheduleModal({
                      blogIds: selectedForBulk,
                      targetDate: selectedDate,
                      source: "scheduled",
                      currentTime: undefined,
                    })
                  }
                >
                  Bulk reschedule selected ({selectedForBulk.length})
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mx-auto max-w-7xl px-4 pb-10 sm:px-6 lg:px-8">
        <NotificationPreferences />
      </div>

      <ScheduleModal
        open={Boolean(pendingSchedule)}
        initialDate={pendingSchedule?.targetDate}
        initialTime={
          pendingSchedule?.currentTime
            ? format(new Date(pendingSchedule.currentTime), "HH:mm")
            : "09:00"
        }
        scheduledCountForDay={
          pendingSchedule ? (eventsByDate[formatDateKey(pendingSchedule.targetDate)]?.length ?? 0) : 0
        }
        timezone={tzPref.zone}
        onClose={() => setPendingSchedule(null)}
        onConfirm={({ scheduledFor }) => {
          if (pendingSchedule) {
            pendingSchedule.blogIds.forEach((id, index) => {
              const staggered = scheduledFor + index * 60 * 60 * 1000;
              void confirmSchedule(staggered, id);
            });
            setPendingSchedule(null);
            setSelectedForBulk([]);
          }
        }}
      />
    </div>
  );
}
