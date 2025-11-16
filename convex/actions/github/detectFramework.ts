"use node";

import { v } from "convex/values";

import { authAction } from "../../auth";

export const detectFramework = authAction({
  args: {
    repoOwner: v.string(),
    repoName: v.string(),
  },
  handler: async (ctx) => {
    const user = await ctx.auth.getUserIdentity();
    if (!user) {
      throw new Error("Unauthorized");
    }

    return {
      framework: "tanstack-start" as const,
      error: null as string | null,
    };
  },
});
