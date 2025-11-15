import { query } from "../_generated/server";
import { authComponent } from "../auth";

export const getConnection = query({
  args: {},
  handler: async (ctx) => {
    const user = await authComponent.getAuthUser(ctx);
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
    if (!user) return null;
    
    return await ctx.db
      .query("githubConnections")
      .withIndex("by_userId", (q) => q.eq("userId", user._id))
      .first();
  },
});
