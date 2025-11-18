import { useState } from "react";

import { createFileRoute, redirect, useRouter } from "@tanstack/react-router";
import { api } from "convex/_generated/api";
import { useConvexAuth, useMutation } from "convex/react";
import { toast } from "sonner";

import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";

const apiAny = api as any;

export const Route = createFileRoute("/dashboard/generate")({
  beforeLoad: ({ context }) => {
    if (!context.userId) {
      throw redirect({ to: "/login" });
    }
  },
  component: GenerateBlogPage,
});

function GenerateBlogPage() {
  const { isAuthenticated } = useConvexAuth();
  const router = useRouter();
  const [topic, setTopic] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  const createBlog = useMutation(apiAny.mutations.blogs.createBlog);
  const startGeneration = useMutation(apiAny.mutations.ai.startGeneration);

  const handleGenerate = async () => {
    if (!topic.trim() || !isAuthenticated) return;

    setIsGenerating(true);
    try {
      const trimmedTopic = topic.trim();

      const blogId = await createBlog({ topic: trimmedTopic });

      await startGeneration({
        blogId,
        topic: trimmedTopic,
      });

      toast.success(
        "Blog generation started! Check drafts in ~3 minutes.",
      );

      router.navigate({ to: "/dashboard/drafts" });
    } catch (error) {
      console.error("Blog generation failed", error);
      toast.error("Generation failed. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Generate Blog</h1>

      <div className="space-y-4">
        <div>
          <label htmlFor="topic" className="block text-sm font-medium mb-2">
            Blog Topic
          </label>
          <Input
            id="topic"
            type="text"
            placeholder="e.g., Top 10 AI tools for developers in 2026"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            disabled={isGenerating}
            className="w-full"
          />
          <p className="text-sm text-muted-foreground mt-1">
            Describe what you want the blog to be about. Be specific for better results.
          </p>
        </div>

        <Button
          onClick={handleGenerate}
          disabled={!topic.trim() || isGenerating}
          className="w-full"
        >
          {isGenerating ? "Starting Generation..." : "Generate Blog"}
        </Button>

        {isGenerating && (
          <p className="text-sm text-center text-muted-foreground">
            This will take about 3 minutes. You can navigate away and
            check drafts later.
          </p>
        )}
      </div>
    </div>
  );
}
