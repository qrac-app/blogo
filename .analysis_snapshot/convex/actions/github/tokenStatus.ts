"use node";

import { authAction } from "../../auth";
import { fetchGitHubAccessToken } from "./token";

export const tokenStatus = authAction({
  args: {},
  handler: async (ctx) => {
    try {
      console.log("[tokenStatus] start");
      await fetchGitHubAccessToken(ctx);
      console.log("[tokenStatus] token present");
      return { hasToken: true as const };
    } catch (error) {
      console.error("[tokenStatus] error while fetching token", {
        error: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
      });
      const message =
        error instanceof Error ? error.message : "GitHub token unavailable. Please reconnect.";
      return { hasToken: false as const, reason: message };
    }
  },
});
