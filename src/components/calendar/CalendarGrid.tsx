import { format } from "date-fns";
import clsx from "clsx";

import type { CalendarDay } from "./calendarUtils";
import { statusTone } from "./status";

type CalendarGridProps = {
  days: CalendarDay[];
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
  view: "month" | "week";
  firstDayOfWeek: number;
  activeDropDate?: string;
  draggingId?: string;
  onDragOverDate?: (date: Date) => void;
  onDropOnDate?: (date: Date) => void;
};

const baseWeekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const getWeekdays = (start: number) => {
  if (start === 0) return baseWeekdays;
  return [...baseWeekdays.slice(1), baseWeekdays[0]];
};

export function CalendarGrid({
  days,
  selectedDate,
  onSelectDate,
  view,
  firstDayOfWeek,
  activeDropDate,
  draggingId,
  onDragOverDate,
  onDropOnDate,
}: CalendarGridProps) {
  const weekdays = getWeekdays(firstDayOfWeek);

  return (
    <div className="space-y-2">
          <div className="grid grid-cols-7 gap-2 text-center text-xs font-medium text-slate-600">
            {weekdays.map((day) => (
              <div key={day} className="rounded-md bg-slate-50 py-2">
                {day}
              </div>
        ))}
      </div>
      <div
        className={clsx(
          "grid gap-2",
          view === "month" ? "grid-cols-7" : "grid-cols-7",
        )}
        role="grid"
        aria-label={`${view === "month" ? "Month" : "Week"} calendar grid`}
      >
        {days.map((day) => {
          const dateKey = format(day.date, "yyyy-MM-dd");
          const isSelected = dateKey === format(selectedDate, "yyyy-MM-dd");
          const visibleEvents = day.events.slice(0, 3);
          const overflow = day.events.length - visibleEvents.length;

          return (
            <button
              key={day.date.toISOString()}
              role="gridcell"
              tabIndex={isSelected ? 0 : -1}
              aria-pressed={isSelected}
              onClick={() => onSelectDate(day.date)}
              onDragOver={(e) => {
                if (draggingId) {
                  e.preventDefault();
                  onDragOverDate?.(day.date);
                }
              }}
              onDragEnter={(e) => {
                if (draggingId) {
                  e.preventDefault();
                  onDragOverDate?.(day.date);
                }
              }}
              onDrop={(e) => {
                if (draggingId) {
                  e.preventDefault();
                  onDropOnDate?.(day.date);
                }
              }}
              className={clsx(
                "flex min-h-[92px] flex-col rounded-lg border p-2 text-left transition focus:outline-none focus:ring-2 focus:ring-blue-500",
                day.inCurrentMonth ? "bg-white" : "bg-slate-50 text-slate-400",
                isSelected && "border-blue-500 ring-1 ring-blue-200",
                day.isToday && "border-emerald-500",
                activeDropDate === dateKey && "border-emerald-500 bg-emerald-50 shadow-sm",
              )}
            >
              <div className="flex items-center justify-between text-sm font-semibold text-slate-800">
                <span>{format(day.date, "d")}</span>
                {day.isToday && <span className="text-xs font-medium text-emerald-600">Today</span>}
              </div>
              <div className="mt-2 flex flex-wrap gap-1">
                {visibleEvents.map((event) => (
                  <span
                    key={event.id}
                    title={`${event.title} (${event.status})`}
                    className={clsx(
                      "h-2.5 w-2.5 rounded-full",
                      statusTone[event.status] ?? "bg-slate-400",
                    )}
                  />
                ))}
                {overflow > 0 && (
                  <span className="rounded-full bg-slate-200 px-2 text-xs font-semibold text-slate-700">
                    +{overflow}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
