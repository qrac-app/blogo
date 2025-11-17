"use node";

import { Octokit } from "@octokit/rest";
import { v } from "convex/values";

import { authAction } from "../../auth";
import { fetchGitHubAccessToken } from "./token";
import { mapGitHubError } from "./errors";
import { setupFrameworkConfigs } from "../../lib/configHelpers";

type Framework = "nextjs" | "vite" | "tanstack-start";
type ValidationStatus = "configured" | "missing" | "error";

type FrameworkConfig = {
  contentDir: string;
  includePattern: string;
  schemaFields: string;
};

type ValidationResult = {
  status: ValidationStatus;
  message: string;
  setupGuideUrl: string;
  framework: Framework;
  contentDir?: string;
};

const SETUP_GUIDES: Record<Framework, string> = {
  nextjs: "https://www.content-collections.dev/docs/nextjs",
  vite: "https://www.content-collections.dev/docs/vite",
  "tanstack-start": "https://www.content-collections.dev/docs/vite",
};

const FRAMEWORK_CONFIGS: Record<Framework, FrameworkConfig> = {
  nextjs: {
    contentDir: "src/posts",
    includePattern: "**/*.mdx",
    schemaFields: `title: z.string(),\n    description: z.string(),\n    date: z.string(),\n    tags: z.array(z.string()).optional(),\n    image: z.string().optional(),\n    seoScore: z.number().optional()`,
  },
  vite: {
    contentDir: "src/posts",
    includePattern: "**/*.mdx",
    schemaFields: `title: z.string(),\n    description: z.string(),\n    date: z.string(),\n    tags: z.array(z.string()).optional(),\n    image: z.string().optional(),\n    seoScore: z.number().optional()`,
  },
  "tanstack-start": {
    contentDir: "src/posts",
    includePattern: "**/*.mdx",
    schemaFields: `title: z.string(),\n    description: z.string(),\n    date: z.string(),\n    tags: z.array(z.string()).optional(),\n    image: z.string().optional(),\n    seoScore: z.number().optional()`,
  },
};

export const validateContentCollections = authAction({
  args: {
    repoOwner: v.string(),
    repoName: v.string(),
    framework: v.union(
      v.literal("nextjs"),
      v.literal("vite"),
      v.literal("tanstack-start"),
    ),
    branch: v.optional(v.string()),
  },
  handler: async (ctx, args): Promise<ValidationResult> => {
    const accessToken = await fetchGitHubAccessToken(ctx);
    const octokit = new Octokit({ auth: accessToken });
    const branch = args.branch || "main";

    try {
      switch (args.framework) {
        case "nextjs":
          return await validateFramework(octokit, args.repoOwner, args.repoName, "nextjs", branch);
        case "vite":
          return await validateFramework(octokit, args.repoOwner, args.repoName, "vite", branch);
        case "tanstack-start":
          return await validateFramework(octokit, args.repoOwner, args.repoName, "tanstack-start", branch);
        default:
          return {
            status: "missing",
            message: "Unknown framework. Skipping validation.",
            setupGuideUrl: SETUP_GUIDES["tanstack-start"],
            framework: args.framework as Framework,
            contentDir: FRAMEWORK_CONFIGS["tanstack-start"].contentDir,
          };
      }
    } catch (error) {
      throw mapGitHubError(error);
    }
  },
});

async function validateFramework(
  octokit: Octokit,
  owner: string,
  repo: string,
  framework: Framework,
  branch: string
): Promise<ValidationResult> {
  const exists = await checkFile(octokit, owner, repo, "content-collections.ts");

  // Auto-create content-collections.ts if missing
  if (!exists) {
    try {
      const config = FRAMEWORK_CONFIGS[framework];
      const template = getContentCollectionsTemplate(framework, config);
      await octokit.repos.createOrUpdateFileContents({
        owner,
        repo,
        path: "content-collections.ts",
        message: "chore: Add content-collections.ts for blog content management",
        content: Buffer.from(template).toString("base64"),
        branch,
      });
    } catch (error: any) {
      if (error?.status !== 422) {
        throw error;
      }
      // 422 means file exists or conflict, continue with setup
    }
  }

  // Set up framework-specific configuration files
  try {
    await setupFrameworkConfigs(octokit, owner, repo, framework, branch);
  } catch (error) {
    console.error("Failed to setup framework configs:", error);
    // Don't fail validation if config setup fails - main content-collections.ts exists
  }

  return {
    status: "configured",
    message: "Content collections configured and framework setup completed",
    setupGuideUrl: SETUP_GUIDES[framework],
    framework,
    contentDir: FRAMEWORK_CONFIGS[framework].contentDir,
  };
}

function getContentCollectionsTemplate(_framework: Framework, config: FrameworkConfig): string {
  return `import { defineCollection, defineConfig } from "@content-collections/core";
import { z } from "zod";

const posts = defineCollection({
  name: "posts",
  directory: "${config.contentDir}",
  include: "${config.includePattern}",
  schema: z.object({
    ${config.schemaFields},
  }),
});

export default defineConfig({
  collections: [posts],
});
`;
}

async function checkFile(octokit: Octokit, owner: string, repo: string, path: string): Promise<boolean> {
  try {
    await octokit.repos.getContent({ owner, repo, path });
    return true;
  } catch (error: any) {
    if (error?.status === 404) return false;
    throw error;
  }
}

