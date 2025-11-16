"use node";

import { authAction } from "../../auth";
import { fetchGitHubAccessToken } from "./token";

export const tokenStatus = authAction({
  args: {},
  handler: async (ctx) => {
    try {
      await fetchGitHubAccessToken(ctx);
      return { hasToken: true as const };
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "GitHub token unavailable. Please reconnect.";
      return { hasToken: false as const, reason: message };
    }
  },
});
