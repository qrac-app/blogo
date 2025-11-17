"use node";

import { Octokit } from "@octokit/rest";
import { ConvexError, v } from "convex/values";

import type { ActionCtx } from "../../_generated/server";
import { action } from "../../_generated/server";
import { api } from "../../_generated/api";
import { authComponent } from "../../auth";
import type { PublishFrontmatter } from "../../lib/publish";
import { buildLiveUrl, buildMdxContent, getContentDirectory, prependLog, resolveUniquePath, toKebabSlug } from "../../lib/publish";
import { fetchGitHubAccessToken } from "./token";
import { mapGitHubError } from "./errors";

type ProgressPhase = "commit" | "build" | "deploy" | "live" | "failed";


async function recordFailure(ctx: ActionCtx, params: {
  blogId: string;
  userId: string;
  phase: "commit" | "build" | "deploy";
  message: string;
  retryable?: boolean;
  attempts?: number;
  statusCode?: number;
}) {
  // Use mutation to record failure since actions cannot access db directly
  try {
    await ctx.runMutation((api as any)["mutations/blogs"].recordFailure, {
      blogId: params.blogId,
      phase: params.phase,
      message: params.message,
      retryable: params.retryable,
      attempts: params.attempts,
      statusCode: params.statusCode,
      userId: params.userId,
    });
  } catch (error) {
    // Log failure but don't throw - this is best-effort error tracking
    console.error("Failed to record deployment failure:", error);
  }
}

async function upsertProgress(
  ctx: ActionCtx,
  params: {
    blogId: string;
    userId: string;
    phase: ProgressPhase;
    percentage: number;
    statusText?: string;
    logMessage?: string;
    errorMessage?: string;
    commitSha?: string;
    liveUrl?: string;
    estimatedTimeRemaining?: number;
  },
) {
  // Fetch existing progress via query (read-only)
  const existing = await ctx.runQuery(api.queries.progress.getByBlog as any, {
    blogId: params.blogId,
  });

  const logs = params.logMessage
    ? prependLog(existing?.logs ?? [], params.logMessage)
    : (existing?.logs ?? []);

  // Use mutation to create or update progress
  try {
    if (existing) {
      await ctx.runMutation((api as any)["mutations/progress"].updateProgress, {
        progressId: existing._id,
        phase: params.phase,
        percentage: params.percentage,
        statusText: params.statusText ?? existing.statusText,
        logs,
        estimatedTimeRemaining: params.estimatedTimeRemaining ?? existing.estimatedTimeRemaining,
        errorMessage: params.errorMessage,
        commitSha: params.commitSha ?? existing.commitSha,
        liveUrl: params.liveUrl ?? existing.liveUrl,
      });
      return existing._id;
    } else {
      return await ctx.runMutation((api as any)["mutations/progress"].createProgress, {
        blogId: params.blogId,
        userId: params.userId,
        phase: params.phase,
        percentage: params.percentage,
        statusText: params.statusText,
        logs,
        estimatedTimeRemaining: params.estimatedTimeRemaining,
        errorMessage: params.errorMessage,
        commitSha: params.commitSha,
        liveUrl: params.liveUrl,
      });
    }
  } catch (error) {
    // Log error but don't throw - progress tracking is best-effort
    console.error("Failed to update progress:", error);
    return undefined;
  }
}

