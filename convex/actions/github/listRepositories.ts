"use node";

import { Octokit } from "@octokit/rest";
import { v } from "convex/values";

import { action } from "../../_generated/server";
import { fetchGitHubAccessToken } from "./token";
import { mapGitHubError } from "./errors";

type ListRepositoriesArgs = {
  page?: number;
  perPage?: number;
};

export const listRepositories = action({
  args: {
    page: v.optional(v.number()),
    perPage: v.optional(v.number()),
  },
  handler: async (ctx, args: ListRepositoriesArgs) => {
    const page = Math.max(1, args.page ?? 1);
    const perPage = Math.min(Math.max(1, args.perPage ?? 100), 100);

    const accessToken = await fetchGitHubAccessToken(ctx);
    const octokit = new Octokit({ auth: accessToken });

    try {
      const response = await octokit.repos.listForAuthenticatedUser({
        sort: "updated",
        per_page: perPage,
        page,
        affiliation: "owner,collaborator,organization_member",
      });

      const linkHeader = response.headers?.link ?? "";
      const hasMore = linkHeader.includes('rel="next"');

      return {
        page,
        perPage,
        hasMore,
        repositories: response.data.map((repo) => ({
          id: repo.id,
          owner: repo.owner?.login ?? "",
          name: repo.name,
          fullName: repo.full_name,
          description: repo.description ?? "No description",
          updatedAt: repo.updated_at,
          isPrivate: repo.private ?? false,
          defaultBranch: repo.default_branch,
          visibility: repo.visibility ?? (repo.private ? "private" : "public"),
        })),
      };
    } catch (error) {
      throw mapGitHubError(error);
    }
  },
});
