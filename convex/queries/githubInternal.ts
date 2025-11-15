import { internalQuery } from "../_generated/server";
import { authComponent } from "../auth";

// Internal query to fetch GitHub account from Better Auth
export const getGitHubAccount = internalQuery({
  args: {},
  handler: async (ctx): Promise<{ accessToken: string } | null> => {
    const user = await authComponent.getAuthUser(ctx);
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
    if (!user) return null;
    
    // Query Better Auth component-managed table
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
    
    return account;
  },
});
