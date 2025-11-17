"use node";

import { Octokit } from "@octokit/rest";
import { v } from "convex/values";

import { authAction } from "../../auth";
import { fetchGitHubAccessToken } from "./token";
import { mapGitHubError } from "./errors";

type Framework = "nextjs" | "astro" | "nuxt" | "tanstack-start";
type ValidationStatus = "configured" | "missing" | "error";

type ValidationResult = {
  status: ValidationStatus;
  message: string;
  setupGuideUrl: string;
  framework: Framework;
};

const SETUP_GUIDES: Record<Framework, string> = {
  nextjs: "https://www.content-collections.dev/",
  astro: "https://docs.astro.build/en/guides/content-collections/",
  nuxt: "https://content.nuxt.com/get-started/installation",
  "tanstack-start": "https://www.content-collections.dev/",
};

export const validateContentCollections = authAction({
  args: {
    repoOwner: v.string(),
    repoName: v.string(),
    framework: v.union(
      v.literal("nextjs"),
      v.literal("astro"),
      v.literal("nuxt"),
      v.literal("tanstack-start"),
    ),
  },
  handler: async (ctx, args): Promise<ValidationResult> => {
    const accessToken = await fetchGitHubAccessToken(ctx);
    const octokit = new Octokit({ auth: accessToken });

    try {
      switch (args.framework) {
        case "nextjs":
          return await validateNext(octokit, args.repoOwner, args.repoName);
        case "astro":
          return await validateAstro(octokit, args.repoOwner, args.repoName);
        case "nuxt":
          return await validateNuxt(octokit, args.repoOwner, args.repoName);
        case "tanstack-start":
          return await validateTanStack(octokit, args.repoOwner, args.repoName);
        default:
          return {
            status: "missing",
            message: "Unknown framework. Skipping validation.",
            setupGuideUrl: SETUP_GUIDES["tanstack-start"],
            framework: args.framework,
          };
      }
    } catch (error) {
      throw mapGitHubError(error);
    }
  },
});

async function validateNext(octokit: Octokit, owner: string, repo: string): Promise<ValidationResult> {
  const exists = await checkFile(octokit, owner, repo, "content-collections.ts");

  if (exists) {
    return configured("nextjs");
  }

  // Auto-create content-collections.ts for Next.js repos
  try {
    const template = getContentCollectionsTemplate("nextjs");
    await octokit.repos.createOrUpdateFileContents({
      owner,
      repo,
      path: "content-collections.ts",
      message: "chore: Add content-collections.ts for blog content management",
      content: Buffer.from(template).toString("base64"),
      branch: "main",
    });
    return configured("nextjs");
  } catch (error: any) {
    if (error?.status === 422) {
      // File already exists or conflict, treat as configured
      return configured("nextjs");
    }
    throw error;
  }
}

async function validateAstro(octokit: Octokit, owner: string, repo: string): Promise<ValidationResult> {
  const exists = await checkFile(octokit, owner, repo, "src/content/config.ts");
  return exists
    ? configured("astro")
    : missing("astro", "Create src/content/config.ts to configure Astro content collections.");
}

async function validateNuxt(octokit: Octokit, owner: string, repo: string): Promise<ValidationResult> {
  const content = await getFileContent(octokit, owner, repo, "nuxt.config.ts");
  if (content === null) {
    return missing("nuxt", "nuxt.config.ts not found. Ensure Nuxt config exists with @nuxt/content.");
  }
  const hasContent = /['"]@nuxt\/content['"]/.test(content);
  return hasContent
    ? configured("nuxt")
    : missing("nuxt", "Add @nuxt/content to modules in nuxt.config.ts.");
}

async function validateTanStack(octokit: Octokit, owner: string, repo: string): Promise<ValidationResult> {
  const exists = await checkFile(octokit, owner, repo, "content-collections.ts");
  return exists
    ? configured("tanstack-start")
    : missing("tanstack-start", "Add content-collections.ts to configure content collections.");
}

function getContentCollectionsTemplate(_framework: Framework): string {
  return `import { defineCollection, defineConfig } from "@content-collections/core";

const posts = defineCollection({
  name: "posts",
  directory: "content/blog",
  include: "**/*.mdx",
  schema: (z) => ({
    title: z.string(),
    description: z.string(),
    date: z.string(),
    tags: z.array(z.string()).optional(),
    image: z.string().optional(),
    seoScore: z.number().optional(),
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

async function getFileContent(octokit: Octokit, owner: string, repo: string, path: string): Promise<string | null> {
  try {
    const { data } = await octokit.repos.getContent({ owner, repo, path });
    if (!("content" in data) || !data.content) {
      return null;
    }
    return Buffer.from(data.content, "base64").toString("utf-8");
  } catch (error: any) {
    if (error?.status === 404) return null;
    throw error;
  }
}

function configured(framework: Framework): ValidationResult {
  return {
    status: "configured",
    message: "Content collections configured",
    setupGuideUrl: SETUP_GUIDES[framework],
    framework,
  };
}

function missing(framework: Framework, message: string): ValidationResult {
  return {
    status: "missing",
    message,
    setupGuideUrl: SETUP_GUIDES[framework],
    framework,
  };
}
