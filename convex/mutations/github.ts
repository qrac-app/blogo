import { mutation } from "../_generated/server";
import { authComponent } from "../auth";

export const saveConnection = mutation({
  args: {},
  handler: async (ctx) => {
    const user = await authComponent.getAuthUser(ctx);
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
    if (!user) throw new Error("Unauthorized");
    
    // Check if connection already exists
    const existing = await ctx.db
      .query("githubConnections")
      .withIndex("by_userId", (q) => q.eq("userId", user._id))
      .first();
    
    if (existing) {
      // Update connection timestamp (user re-authorized)
      await ctx.db.patch(existing._id, {
        connectedAt: Math.floor(Date.now() / 1000),
      });
      return { connectionId: existing._id, isNew: false };
    } else {
      // Create new connection record (repo details will be set in Story 3.2)
      // Note: OAuth access token is stored in betterAuth/account by Better Auth component
      const connectionId = await ctx.db.insert("githubConnections", {
        userId: user._id,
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
