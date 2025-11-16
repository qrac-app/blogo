import { createFileRoute, redirect } from "@tanstack/react-router";
import { api } from "convex/_generated/api";
import { useMutation, useQuery } from "convex/react";
import { toast } from "sonner";

import { Button } from "~/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";

const apiAny = api as any;

export const Route = createFileRoute("/dashboard/drafts")({
  beforeLoad: ({ context }) => {
    if (!context.userId) {
      throw redirect({ to: "/login" });
    }
  },
  component: DraftsPage,
});

function DraftsPage() {
  const drafts = useQuery(apiAny.queries.blogs.listDrafts);
  const retryGeneration = useMutation(apiAny.mutations.ai.retryGeneration);

  const handleRetry = async (blogId: string) => {
    try {
      await retryGeneration({ blogId });
      toast.success("Retry started. Check back in a few minutes.");
    } catch (error) {
      console.error("Retry failed", error);
      toast.error("Failed to retry generation. Please try again.");
    }
  };

  if (drafts === undefined) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <p className="text-sm text-muted-foreground">Loading drafts...</p>
      </div>
    );
  }

  if (!drafts.length) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <h1 className="text-2xl font-bold mb-4">Drafts</h1>
        <p className="text-sm text-muted-foreground">
          You don&apos;t have any generated blogs yet. Start one from the
          dashboard.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-4">
      <h1 className="text-2xl font-bold">Drafts</h1>

      {drafts.map((blog: any) => (
        <Card key={blog._id}>
          <CardHeader>
            <CardTitle>{blog.title}</CardTitle>
            <CardDescription>
              Status:{" "}
              <span className="font-medium">
                {blog.status.charAt(0).toUpperCase() +
                  blog.status.slice(1)}
              </span>
              {typeof blog.seoScore === "number" && (
                <span className="ml-2 text-xs">
                  · SEO Score: {blog.seoScore}
                </span>
              )}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {blog.heroImageUrl && (
              <img
                src={blog.heroImageUrl}
                alt="Hero"
                className="w-full max-h-48 object-cover rounded border"
              />
            )}

            {blog.status === "failed" && blog.errorMessage && (
              <div className="bg-red-50 border border-red-200 p-3 rounded text-sm text-red-800">
                <p>
                  Generation failed: {blog.errorMessage}
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleRetry(blog._id)}
                  className="mt-2"
                >
                  Retry
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
