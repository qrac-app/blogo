"use node";

export function mapGitHubError(error: unknown): Error {
  if (typeof error === "object" && error !== null) {
    const anyError = error as { status?: number; message?: string };
    if (anyError.status === 401) {
      return new Error("GitHub token expired. Please reconnect your account.");
    }
    if (anyError.status === 403) {
      return new Error("GitHub rate limit exceeded. Please wait a moment and try again.");
    }
    if (anyError.status === 404) {
      return new Error("Repository not found or access denied.");
    }
    if (typeof anyError.message === "string") {
      return new Error(anyError.message);
    }
  }

  return new Error("GitHub request failed. Please try again.");
}
