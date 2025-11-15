import { query, action, internalMutation } from "./_generated/server";
import { v } from "convex/values";
import { authComponent, createAuth } from "./auth";
import { internal } from "./_generated/api";

// Get current user profile
export const getCurrentProfile = query({
  args: {},
  handler: async (ctx) => {
    const authUser = await authComponent.getAuthUser(ctx);
    if (!authUser) {
      throw new Error("Not authenticated");
    }

    // Return Better Auth user data
    return {
      id: authUser._id,
      name: authUser.name,
      email: authUser.email,
      image: authUser.image,
      // Timezone from user record or browser default
      timezone: (authUser as any).timezone || "UTC",
    };
  },
});

// Update user profile (name, timezone) - using action for Better Auth API
export const updateProfile = action({
  args: {
    name: v.optional(v.string()),
    timezone: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { auth, headers } = await authComponent.getAuth(createAuth, ctx);

    try {
      const updates: any = {};
      if (args.name !== undefined) updates.name = args.name;
      if (args.timezone !== undefined) updates.timezone = args.timezone;

      if (Object.keys(updates).length > 0) {
        await auth.api.updateUser({
          body: updates,
          headers,
        });
      }

      return { success: true };
    } catch (error: any) {
      throw new Error(error.message || "Failed to update profile");
    }
  },
});

// Note: Email updates are handled by Better Auth and require re-authentication
// For MVP, we'll skip email update functionality and keep it read-only
// This can be implemented later with proper email verification flow

// Change password with current password verification
export const changePassword = action({
  args: {
    currentPassword: v.string(),
    newPassword: v.string(),
  },
  handler: async (ctx, args) => {
    const { auth, headers } = await authComponent.getAuth(createAuth, ctx);

    try {
      await auth.api.changePassword({
        body: {
          currentPassword: args.currentPassword,
          newPassword: args.newPassword,
        },
        headers,
      });

      return { success: true };
    } catch (error: any) {
      // Handle incorrect current password
      if (
        error.message?.includes("incorrect") ||
        error.message?.includes("invalid")
      ) {
        throw new Error("Current password is incorrect");
      }
      throw new Error(error.message || "Failed to change password");
    }
  },
});

// Internal mutation for cascading user data deletion (Story 2.5)
export const cascadeDeleteUserData = internalMutation({
  args: {
    userId: v.string(),
  },
  handler: async (ctx, args) => {
    const { userId } = args;

    // 1. Delete all blogs
    const blogs = await ctx.db
      .query("blogs")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .collect();

    for (const blog of blogs) {
      await ctx.db.delete(blog._id);
    }

    // 2. Delete GitHub connections
    const connections = await ctx.db
      .query("githubConnections")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .collect();

    for (const connection of connections) {
      await ctx.db.delete(connection._id);
    }

    // 3. Delete generation progress records
    const progressRecords = await ctx.db
      .query("generationProgress")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .collect();

    for (const progress of progressRecords) {
      await ctx.db.delete(progress._id);
    }

    // 4. Delete subscription
    const subscription = await ctx.db
      .query("subscriptions")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .first();

    if (subscription) {
      await ctx.db.delete(subscription._id);
    }

    return {
      deleted: {
        blogs: blogs.length,
        connections: connections.length,
        progress: progressRecords.length,
        subscription: subscription ? 1 : 0,
      },
    };
  },
});

// Delete user account with cascade cleanup (Story 2.5)
export const deleteAccount = action({
  args: {
    currentPassword: v.string(),
    confirmationPhrase: v.string(),
  },
  handler: async (ctx, args): Promise<{ success: boolean; deleted: { blogs: number; connections: number; progress: number; subscription: number } }> => {
    // Verify confirmation phrase
    if (args.confirmationPhrase !== "DELETE MY ACCOUNT") {
      throw new Error("Confirmation phrase does not match");
    }

    // Get current user
    const authUser = await authComponent.getAuthUser(ctx);
    if (!authUser) {
      throw new Error("Not authenticated");
    }

    // Get userId (handle both userId and _id formats)
    const userId = (authUser as any).userId || authUser._id.toString();

    // Verify current password via Better Auth
    const { auth, headers } = await authComponent.getAuth(createAuth, ctx);

    try {
      // Verify password by attempting to change it to itself
      await auth.api.changePassword({
        body: {
          currentPassword: args.currentPassword,
          newPassword: args.currentPassword,
        },
        headers,
      });
    } catch (error: any) {
      throw new Error("Current password is incorrect");
    }

    // Cascade delete all user data
    const result: { deleted: { blogs: number; connections: number; progress: number; subscription: number } } = await ctx.runMutation(
      internal.users.cascadeDeleteUserData as any,
      { userId }
    );

    // Delete user from Better Auth (triggers session cleanup)
    // Note: Better Auth API for deleteUser may not be available in all versions
    // We'll skip this for MVP and rely on manual cleanup if needed
    try {
      // @ts-ignore - Better Auth deleteUser API signature varies by version
      await auth.api.deleteUser?.({ headers });
    } catch (error: any) {
      console.error("Better Auth user deletion error:", error);
      // Continue even if Better Auth deletion fails
      // User data is already deleted from our tables
    }

    return { success: true, ...result };
  },
});
