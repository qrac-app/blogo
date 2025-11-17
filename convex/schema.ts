import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

// Better Auth component manages auth tables automatically (betterAuth/*)
// This schema defines custom application tables only

export default defineSchema({
  // GitHub repository connections (Epic 3)
  // Note: OAuth access token is managed by Better Auth component (betterAuth/account table)
  // We only store connection metadata here
  githubConnections: defineTable({
    userId: v.string(), // References betterAuth/user._id
    repoOwner: v.string(), // Will be set in Story 3.2
    repoName: v.string(), // Will be set in Story 3.2
    branch: v.string(), // Default: "main"
    customDomain: v.optional(v.string()), // User-specified live domain
    framework: v.union(
      v.literal("nextjs"),
      v.literal("astro"),
      v.literal("nuxt"),
      v.literal("tanstack-start"),
      v.null()
    ),
    contentCollectionsStatus: v.optional(
      v.union(v.literal("configured"), v.literal("missing")),
    ),
    contentCollectionsMessage: v.optional(v.string()),
    connectedAt: v.number(), // Unix timestamp (seconds)
  }).index("by_userId", ["userId"]),

  // Blog posts (Epic 4, 5, 6, 7)
  blogs: defineTable({
    userId: v.string(), // References betterAuth/user._id
    title: v.string(),
    slug: v.string(),
    content: v.string(), // MDX format
    frontmatter: v.object({
      title: v.string(),
      description: v.string(),
      date: v.string(),
      tags: v.array(v.string()),
      image: v.string(),
      seoScore: v.number(),
    }),
    status: v.union(
      v.literal("draft"),
      v.literal("generating"),
      v.literal("scheduled"),
      v.literal("published"),
      v.literal("failed"),
      v.literal("deleted")
    ),
    seoScore: v.number(), // 0-100
    sources: v.array(
      v.object({
        url: v.string(),
        title: v.string(),
        snippet: v.string(),
      })
    ),
    heroImageUrl: v.optional(v.string()),
    heroHistory: v.optional(v.array(v.string())),
    heroRegenerations: v.optional(
      v.object({
        unsplash: v.number(),
        ai: v.number(),
      }),
    ),
    errorMessage: v.optional(v.string()),
    publishAttempts: v.optional(v.number()),
    publishError: v.optional(v.string()),
    deploymentError: v.optional(v.string()),
    failurePhase: v.optional(
      v.union(
        v.literal("commit"),
        v.literal("build"),
        v.literal("deploy"),
      ),
    ),
    githubCommitSha: v.optional(v.string()),
    githubPath: v.optional(v.string()),
    liveUrl: v.optional(v.string()),
    scheduledFor: v.optional(v.number()), // Unix timestamp
    publishedAt: v.optional(v.number()), // Unix timestamp
    createdAt: v.number(), // Unix timestamp
    updatedAt: v.number(), // Unix timestamp
  })
    .index("by_userId", ["userId"])
    .index("by_status", ["status"])
    .index("by_scheduledFor", ["scheduledFor"])
    .index("by_userId_status", ["userId", "status"])
    .index("by_userId_createdAt", ["userId", "createdAt"])
    .index("by_userId_seoScore", ["userId", "seoScore"])
    .index("by_userId_title", ["userId", "title"]),

  // Real-time AI generation progress (Epic 4)
  generationProgress: defineTable({
    blogId: v.string(), // References blogs._id
    userId: v.string(), // For access control
    phase: v.union(
      v.literal("analyzing"),
      v.literal("researching"),
      v.literal("generating"),
      v.literal("image"),
      v.literal("commit"),
      v.literal("build"),
      v.literal("deploy"),
      v.literal("live"),
      v.literal("complete"),
      v.literal("failed")
    ),
    percentage: v.number(), // 0-100
    statusText: v.optional(v.string()),
    logs: v.array(
      v.object({
        message: v.string(),
        timestamp: v.number(),
      }),
    ), // Step-by-step progress logs
    estimatedTimeRemaining: v.optional(v.number()), // seconds
    errorMessage: v.optional(v.string()), // If phase=failed
    commitSha: v.optional(v.string()),
    liveUrl: v.optional(v.string()),
    createdAt: v.number(), // Unix timestamp
    updatedAt: v.number(), // Unix timestamp
  })
    .index("by_blogId", ["blogId"])
    .index("by_userId", ["userId"]),

  deploymentFailures: defineTable({
    blogId: v.string(),
    userId: v.string(),
    phase: v.union(v.literal("commit"), v.literal("build"), v.literal("deploy")),
    message: v.string(),
    retryable: v.optional(v.boolean()),
    attempts: v.optional(v.number()),
    statusCode: v.optional(v.number()),
    timestamp: v.number(),
  }).index("by_blogId", ["blogId"]),

  // Subscription and usage tracking (Epic 9)
  subscriptions: defineTable({
    userId: v.string(), // References betterAuth/user._id (unique)
    tier: v.union(v.literal("free"), v.literal("pro")),
    blogsUsed: v.number(), // Current month usage count
    blogsLimit: v.number(), // Monthly limit (3 for free, unlimited for pro)
    quotaResetDate: v.number(), // Unix timestamp (first of next month)
    autumnCustomerId: v.optional(v.string()), // Autumn billing integration
    subscriptionStartDate: v.optional(v.number()), // When upgraded to pro
    cancelledAt: v.optional(v.number()), // Pro cancellation timestamp
    createdAt: v.number(), // Unix timestamp
  })
    .index("by_userId", ["userId"])
    .index("by_quotaResetDate", ["quotaResetDate"]),
});
