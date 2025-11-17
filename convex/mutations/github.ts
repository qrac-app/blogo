import { v } from "convex/values";

import { authMutation, authComponent } from "../auth";
import { normalizeDomain } from "../lib/publish";

export const saveConnection = authMutation({
  args: {},
  handler: async (ctx) => {
    const user = await authComponent.getAuthUser(ctx);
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
        framework: null, // Framework detected in Story 3.3
        connectedAt: Math.floor(Date.now() / 1000),
      });
      return { connectionId, isNew: true };
    }
  },
});

export const updateConnection = authMutation({
  args: {
    repoOwner: v.string(),
    repoName: v.string(),
    branch: v.string(),
    framework: v.union(
      v.literal("nextjs"),
      v.literal("astro"),
      v.literal("nuxt"),
      v.literal("tanstack-start"),
      v.null(),
    ),
    contentCollectionsStatus: v.optional(
      v.union(v.literal("configured"), v.literal("missing")),
    ),
    contentCollectionsMessage: v.optional(v.string()),
    customDomain: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    if (!user) throw new Error("Unauthorized");

    const connection = await ctx.db
      .query("githubConnections")
      .withIndex("by_userId", (q) => q.eq("userId", user._id))
      .first();

    if (!connection) {
      throw new Error("No GitHub connection found. Connect first.");
    }

    const patchData: any = {
      repoOwner: args.repoOwner,
      repoName: args.repoName,
      branch: args.branch,
      framework: args.framework,
      connectedAt: Math.floor(Date.now() / 1000),
    };

    // Only set optional fields if they're provided
    if (args.contentCollectionsStatus !== undefined) {
      patchData.contentCollectionsStatus = args.contentCollectionsStatus;
    }
    if (args.contentCollectionsMessage !== undefined) {
      patchData.contentCollectionsMessage = args.contentCollectionsMessage;
    }
    if (args.customDomain?.trim()) {
      patchData.customDomain = args.customDomain.trim();
    }

    await ctx.db.patch(connection._id, patchData);

    return { success: true };
  },
});

export const updateCustomDomain = authMutation({
  args: {
    customDomain: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    if (!user) throw new Error("Unauthorized");

    const connection = await ctx.db
      .query("githubConnections")
      .withIndex("by_userId", (q) => q.eq("userId", user._id))
      .first();

    if (!connection) {
      throw new Error("No GitHub connection found. Connect GitHub first.");
    }

    const trimmed = args.customDomain?.trim() ?? "";
    const customDomain = trimmed.length > 0 ? normalizeDomain(trimmed) : undefined;

    await ctx.db.patch(connection._id, { customDomain });

    return { success: true, customDomain };
  },
});

export const disconnect = authMutation({
  args: {},
  handler: async (ctx) => {
    const user = await authComponent.getAuthUser(ctx);
    if (!user) throw new Error("Unauthorized");

    const connection = await ctx.db
      .query("githubConnections")
      .withIndex("by_userId", (q) => q.eq("userId", user._id))
      .first();

    if (!connection) {
      return { success: true, message: "No connection found" };
    }

    await ctx.db.delete(connection._id);
    console.log(`User ${user._id} disconnected GitHub at ${Date.now()}`);
    return { success: true, message: "Disconnected successfully" };
  },
});
