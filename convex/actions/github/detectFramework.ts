"use node";

import { v } from "convex/values";

import { action } from "../../_generated/server";

export const detectFramework = action({
  args: {
    repoOwner: v.string(),
    repoName: v.string(),
  },
  handler: async () => {
    return {
      framework: "tanstack-start" as const,
      error: null as string | null,
    };
  },
});
