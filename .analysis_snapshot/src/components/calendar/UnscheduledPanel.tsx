import { Clock, GripVertical, Star } from "lucide-react";

import { Badge } from "~/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";

import type { CalendarBlog } from "./calendarUtils";

type UnscheduledPanelProps = {
  blogs: CalendarBlog[];
  draggingBlogId?: string;
  onDragStart?: (blog: CalendarBlog) => void;
  onDropToUnscheduled?: (blogId: string) => void;
  onSelectSchedule?: (blog: CalendarBlog) => void;
};

export function UnscheduledPanel({
  blogs,
  draggingBlogId,
  onDragStart,
  onDropToUnscheduled,
  onSelectSchedule,
}: UnscheduledPanelProps) {
  if (!blogs.length) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Unscheduled blogs</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-slate-600">
          Draft blogs will appear here for scheduling.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader
        className="flex flex-row items-center justify-between space-y-0"
        onDragOver={(e) => {
          if (draggingBlogId) {
            e.preventDefault();
          }
        }}
        onDrop={(e) => {
          if (!draggingBlogId) return;
          e.preventDefault();
          onDropToUnscheduled?.(draggingBlogId);
        }}
      >
        <CardTitle>Unscheduled blogs</CardTitle>
        <Badge variant="outline">{blogs.length}</Badge>
      </CardHeader>
      <CardContent
        className="space-y-3"
        onDragOver={(e) => {
          if (draggingBlogId) {
            e.preventDefault();
          }
        }}
        onDrop={(e) => {
          if (!draggingBlogId) return;
          e.preventDefault();
          onDropToUnscheduled?.(draggingBlogId);
        }}
      >
        {blogs.map((blog) => (
          <div
            key={blog.id}
            className="flex items-start gap-3 rounded-lg border border-dashed border-slate-200 bg-slate-50 p-3"
            draggable
            onDragStart={() => onDragStart?.(blog)}
            onClick={() => onSelectSchedule?.(blog)}
          >
            <GripVertical className="mt-1 h-4 w-4 text-slate-400" aria-hidden />
            <div className="flex-1 space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-900">{blog.title || "Untitled draft"}</span>
                <Badge variant="secondary" className="capitalize">
                  {blog.status}
                </Badge>
              </div>
              <div className="flex flex-wrap gap-2 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  Ready to schedule
                </span>
                {typeof blog.seoScore === "number" && (
                  <span className="inline-flex items-center gap-1">
                    <Star className="h-3 w-3 text-amber-500" />
                    SEO {blog.seoScore}
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
