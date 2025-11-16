import { createFileRoute, redirect } from "@tanstack/react-router";
import { api } from "convex/_generated/api";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { useState } from "react";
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
  const regenerateHeroImage = useMutation(
    apiAny.actions.ai.generateHeroImageAi.generateHeroImageAi,
  );
  const regenerateUnsplashHero = useMutation(
    apiAny.actions.ai.regenerateUnsplashHero.regenerateUnsplashHero,
  );
  const { userId } = useConvexAuth() as any;
  const [expandedBlog, setExpandedBlog] = useState<string | null>(null);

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

      {drafts.map((blog: any) => {
        const regens = blog.heroRegenerations ?? { unsplash: 0, ai: 0 };
        const unsplashRemaining = Math.max(3 - regens.unsplash, 0);
        const aiUsed = regens.ai >= 1;

        return (
          <Card key={blog._id}>
            <CardHeader>
              <CardTitle>{blog.title}</CardTitle>
              <CardDescription>
                Status:{" "}
                <span className="font-medium">
                  {blog.status.charAt(0).toUpperCase() + blog.status.slice(1)}
                </span>
                {typeof blog.seoScore === "number" && (
                  <span className="ml-2 text-xs text-muted-foreground">
                    · SEO Score: {blog.seoScore}
                  </span>
                )}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {blog.heroImageUrl ? (
                <img
                  src={blog.heroImageUrl}
                  alt={blog.title}
                  className="w-full rounded border border-gray-300 object-cover max-h-48"
                />
              ) : (
                <div className="h-48 w-full border border-dashed border-gray-400 rounded flex items-center justify-center text-sm text-muted-foreground">
                  Hero image pending...
                </div>
              )}

              {blog.content ? (
                <div className="space-y-1">
                  <pre className="text-sm bg-white/80 text-slate-900 rounded p-3 whitespace-pre-wrap break-words overflow-y-auto max-h-64">
                    {expandedBlog === blog._id ? blog.content : blog.content.slice(0, 600)}
                    {expandedBlog !== blog._id && blog.content.length > 600 && "…"}
                  </pre>
                  {blog.content.length > 600 && (
                    <Button
                      variant="link"
                      size="sm"
                      onClick={() =>
                        setExpandedBlog(
                          expandedBlog === blog._id ? null : blog._id,
                        )
                      }
                    >
                      {expandedBlog === blog._id ? "Collapse" : "Show full preview"}
                    </Button>
                  )}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Content pending...
                </p>
              )}

              {blog.status === "failed" && blog.errorMessage && (
                <div className="bg-red-50 border border-red-200 p-3 rounded text-sm text-red-800">
                  <p>Generation failed: {blog.errorMessage}</p>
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

              <div className="space-y-2 text-sm">
                <div className="rounded border border-slate-200 bg-slate-50 p-3">
                  <p className="font-medium">Free Unsplash hero</p>
                  <p className="text-xs text-slate-500">
                    You can regenerate this up to 3 times. Restarts use the
                    same free image search.
                  </p>
                  <p className="text-xs text-slate-600">
                    Used: {regens.unsplash}/3
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={!userId || unsplashRemaining <= 0}
                    onClick={async () => {
                      if (!userId) {
                        toast.error("Sign in to regenerate hero images.");
                        return;
                      }
                      try {
                      await regenerateUnsplashHero({ blogId: blog._id });
                        toast.success("Unsplash hero regenerated.");
                      } catch (error) {
                        console.error("Unsplash regen failed", error);
                        toast.error(
                          (error as Error).message ||
                            "Could not regenerate the free hero.",
                        );
                      }
                    }}
                  >
                    Regenerate free hero ({unsplashRemaining} left)
                  </Button>
                </div>

                <div className="rounded border border-slate-200 bg-slate-50 p-3">
                  <p className="font-medium">AI hero (one shot)</p>
                  <p className="text-xs text-slate-500">
                    Use your own prompt; one regeneration per draft.
                  </p>
                  <Button
                    variant="default"
                    size="sm"
                    disabled={!userId || aiUsed}
                    onClick={async () => {
                      if (!userId) {
                        toast.error("Sign in to regenerate hero images.");
                        return;
                      }
                      const prompt = window.prompt(
                        "Custom hero image prompt:",
                        "",
                      );
                      try {
                        await regenerateHeroImage({
                          blogId: blog._id,
                          topic: blog.title,
                          title: blog.title,
                          userId,
                          customPrompt: prompt || undefined,
                        });
                        toast.success("AI hero generation queued.");
                      } catch (error) {
                        console.error("AI hero failed", error);
                        toast.error(
                          (error as Error).message ||
                            "Could not generate the AI hero image.",
                        );
                      }
                    }}
                  >
                    {aiUsed ? "AI hero used" : "Generate AI hero"}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
