"use node";

import { Octokit } from "@octokit/rest";
import { action } from "../../_generated/server";
import { api } from "../../_generated/api";

import { authComponent } from "../../auth";
import { fetchGitHubAccessToken } from "./token";
import { mapGitHubError } from "./errors";

type ValidationResult = {
  valid: boolean;
  errors: string[];
  warnings: string[];
};

// Simple in-memory cache (process scoped). Optional for AC-11.
const cache: Record<string, { result: ValidationResult; expiresAt: number }> = {};
const CACHE_TTL_MS = 5 * 60 * 1000;

export const validateBeforePublish = action({
  args: {},
  handler: async (ctx): Promise<ValidationResult> => {
    const user = await authComponent.getAuthUser(ctx);
    if (!user) {
      return { valid: false, errors: ["User not authenticated"], warnings: [] };
    }

    const cacheKey = String(user._id);
    const cached = cache[cacheKey];
    if (cached && cached.expiresAt > Date.now()) {
      return cached.result;
    }

    const errors: string[] = [];
    const warnings: string[] = [];

    const connection = await ctx.runQuery(api.queries.github.getConnection as any, {});

    if (!connection || !connection.repoOwner || !connection.repoName) {
      return {
        valid: false,
        errors: ["No GitHub repository connected. Connect via dashboard."],
        warnings,
      };
    }

    let accessToken: string;
    try {
      accessToken = await fetchGitHubAccessToken(ctx);
    } catch (error) {
      errors.push("GitHub authentication failed. Please reconnect.");
      throw mapGitHubError(error);
    }

    const octokit = new Octokit({ auth: accessToken });

    // Run key checks in parallel for speed
    try {
      await octokit.users.getAuthenticated(); // token valid
      const [repo, branch] = await Promise.all([
        octokit.repos.get({ owner: connection.repoOwner, repo: connection.repoName }),
        octokit.repos.getBranch({
          owner: connection.repoOwner,
          repo: connection.repoName,
          branch: connection.branch,
        }),
      ]);

      if (!repo.data.permissions?.push) {
        errors.push(
          `Missing write permissions to ${connection.repoOwner}/${connection.repoName}. Re-authorize blogo.`,
        );
      }

      if (!branch?.data?.name) {
        errors.push(`Branch '${connection.branch}' not found.`);
      }
    } catch (error) {
      const status = (error as any)?.status;
      if (status === 401) {
        errors.push("GitHub token expired. Please reconnect.");
      } else if (status === 403) {
        errors.push("Permission denied. Re-authorize blogo to access repository.");
      } else if (status === 404) {
        errors.push(
          `Repository or branch not found. It may have been deleted, renamed, or made private.`,
        );
      } else {
        errors.push("GitHub validation failed. Please try again.");
      }
      const result = { valid: errors.length === 0, errors, warnings };
      cache[cacheKey] = { result, expiresAt: Date.now() + CACHE_TTL_MS };
      return result;
    }

    // Content-collections (advisory only)
    try {
      if (connection.framework) {
        const cc = await ctx.runAction((api as any)["actions/github/validateContentCollections"].validateContentCollections, {
          repoOwner: connection.repoOwner,
          repoName: connection.repoName,
          framework: connection.framework,
          branch: connection.branch || "main",
        });
        if (cc?.status !== "configured") {
          warnings.push(cc?.message ?? "Content-collections not configured.");
        }
      }
    } catch (error) {
      warnings.push("Content-collections validation failed. You can still publish.");
    }

    const result: ValidationResult = { valid: errors.length === 0, errors, warnings };
    cache[cacheKey] = { result, expiresAt: Date.now() + CACHE_TTL_MS };
    return result;
  },
});
