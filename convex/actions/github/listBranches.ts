"use node";

import { Octokit } from "@octokit/rest";
import { v } from "convex/values";

import { action } from "../../_generated/server";
import { fetchGitHubAccessToken } from "./token";
import { mapGitHubError } from "./errors";

export const listBranches = action({
  args: {
    repoOwner: v.string(),
    repoName: v.string(),
  },
  handler: async (ctx, args) => {
    const accessToken = await fetchGitHubAccessToken(ctx);
    const octokit = new Octokit({ auth: accessToken });

    try {
      const { data } = await octokit.repos.listBranches({
        owner: args.repoOwner,
        repo: args.repoName,
        per_page: 50,
      });

      return data.map((branch) => ({
        name: branch.name,
        sha: branch.commit?.sha ?? "",
        protected: branch.protected ?? false,
      }));
    } catch (error) {
      throw mapGitHubError(error);
    }
  },
});