export const commitBlog = action({
  args: {
    blogId: v.id("blogs"),
  },
  handler: async (ctx, args): Promise<{ status: "published"; path: string; slug: string; commitSha?: string }> => {
    let userId = "";
    let attempts = 0;
    try {
    const user = await authComponent.getAuthUser(ctx);
    if (!user) {
      throw new Error("Not authenticated");
    }
    userId = (user as any).userId || user._id.toString();

    const blog = await ctx.runQuery(api.queries.blogs.getBlog as any, {
      blogId: args.blogId,
    });
    if (!blog) {
      throw new ConvexError({ message: "Blog not found", action: "none" });
    }
    if (blog.userId !== userId) {
      throw new ConvexError({ message: "Not authorized to publish this blog", action: "none" });
    }

    const validation = await ctx.runAction((api as any)["actions/github/validateBeforePublish"].validateBeforePublish, {});
    if (!validation?.valid) {
      const validationError =
        validation?.errors?.join("; ") || "Pre-publish validation failed. Please reconnect GitHub.";
      await ctx.runMutation(api.mutations.blogs.markFailed as any, {
        blogId: args.blogId,
        errorMessage: validationError,
        failurePhase: "commit",
        retryCount: attempts,
      });
      await recordFailure(ctx, {
        blogId: args.blogId,
        userId,
        phase: "commit",
        message: "Pre-publish validation failed",
        retryable: false,
        attempts,
      });
      await upsertProgress(ctx, {
        blogId: args.blogId,
        userId,
        phase: "failed",
        percentage: 100,
        statusText: "Validation failed",
        logMessage: validationError,
        errorMessage: validationError,
      });
      throw new ConvexError({ message: validationError, action: "fix" });
    }

    const connection = await ctx.runQuery(api.queries.github.getConnection as any, {});
    if (!connection?.repoOwner || !connection?.repoName) {
      throw new ConvexError({
        message: "GitHub connection missing repository information.",
        action: "reconnect",
      });
    }
    const branch = connection.branch || "main";

    const attemptResult = await ctx.runMutation(api.mutations.blogs.recordPublishAttempt as any, {
      blogId: args.blogId,
    });
    attempts = attemptResult?.attempts ?? attempts;

    await upsertProgress(ctx, {
      blogId: args.blogId,
      userId,
      phase: "commit",
      percentage: 10,
      statusText: "Validating repository and branch",
      logMessage: `Target repo ${connection.repoOwner}/${connection.repoName} on ${branch}`,
      estimatedTimeRemaining: 90,
    });

    let accessToken: string;
    try {
      accessToken = await fetchGitHubAccessToken(ctx);
    } catch (error) {
      await recordFailure(ctx, {
        blogId: args.blogId,
        userId,
        phase: "commit",
        message: "GitHub authentication failed. Please reconnect.",
        retryable: true,
        attempts,
      });
      await ctx.runMutation(api.mutations.blogs.markFailed as any, {
        blogId: args.blogId,
        errorMessage: "GitHub authentication failed. Please reconnect.",
        failurePhase: "commit",
        retryCount: attempts,
      });
      await upsertProgress(ctx, {
        blogId: args.blogId,
        userId,
        phase: "failed",
        percentage: 100,
        statusText: "Authentication failed",
        logMessage: "GitHub token unavailable",
        errorMessage: "GitHub authentication failed. Please reconnect.",
      });
      throw mapGitHubError(error);
    }

    const octokit = new Octokit({ auth: accessToken });

    const baseSlug = toKebabSlug(blog.frontmatter?.title || blog.title || "blog");
    const frontmatter: PublishFrontmatter = {
      title: blog.frontmatter?.title || blog.title || "Blog",
      description: blog.frontmatter?.description || "",
      date: blog.frontmatter?.date || new Date(blog.updatedAt ?? Date.now()).toISOString(),
      tags: blog.frontmatter?.tags || [],
      image: blog.frontmatter?.image || "",
      seoScore: blog.frontmatter?.seoScore ?? blog.seoScore ?? 0,
    };

    // Get framework-specific content directory
    const contentDir = getContentDirectory(connection.framework);
    let slug = baseSlug;
    let path = `${contentDir}/${baseSlug}.mdx`;
    try {
      const resolved = await resolveUniquePath(
        baseSlug,
        async (checkSlug) => {
          const fullPath = `${contentDir}/${checkSlug}.mdx`;
          try {
            await octokit.repos.getContent({
              owner: connection.repoOwner,
              repo: connection.repoName,
              path: fullPath,
              ref: branch,
            });
            return true;
          } catch (error: any) {
            if (error?.status === 404) return false;
            throw mapGitHubError(error);
          }
        },
        contentDir,
      );
      slug = resolved.slug;
      path = resolved.path;
    } catch (error) {
      const mapped = mapGitHubError(error);
      await recordFailure(ctx, {
        blogId: args.blogId,
        userId,
        phase: "commit",
        message: (mapped as any)?.message ?? "Failed to resolve path",
        retryable: true,
        attempts,
      });
      await upsertProgress(ctx, {
        blogId: args.blogId,
        userId,
        phase: "failed",
        percentage: 100,
        statusText: "Could not resolve unique path",
        logMessage: "Failed to generate slug/path",
        errorMessage: (mapped as any)?.message ?? "Failed to resolve path",
      });
      await ctx.runMutation(api.mutations.blogs.markFailed as any, {
        blogId: args.blogId,
        errorMessage: (mapped as any)?.message ?? "Failed to resolve path",
      });
      throw mapped;
    }

    await upsertProgress(ctx, {
      blogId: args.blogId,
      userId,
      phase: "commit",
      percentage: 25,
      statusText: "Preparing commit payload",
      logMessage: `Resolved path ${path}`,
      estimatedTimeRemaining: 70,
    });

    // Use custom domain if set, otherwise live URL is undefined (user's site will handle deployment)
    const liveUrl = connection.customDomain ? buildLiveUrl(connection.customDomain, slug) : undefined;

    const mdxContent = buildMdxContent(frontmatter, blog.content || "");
    const contentBase64 = Buffer.from(mdxContent, "utf-8").toString("base64");
    const message = `Add blog: ${frontmatter.title}`;

    let commitSha: string | undefined;

    try {
      const response = await octokit.repos.createOrUpdateFileContents({
        owner: connection.repoOwner,
        repo: connection.repoName,
        path,
        message,
        content: contentBase64,
        branch,
      });
      commitSha = response?.data?.commit?.sha;
    } catch (error) {
      const mapped = mapGitHubError(error);
      await ctx.runMutation(api.mutations.blogs.markFailed as any, {
        blogId: args.blogId,
        errorMessage: (mapped as any)?.message ?? "GitHub commit failed",
        failurePhase: "commit",
        retryCount: attempts,
      });
      await recordFailure(ctx, {
        blogId: args.blogId,
        userId,
        phase: "commit",
        message: (mapped as any)?.message ?? "GitHub commit failed",
        retryable: true,
        attempts,
        statusCode: (error as any)?.status,
      });
      await upsertProgress(ctx, {
        blogId: args.blogId,
        userId,
        phase: "failed",
        percentage: 100,
        statusText: "Commit failed",
        logMessage: "GitHub commit failed",
        errorMessage: (mapped as any)?.message ?? "GitHub commit failed",
      });
      throw mapped;
    }

    await upsertProgress(ctx, {
      blogId: args.blogId,
      userId,
      phase: "build",
      percentage: 50,
      statusText: "Repository updated",
      logMessage: `Commit SHA: ${commitSha ?? "unknown"}`,
      commitSha,
      estimatedTimeRemaining: 45,
    });

    await upsertProgress(ctx, {
      blogId: args.blogId,
      userId,
      phase: "deploy",
      percentage: 80,
      statusText: "Site deploying",
      logMessage: "Your site is building and deploying. This typically takes 1-5 minutes.",
      commitSha,
      estimatedTimeRemaining: 20,
    });

    await ctx.runMutation(api.mutations.blogs.markPublished as any, {
      blogId: args.blogId,
      commitSha,
      githubPath: path,
      slug,
      liveUrl,
    });

    const successMessage = liveUrl
      ? `Blog published to repository and will be available at ${liveUrl}`
      : "Blog published to repository. Configure a custom domain in settings to see live URL.";

    const logMessage = liveUrl
      ? `Blog will be live at ${liveUrl} once your site deploys`
      : "Committed to repository successfully. Your site will build and deploy automatically.";

    await upsertProgress(ctx, {
      blogId: args.blogId,
      userId,
      phase: "live",
      percentage: 100,
      statusText: successMessage,
      logMessage,
      commitSha,
      liveUrl,
      estimatedTimeRemaining: 0,
    });

    return { status: "published" as const, path, slug, commitSha };
    } catch (err: any) {
      const message = err?.message ?? "Publish failed";
      const statusCode = err?.status;
      try {
        await recordFailure(ctx, {
          blogId: args.blogId,
          userId: userId ?? "",
          phase: "deploy",
          message,
          retryable: true,
          statusCode,
        });
        await ctx.runMutation(api.mutations.blogs.markFailed as any, {
          blogId: args.blogId,
          errorMessage: message,
          failurePhase: "deploy",
        });
        await upsertProgress(ctx, {
          blogId: args.blogId,
          userId: userId ?? "",
          phase: "failed",
          percentage: 100,
          statusText: "Deployment failed",
          logMessage: message,
          errorMessage: message,
        });
      } catch {
        // ignore secondary failures
      }
      throw err;
    }
  },
});
