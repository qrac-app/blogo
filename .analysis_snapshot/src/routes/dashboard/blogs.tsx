import { useEffect, useMemo, useState } from "react";

import { createFileRoute, Link, redirect, useNavigate } from "@tanstack/react-router";
import { api } from "convex/_generated/api";
import { useAction, useMutation, useQuery } from "convex/react";
import {
  CheckSquare,
  Calendar,
  Copy,
  Filter,
  FileMinus2,
  FileText,
  Grid,
  List as ListIcon,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import { ShareButtons } from "~/components/publish/ShareButtons";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog";
import { Input } from "~/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import { DeploymentStatus } from "~/components/publish/DeploymentStatus";

const apiAny = api as any;

type SortOptions =
  | "createdAt-desc"
  | "createdAt-asc"
  | "seoScore-desc"
  | "seoScore-asc"
  | "title-asc"
  | "title-desc";

type DatePreset = "all" | "week" | "month" | "custom";

export const Route = createFileRoute("/dashboard/blogs")({
  beforeLoad: ({ context }) => {
    if (!context.userId) {
      throw redirect({ to: "/login" });
    }
  },
  component: BlogsPage,
});

function BlogsPage() {
  const navigate = useNavigate();
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [status, setStatus] = useState("all");
  const [seoBucket, setSeoBucket] = useState("any");
  const [sort, setSort] = useState<SortOptions>("createdAt-desc");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [datePreset, setDatePreset] = useState<DatePreset>("all");
  const [customFrom, setCustomFrom] = useState<string>("");
  const [customTo, setCustomTo] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const handle = window.setTimeout(() => setDebouncedSearch(searchTerm), 300);
    return () => window.clearTimeout(handle);
  }, [searchTerm]);

  useEffect(() => {
    // Reset pagination on filter changes
    setPage(0);
  }, [status, seoBucket, sort, datePreset, customFrom, customTo, debouncedSearch, pageSize]);

  const dateRange = useMemo(() => {
    const now = new Date();
    if (datePreset === "week") {
      const start = new Date(now);
      start.setDate(now.getDate() - 7);
      return { from: start.getTime(), to: now.getTime() };
    }
    if (datePreset === "month") {
      const start = new Date(now);
      start.setMonth(now.getMonth() - 1);
      return { from: start.getTime(), to: now.getTime() };
    }
    if (datePreset === "custom" && customFrom && customTo) {
      return {
        from: new Date(customFrom).getTime(),
        to: new Date(customTo).getTime(),
      };
    }
    return undefined;
  }, [customFrom, customTo, datePreset]);

  const [sortBy, sortDir] = useMemo(() => sort.split("-") as [string, string], [sort]);

  const blogs = useQuery(apiAny.queries.blogs.listBlogs, {
    page,
    pageSize,
    status,
    dateFrom: dateRange?.from,
    dateTo: dateRange?.to,
    seoScoreBucket: seoBucket,
    searchTerm: debouncedSearch || undefined,
    sortBy,
    sortDir,
  });

  const items = blogs?.items ?? [];
  const hasMore = blogs?.hasMore ?? false;
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const deleteBlog = useMutation(apiAny.mutations.blogs.deleteBlog);
  const duplicateBlog = useMutation(apiAny.mutations.blogs.duplicateBlog);
  const archiveBlog = useMutation(apiAny.mutations.blogs.archiveBlog);
  const cancelPublish = useMutation(apiAny.mutations.blogs.cancelPublish);
  const publishNow = useAction((api as any)["actions/github/commitBlog"].commitBlog);
  const [publishingBlogId, setPublishingBlogId] = useState<string | null>(null);
  const [isCancellingPublish, setIsCancellingPublish] = useState(false);
  const publishProgress = useQuery(
    apiAny.queries.progress.getByBlog,
    publishingBlogId ? { blogId: publishingBlogId } : "skip",
  );
  const publishingBlog = useMemo(
    () => items.find((blog: any) => blog._id === publishingBlogId),
    [items, publishingBlogId],
  );

  const emptyStateMessage = useMemo(() => {
    switch (status) {
      case "draft":
        return "No drafts yet. Generate a blog to start editing.";
      case "scheduled":
        return "No scheduled blogs. Schedule one from the list.";
      case "published":
        return "No published blogs yet. Publish when you’re ready.";
      case "failed":
        return "No failed blogs. Great job keeping things healthy.";
      default:
        return "No blogs found. Try adjusting filters or generate a new blog.";
    }
  }, [status]);

  const startPublish = async (blogId: string) => {
    setPublishingBlogId(blogId);
    try {
      await publishNow({ blogId });
      toast.success("Publish started");
    } catch (err: any) {
      console.error(err);
      toast.error(err?.message ?? "Publish failed to start");
      setPublishingBlogId(null);
    }
  };

  const handleCancelPublish = async () => {
    if (!publishingBlogId) return;
    setIsCancellingPublish(true);
    try {
      await cancelPublish({ blogId: publishingBlogId });
      toast.success("Publishing cancelled");
    } catch (err: any) {
      console.error(err);
      toast.error(err?.message ?? "Unable to cancel publish");
    } finally {
      setIsCancellingPublish(false);
    }
  };

  const closePublishModal = () => {
    setPublishingBlogId(null);
    setIsCancellingPublish(false);
  };

  const archive = async (blogId: string) => {
    try {
      await archiveBlog({ blogId });
      toast.success("Blog archived");
    } catch (err: any) {
      console.error(err);
      toast.error(err?.message ?? "Archive failed");
    }
  };

  const handleAction = (action: "edit" | "schedule" | "publish" | "delete", blogId: string) => {
    if (action === "delete") {
      toast.info("Use bulk delete above to remove blogs.");
      return;
    }
    if (action === "schedule") {
      navigate({ to: "/dashboard/calendar" });
      toast.success("Go to calendar to schedule this blog");
      return;
    }
    if (action === "publish") {
      startPublish(blogId);
      return;
    }
    if (action === "edit") return;
  };

  useEffect(() => {
    if (!publishProgress) return;
    if (publishProgress.phase === "live") {
      toast.success(`Published ${publishingBlog?.title ?? "blog"}`);
    }
    if (publishProgress.phase === "failed" && publishProgress.errorMessage) {
      toast.error(publishProgress.errorMessage);
    }
  }, [publishProgress?.phase, publishProgress?.errorMessage, publishingBlog?.title]);

  const formatDate = (timestamp?: number) => {
    if (!timestamp) return "N/A";
    return new Date(timestamp).toLocaleDateString();
  };

  const seoBadgeTone = (seoScore?: number) => {
    if (seoScore === undefined || seoScore === null) return "secondary";
    if (seoScore >= 90) return "success";
    if (seoScore >= 80) return "warning";
    return "destructive";
  };

  const renderCard = (blog: any) => {
    const disablePublish = blog.status === "published";
    const disableSchedule = blog.status === "published" || blog.status === "scheduled";
    const isSelected = selected.has(blog._id);
    const toggleSelect = () => {
      setSelected((prev) => {
        const next = new Set(prev);
        if (next.has(blog._id)) next.delete(blog._id);
        else next.add(blog._id);
        return next;
      });
    };
    return (
      <Card key={blog._id}>
        <CardHeader className="space-y-1">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2">
                <input type="checkbox" checked={isSelected} onChange={toggleSelect} />
                <CardTitle className="line-clamp-2">{blog.title || "Untitled blog"}</CardTitle>
              </div>
              <Badge variant={blog.status === "failed" ? "destructive" : "outline"} className="capitalize">
                {blog.status}
              </Badge>
            </div>
          <CardDescription className="flex flex-wrap gap-2 text-xs">
            <span>Created: {formatDate(blog.createdAt)}</span>
            <span>Published: {formatDate(blog.publishedAt)}</span>
            <Badge variant={seoBadgeTone(blog.seoScore)} className="text-xs">
              SEO {blog.seoScore ?? "—"}
            </Badge>
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {blog.heroImageUrl ? (
            <img
              src={blog.heroImageUrl}
              alt={blog.title}
              className="w-full rounded-md border border-slate-200 object-cover h-40"
            />
          ) : (
            <div className="flex h-40 w-full items-center justify-center rounded-md border border-dashed border-slate-300 bg-slate-50 text-sm text-slate-500">
              Hero image pending…
            </div>
          )}

          {blog.status === "published" && (
            <div className="space-y-2 rounded-md border border-slate-200 bg-slate-50 p-3">
              <div className="text-sm font-semibold text-slate-800">Live</div>
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className="text-slate-600">URL:</span>
                {blog.liveUrl ? (
                  <a
                    className="text-indigo-600 hover:underline break-all"
                    href={blog.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {blog.liveUrl}
                  </a>
                ) : (
                  <span className="text-slate-500">Pending deployment</span>
                )}
              </div>
              {blog.liveUrl && <ShareButtons url={blog.liveUrl} title={blog.title} />}
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            <Link to="/dashboard/blogs/$blogId" params={{ blogId: blog._id }}>
              <Button size="sm" variant="default" onClick={() => handleAction("edit", blog._id)}>
                <FileText className="mr-2 h-4 w-4" />
                Edit
              </Button>
            </Link>
            <Button
              size="sm"
              variant="outline"
              disabled={disableSchedule}
              onClick={() => handleAction("schedule", blog._id)}
            >
              <Calendar className="mr-2 h-4 w-4" />
              Schedule
            </Button>
            <Button
              size="sm"
              variant="secondary"
              disabled={disablePublish}
              onClick={() => handleAction("publish", blog._id)}
            >
              <Sparkles className="mr-2 h-4 w-4" />
              Publish
            </Button>
            {blog.status === "failed" && (
              <Button size="sm" variant="secondary" onClick={() => startPublish(blog._id)}>
                <Sparkles className="mr-2 h-4 w-4" />
                Retry publish
              </Button>
            )}
            {blog.liveUrl && (
              <Button size="sm" variant="outline" asChild>
                <a href={blog.liveUrl} target="_blank" rel="noreferrer">
                  <FileText className="mr-2 h-4 w-4" />
                  View Live
                </a>
              </Button>
            )}
            {blog.status === "published" && (
              <Button size="sm" variant="destructive" onClick={() => archive(blog._id)}>
                <FileMinus2 className="mr-2 h-4 w-4" />
                Archive
              </Button>
            )}
            <Button
              size="sm"
              variant="destructive"
              onClick={() => handleAction("delete", blog._id)}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
              </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => toggleSelect()}
            >
              <CheckSquare className="mr-2 h-4 w-4" />
              {isSelected ? "Unselect" : "Select"}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <>
      <div className="min-h-screen bg-gray-50">
        <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold text-gray-900">Blogs</h1>
          <p className="text-sm text-gray-600">
            View and manage generated blogs with live filters, search, and quick actions.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Filters &amp; Controls</CardTitle>
            <CardDescription>Combine filters, sorts, and search to zero in on blogs.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Status</label>
                <Select value={status} onValueChange={setStatus}>
                  <SelectTrigger>
                    <SelectValue placeholder="All statuses" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="scheduled">Scheduled</SelectItem>
                    <SelectItem value="published">Published</SelectItem>
                    <SelectItem value="failed">Failed</SelectItem>
                    <SelectItem value="generating">Generating</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Date range</label>
                <Select
                  value={datePreset}
                  onValueChange={(value) => setDatePreset(value as DatePreset)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Date range" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All time</SelectItem>
                    <SelectItem value="week">This week</SelectItem>
                    <SelectItem value="month">This month</SelectItem>
                    <SelectItem value="custom">Custom</SelectItem>
                  </SelectContent>
                </Select>
                {datePreset === "custom" && (
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      type="date"
                      value={customFrom}
                      onChange={(e) => setCustomFrom(e.target.value)}
                    />
                    <Input
                      type="date"
                      value={customTo}
                      onChange={(e) => setCustomTo(e.target.value)}
                    />
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">SEO score</label>
                <Select value={seoBucket} onValueChange={setSeoBucket}>
                  <SelectTrigger>
                    <SelectValue placeholder="Any SEO score" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="any">Any</SelectItem>
                    <SelectItem value="gt90">&gt; 90</SelectItem>
                    <SelectItem value="80-90">80 - 90</SelectItem>
                    <SelectItem value="lt80">&lt; 80</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Sort</label>
                <Select value={sort} onValueChange={(value) => setSort(value as SortOptions)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sort" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="createdAt-desc">Date created (newest)</SelectItem>
                    <SelectItem value="createdAt-asc">Date created (oldest)</SelectItem>
                    <SelectItem value="seoScore-desc">SEO score (high-low)</SelectItem>
                    <SelectItem value="seoScore-asc">SEO score (low-high)</SelectItem>
                    <SelectItem value="title-asc">Title (A-Z)</SelectItem>
                    <SelectItem value="title-desc">Title (Z-A)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative w-full max-w-sm">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  className="pl-9"
                  placeholder="Search by title"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant={view === "grid" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setView("grid")}
                >
                  <Grid className="mr-2 h-4 w-4" />
                  Grid
                </Button>
                <Button
                  variant={view === "list" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setView("list")}
                >
                  <ListIcon className="mr-2 h-4 w-4" />
                  List
                </Button>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <span>Page size:</span>
                <Select
                  value={String(pageSize)}
                  onValueChange={(value) => setPageSize(Number(value))}
                >
                  <SelectTrigger className="w-20">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="10">10</SelectItem>
                    <SelectItem value="20">20</SelectItem>
                    <SelectItem value="30">30</SelectItem>
                    <SelectItem value="50">50</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Filter className="h-4 w-4 text-slate-500" />
                <span>Showing {items.length} of {blogs?.total ?? 0}</span>
                {status !== "all" && <span className="text-xs text-slate-500">Status: {status}</span>}
                {seoBucket !== "any" && <span className="text-xs text-slate-500">SEO: {seoBucket}</span>}
              </div>
            </div>
          </CardContent>
        </Card>

        {!items.length ? (
          <Card className="border-dashed">
            <CardContent className="py-12 text-center text-sm text-slate-600">
              {emptyStateMessage}
            </CardContent>
          </Card>
        ) : view === "grid" ? (
          <>
            <div className="flex items-center gap-2">
              <Button
                variant="destructive"
                size="sm"
                disabled={!selected.size}
                onClick={async () => {
                  const ids = Array.from(selected);
                  const confirm = window.confirm(`Delete ${ids.length} blog(s)? This cannot be undone.`);
                  if (!confirm) return;
                  try {
                    for (const id of ids) {
                      await deleteBlog({ blogId: id });
                    }
                    toast.success(`Deleted ${ids.length} blog(s)`);
                    setSelected(new Set());
                  } catch (err) {
                    console.error(err);
                    toast.error("Delete failed");
                  }
                }}
              >
                <FileMinus2 className="mr-2 h-4 w-4" />
                Delete Selected
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={!selected.size}
                onClick={async () => {
                  const ids = Array.from(selected);
                  try {
                    for (const id of ids) {
                      const newId = await duplicateBlog({ blogId: id });
                      toast.success("Duplicated");
                      if (ids.length === 1) {
                        window.location.href = `/dashboard/blogs/${newId}`;
                      }
                    }
                    setSelected(new Set());
                  } catch (err) {
                    console.error(err);
                    toast.error("Duplicate failed");
                  }
                }}
              >
                <Copy className="mr-2 h-4 w-4" />
                Duplicate Selected
              </Button>
            </div>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{items.map(renderCard)}</div>
          </>
        ) : (
          <div className="space-y-3">
            {items.map((blog: any) => (
              <Card key={blog._id}>
                <CardContent className="flex flex-col gap-3 py-4 md:flex-row md:items-center">
                  <div className="hidden h-20 w-32 overflow-hidden rounded border border-slate-200 md:block">
                    {blog.heroImageUrl ? (
                      <img
                        src={blog.heroImageUrl}
                        alt={blog.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-slate-50 text-xs text-slate-500">
                        No image
                      </div>
                    )}
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="checkbox"
                        checked={selected.has(blog._id)}
                        onChange={() => {
                          setSelected((prev) => {
                            const next = new Set(prev);
                            if (next.has(blog._id)) next.delete(blog._id);
                            else next.add(blog._id);
                            return next;
                          });
                        }}
                      />
                      <span className="font-semibold">{blog.title || "Untitled blog"}</span>
                      <Badge variant={blog.status === "failed" ? "destructive" : "outline"} className="capitalize">
                        {blog.status}
                      </Badge>
                      <Badge variant={seoBadgeTone(blog.seoScore)} className="text-xs">
                        SEO {blog.seoScore ?? "—"}
                      </Badge>
                    </div>
                    <div className="text-xs text-slate-600">
                      Created: {formatDate(blog.createdAt)} · Published: {formatDate(blog.publishedAt)}
                    </div>
                    {blog.status === "published" && (
                      <div className="space-y-2 rounded-md border border-slate-200 bg-slate-50 p-3">
                        <div className="text-xs font-semibold text-slate-800">Live</div>
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="text-slate-600">URL:</span>
                          {blog.liveUrl ? (
                            <a
                              className="text-indigo-600 hover:underline break-all"
                              href={blog.liveUrl}
                              target="_blank"
                              rel="noreferrer"
                            >
                              {blog.liveUrl}
                            </a>
                          ) : (
                            <span className="text-slate-500">Pending deployment</span>
                          )}
                        </div>
                        {blog.liveUrl && <ShareButtons url={blog.liveUrl} title={blog.title} />}
                      </div>
                    )}
                    <div className="flex flex-wrap gap-2 pt-2">
                      <Link to="/dashboard/blogs/$blogId" params={{ blogId: blog._id }}>
                        <Button size="sm" variant="default" onClick={() => handleAction("edit", blog._id)}>
                          <FileText className="mr-2 h-4 w-4" />
                          Edit
                        </Button>
                      </Link>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={blog.status === "published" || blog.status === "scheduled"}
                        onClick={() => handleAction("schedule", blog._id)}
                      >
                        <Calendar className="mr-2 h-4 w-4" />
                        Schedule
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        disabled={blog.status === "published"}
                        onClick={() => handleAction("publish", blog._id)}
                      >
                        <Sparkles className="mr-2 h-4 w-4" />
                        Publish
                      </Button>
                      {blog.status === "failed" && (
                        <Button size="sm" variant="secondary" onClick={() => startPublish(blog._id)}>
                          <Sparkles className="mr-2 h-4 w-4" />
                          Retry
                        </Button>
                      )}
                      {blog.liveUrl && (
                        <Button size="sm" variant="outline" asChild>
                          <a href={blog.liveUrl} target="_blank" rel="noreferrer">
                            <FileText className="mr-2 h-4 w-4" />
                            View Live
                          </a>
                        </Button>
                      )}
                      {blog.status === "published" && (
                        <Button size="sm" variant="destructive" onClick={() => archive(blog._id)}>
                          <FileMinus2 className="mr-2 h-4 w-4" />
                          Archive
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => {
                          setSelected(new Set([blog._id]));
                        }}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={async () => {
                          try {
                      const newId = await duplicateBlog({ blogId: blog._id });
                      toast.success("Duplicated");
                      window.location.href = `/dashboard/blogs/${newId}`;
                    } catch (err) {
                      console.error(err);
                      toast.error("Duplicate failed");
                    }
                  }}
                      >
                        <Copy className="mr-2 h-4 w-4" />
                        Duplicate
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

          {hasMore && (
            <div className="flex items-center justify-center">
              <Button variant="outline" onClick={() => setPage((p) => p + 1)}>
                Load more
              </Button>
            </div>
          )}
        </div>
      </div>
      <Dialog open={Boolean(publishingBlogId)} onOpenChange={(open) => (!open ? closePublishModal() : null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Publish now</DialogTitle>
            <DialogDescription>
              Track deployment progress for {publishingBlog?.title ?? "selected blog"}.
            </DialogDescription>
          </DialogHeader>
          <DeploymentStatus
            progress={publishProgress}
            blogTitle={publishingBlog?.title}
            onCancel={handleCancelPublish}
            isCancelling={isCancellingPublish}
            onRetry={() => publishingBlogId && startPublish(publishingBlogId)}
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={closePublishModal}>
              Close
            </Button>
            {publishProgress?.phase !== "live" && publishProgress?.phase !== "failed" && (
              <Button variant="destructive" onClick={handleCancelPublish} disabled={isCancellingPublish}>
                {isCancellingPublish ? "Cancelling..." : "Cancel publish"}
              </Button>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
