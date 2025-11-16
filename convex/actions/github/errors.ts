"use node";

import { ConvexError } from "convex/values";

export function mapGitHubError(error: any): Error {
  if (error instanceof TypeError && error.message?.includes("fetch")) {
    return new ConvexError({
      title: "Connection failed",
      message: "Check your internet connection and try again.",
      action: "retry",
    });
  }

  const status = error?.status;
  const headers = error?.response?.headers ?? {};

  if (status === 401) {
    return new ConvexError({
      title: "GitHub connection expired",
      message: "Please reconnect your GitHub account.",
      action: "reconnect",
    });
  }

  if (status === 403) {
    if (headers["x-ratelimit-remaining"] === "0") {
      const reset = parseInt(headers["x-ratelimit-reset"] ?? "0", 10);
      const retryAfter = Math.max(reset - Math.floor(Date.now() / 1000), 0);
      return new ConvexError({
        title: "Rate limit exceeded",
        message: "Too many requests. Try again after the cooldown.",
        action: "retry",
        retryAfter,
      });
    }
    return new ConvexError({
      title: "Permission denied",
      message: "Missing repository permissions. Please re-authorize blogo.",
      action: "reconnect",
    });
  }

  if (status === 404) {
    return new ConvexError({
      title: "Repository not found",
      message: "The repository may have been deleted, renamed, or made private.",
      action: "none",
    });
  }

  if ([500, 502, 503].includes(status)) {
    return new ConvexError({
      title: "GitHub service issue",
      message: "GitHub is experiencing issues. Please try again shortly.",
      action: "retry",
    });
  }

  if (typeof error?.message === "string") {
    return new ConvexError({
      title: "Unexpected error",
      message: error.message,
      action: "retry",
    });
  }

  return new ConvexError({
    title: "GitHub request failed",
    message: "Please try again.",
    action: "retry",
  });
}
