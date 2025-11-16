"use node";

import type { ActionCtx } from "../../_generated/server";
import { authComponent, createAuth } from "../../auth";

const GITHUB_PROVIDER_ID = "github";

export async function fetchGitHubAccessToken(ctx: ActionCtx): Promise<string> {
  // Debug logging to help diagnose missing env/config in Convex deployment
  console.log("Fetching GitHub Token. Verifying environment...");
  console.log("SITE_URL seen by Convex:", process.env.SITE_URL);
  console.log(
    "GITHUB_CLIENT_ID seen by Convex:",
    process.env.GITHUB_CLIENT_ID ? "Set" : "NOT SET",
  );
  // Avoid logging the secret value; only log presence
  console.log(
    "GITHUB_CLIENT_SECRET seen by Convex:",
    process.env.GITHUB_CLIENT_SECRET ? "Set" : "NOT SET",
  );

  const user = await authComponent.getAuthUser(ctx);
  if (!user) {
    throw new Error("Unauthorized");
  }
  const userId = (user as any).userId || user._id;

  const { auth, headers } = await authComponent.getAuth(createAuth, ctx);

  const accounts = await auth.api.listUserAccounts({ headers });
  const githubAccount = accounts.find(
    (account) => account.providerId === GITHUB_PROVIDER_ID,
  );

  if (!githubAccount) {
    throw new Error("GitHub account not linked. Please reconnect.");
  }

  const tokenResponse = await auth.api.getAccessToken({
    headers,
    body: {
      providerId: GITHUB_PROVIDER_ID,
      accountId: githubAccount.accountId,
      userId,
    },
  });

  if (!tokenResponse?.accessToken) {
    throw new Error("GitHub access token unavailable. Please reconnect.");
  }

  return tokenResponse.accessToken;
}
