"use node";

import type { ActionCtx } from "../../_generated/server";
import { api } from "../../_generated/api";
import { authComponent, createAuth } from "../../auth";
import { mapGitHubError } from "./errors";

const GITHUB_PROVIDER_ID = "github";

export async function fetchGitHubAccessToken(ctx: ActionCtx): Promise<string> {
  // Debug logging to help diagnose missing env/config in Convex deployment
  console.log("fetchGitHubAccessToken: starting");
  console.log("fetchGitHubAccessToken: env check", {
    SITE_URL: process.env.SITE_URL,
    CONVEX_SITE_URL: process.env.CONVEX_SITE_URL,
    GITHUB_CLIENT_ID: process.env.GITHUB_CLIENT_ID ? "SET" : "NOT_SET",
    GITHUB_CLIENT_SECRET: process.env.GITHUB_CLIENT_SECRET ? "SET" : "NOT_SET",
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET ? "SET" : "NOT_SET",
    // Avoid logging actual secrets
  });
  console.log("fetchGitHubAccessToken: deployment", {
    CONVEX_DEPLOYMENT: process.env.CONVEX_DEPLOYMENT,
    NODE_ENV: process.env.NODE_ENV,
  });

  const user = await authComponent.getAuthUser(ctx);
  if (!user) {
    throw new Error("Unauthorized");
  }
  const userId = (user as any).userId ?? String((user as any)._id ?? "");
  console.log("fetchGitHubAccessToken: user resolved", {
    userId,
    convexUserId: user._id,
  });

  const { auth, headers } = await authComponent.getAuth(createAuth, ctx);
  console.log("fetchGitHubAccessToken: got auth component, headers present");

  const accounts = await auth.api.listUserAccounts({ headers });
  console.log("fetchGitHubAccessToken: accounts fetched", {
    count: accounts.length,
    providers: accounts.map((a) => a.providerId),
  });
  const githubAccount = accounts.find((account) => account.providerId === GITHUB_PROVIDER_ID);

  if (!githubAccount) {
    console.warn("fetchGitHubAccessToken: no GitHub account found for user", { userId });
    throw new Error("GitHub account not linked. Please reconnect.");
  }

  console.log("fetchGitHubAccessToken: github account found", {
    accountId: githubAccount.accountId,
    id: (githubAccount as any).id,
    providerId: githubAccount.providerId,
    scopes: (githubAccount as any).scopes,
    accountUserId: (githubAccount as any).userId,
    keys: Object.keys(githubAccount),
  });

  const accountUserId = (githubAccount as any).userId ?? userId;
  const accountIdForToken =
    (githubAccount as any).id ?? (githubAccount as any)._id ?? githubAccount.accountId;

  try {
    const tokenResponse = await auth.api.getAccessToken({
      headers,
      body: {
        providerId: GITHUB_PROVIDER_ID,
        accountId: accountIdForToken,
        userId: accountUserId,
      },
    });
    console.log("fetchGitHubAccessToken: token response", {
      hasAccessToken: Boolean(tokenResponse?.accessToken),
      accessTokenExpiresAt: tokenResponse?.accessTokenExpiresAt,
      scopes: tokenResponse?.scopes,
      accountUserId,
      accountIdForToken,
    });

    if (!tokenResponse?.accessToken) {
      console.warn("fetchGitHubAccessToken: missing access token after getAccessToken call", {
        accountId: githubAccount.accountId,
        userId,
      });
      throw new Error("GitHub access token unavailable. Please reconnect.");
    }

    return tokenResponse.accessToken;
  } catch (error) {
    if (typeof error === "object" && error !== null && (error as any).status === 401) {
      const existing = await ctx.runQuery(api.queries.github.getConnection, {});
      if (existing) {
        await ctx.runMutation(api.mutations.github.disconnect as any, {});
        console.warn("fetchGitHubAccessToken: deleted invalid connection after 401", {
          connectionId: existing._id,
          userId: user._id,
        });
      }
    }
    throw mapGitHubError(error);
  }
}
