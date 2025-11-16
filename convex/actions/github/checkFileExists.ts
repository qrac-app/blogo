"use node";

import { Octokit } from "@octokit/rest";
import { v } from "convex/values";

import { authAction } from "../../auth";
import { fetchGitHubAccessToken } from "./token";
import { mapGitHubError } from "./errors";

export const checkFileExists = authAction({
  args: {
    repoOwner: v.string(),
    repoName: v.string(),
    filePath: v.string(),
  },
  handler: async (ctx, args) => {
    const accessToken = await fetchGitHubAccessToken(ctx);
    const octokit = new Octokit({ auth: accessToken });

    try {
      await octokit.repos.getContent({
        owner: args.repoOwner,
        repo: args.repoName,
        path: args.filePath,
      });
      return { exists: true as const };
    } catch (error: any) {
      if (error?.status === 404) {
        return { exists: false as const };
      }
      throw mapGitHubError(error);
    }
  },
});
