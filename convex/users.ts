import { query, action } from "./_generated/server";
import { v } from "convex/values";
import { authComponent, createAuth } from "./auth";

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
