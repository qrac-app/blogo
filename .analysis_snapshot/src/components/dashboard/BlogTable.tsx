import { Link } from "@tanstack/react-router";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";

type BlogRow = {
  id: string;
  title: string;
  status: "draft" | "scheduled" | "published" | "failed";
  updatedAt: string;
  seoScore?: number;
};

type Props = {
  title?: string;
  blogs: BlogRow[];
  emptyLabel?: string;
};

const statusTone: Record<
  BlogRow["status"],
  "default" | "secondary" | "outline" | "success" | "warning" | "destructive"
> = {
  draft: "secondary",
  scheduled: "warning",
  published: "success",
  failed: "destructive",
};

export function BlogTable({ title = "Blogs", blogs, emptyLabel = "No blogs yet" }: Props) {
  return (
    <Card className="border shadow-sm">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">{title}</CardTitle>
        <Button size="sm" variant="outline" asChild>
          <Link to="/dashboard/drafts">View all</Link>
        </Button>
      </CardHeader>
      <CardContent className="overflow-x-auto">
        {blogs.length === 0 ? (
          <div className="py-6 text-sm text-slate-500">{emptyLabel}</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase text-slate-500">
              <tr>
                <th className="pb-2 pr-3 font-medium">Title</th>
                <th className="pb-2 pr-3 font-medium">Status</th>
                <th className="pb-2 pr-3 font-medium">SEO</th>
                <th className="pb-2 pr-3 font-medium">Updated</th>
                <th className="pb-2 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {blogs.map((blog) => (
                <tr key={blog.id} className="align-middle">
                  <td className="py-2 pr-3 font-medium text-slate-900">{blog.title}</td>
                  <td className="py-2 pr-3">
                    <Badge variant={statusTone[blog.status]} className="capitalize">
                      {blog.status}
                    </Badge>
                  </td>
                  <td className="py-2 pr-3 text-slate-700">{blog.seoScore ?? "-"}</td>
                  <td className="py-2 pr-3 text-slate-600">{blog.updatedAt}</td>
                  <td className="py-2 text-right">
                    <div className="inline-flex gap-2">
                      <Button size="sm" variant="ghost" asChild>
                        <Link to="/dashboard/drafts" search={{ focusBlogId: blog.id }}>
                          Edit
                        </Link>
                      </Button>
                      <Button size="sm" variant="outline" asChild>
                        <Link to="/dashboard/calendar">Schedule</Link>
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </CardContent>
    </Card>
  );
}
