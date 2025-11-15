import { authQuery } from "../auth";

export const getConnection = authQuery({
  args: {},
  handler: async (ctx) => {
    const user = await ctx.auth.getUser();
    if (!user) return null;
    
    return await ctx.db
      .query("githubConnections")
      .withIndex("by_userId", (q) => q.eq("userId", user._id))
      .first();
  },
});
