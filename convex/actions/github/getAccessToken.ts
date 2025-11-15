"use node";

import { internal } from "../../_generated/api";
import { action } from "../../_generated/server";
import { authComponent } from "../../auth";

export const getAccessToken = action({
  args: {},
  handler: async (ctx): Promise<{ accessToken: string }> => {
    const user = await authComponent.getAuthUser(ctx);
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
    if (!user) throw new Error("Unauthorized");
    
    // Fetch GitHub account from Better Auth tables via internal query
    const account: { accessToken: string } | null = await ctx.runQuery(
      internal.queries.githubInternal.getGitHubAccount
    );
    
    if (!account || !account.accessToken) {
      throw new Error("GitHub account not found");
    }
    
    return { accessToken: account.accessToken };
  },
});
