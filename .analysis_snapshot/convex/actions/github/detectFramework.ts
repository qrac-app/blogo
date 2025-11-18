"use node";

import { Octokit } from "@octokit/rest";
import { v } from "convex/values";

import { authAction } from "../../auth";
import { fetchGitHubAccessToken } from "./token";
import { mapGitHubError } from "./errors";

type Framework = "nextjs" | "astro" | "nuxt" | "tanstack-start";

export const detectFramework = authAction({
  args: {
    repoOwner: v.string(),
    repoName: v.string(),
  },
  handler: async (ctx, args) => {
    const accessToken = await fetchGitHubAccessToken(ctx);
    const octokit = new Octokit({ auth: accessToken });

    try {
      const { data } = await octokit.repos.getContent({
        owner: args.repoOwner,
        repo: args.repoName,
        path: "package.json",
      });

      if (!("content" in data) || !data.content) {
        return {
          framework: null,
          error: "package.json is not a file. Please select the correct repository.",
        };
      }

      let packageJson: Record<string, unknown>;
      try {
        const decoded = Buffer.from(data.content, "base64").toString("utf-8");
        packageJson = JSON.parse(decoded);
      } catch {
        return {
          framework: null,
          error: "Invalid package.json format.",
        };
      }

      const deps = {
        ...((packageJson.dependencies as Record<string, string> | undefined) ?? {}),
        ...((packageJson.devDependencies as Record<string, string> | undefined) ?? {}),
      };

      const framework = detectFromDependencies(deps);
      const error = framework ? null : "Unknown framework. Please select manually.";

      return { framework, error };
    } catch (error) {
      const status = typeof error === "object" && error !== null ? (error as any).status : undefined;
      if (status === 404) {
        return {
          framework: null,
          error: "package.json not found. Is this a valid project repository?",
        };
      }
      throw mapGitHubError(error);
    }
  },
});

function detectFromDependencies(deps: Record<string, string>): Framework | null {
  if (deps["@tanstack/start"]) return "tanstack-start";
  if (deps.next) return "nextjs";
  if (deps.astro) return "astro";
  if (deps.nuxt) return "nuxt";
  return null;
}
