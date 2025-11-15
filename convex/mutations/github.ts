import { v } from "convex/values";

import { mutation } from "../_generated/server";
import { authComponent } from "../auth";

export const saveConnection = mutation({
  args: {
    accessToken: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
    if (!user) throw new Error("Unauthorized");
    
    // Check if connection already exists
    const existing = await ctx.db
      .query("githubConnections")
      .withIndex("by_userId", (q) => q.eq("userId", user._id))
      .first();
    
    if (existing) {
      // Update access token (user re-authorized)
      await ctx.db.patch(existing._id, {
        accessToken: args.accessToken,
        connectedAt: Math.floor(Date.now() / 1000),
      });
      return { connectionId: existing._id, isNew: false };
    } else {
      // Create new connection (initial fields only - repo selection in Story 3.2)
      const connectionId = await ctx.db.insert("githubConnections", {
        userId: user._id,
        accessToken: args.accessToken,
        repoOwner: "", // Will be set in Story 3.2
        repoName: "", // Will be set in Story 3.2
        branch: "main", // Default branch
        framework: "nextjs", // Placeholder - Story 3.3 will detect
        connectedAt: Math.floor(Date.now() / 1000),
      });
      return { connectionId, isNew: true };
    }
  },
});
