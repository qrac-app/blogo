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

export const getGitHubAccessToken = query({
  args: {},
  handler: async (ctx): Promise<{ accessToken: string } | null> => {
    const user = await authComponent.getAuthUser(ctx);
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
    if (!user) return null;
    
    // Query Better Auth component-managed table directly
    // TypeScript doesn't know about component tables, so we use type assertion
    const account = await (ctx.db as any)
      .query("betterAuth/account")
      .filter((q: any) => 
        q.and(
          q.eq(q.field("userId"), user._id),
          q.eq(q.field("providerId"), "github")
        )
      )
      .first();
    
    if (!account || !account.accessToken) {
      return null;
    }
    
    return { accessToken: account.accessToken };
  },
});
