/**
 * Helpers for reading, parsing, and updating framework configuration files
 * Handles: tsconfig.json, next.config.*, vite.config.ts, .gitignore
 */

import type { Octokit } from "@octokit/rest";

// ===== JSON Helpers =====

export async function readJsonFile(
  octokit: Octokit,
  owner: string,
  repo: string,
  path: string,
  branch: string
): Promise<Record<string, any> | null> {
  try {
    const { data } = await octokit.repos.getContent({ owner, repo, path, ref: branch });
    if (!("content" in data) || !data.content) return null;
    const content = Buffer.from(data.content, "base64").toString("utf-8");
    return JSON.parse(content);
  } catch (error: any) {
    if (error?.status === 404) return null;
    throw error;
  }
}

export async function writeJsonFile(
  octokit: Octokit,
  owner: string,
  repo: string,
  path: string,
  content: Record<string, any>,
  branch: string,
  message: string
): Promise<boolean> {
  try {
    const jsonContent = JSON.stringify(content, null, 2) + "\n";
    const contentBase64 = Buffer.from(jsonContent).toString("base64");

    // Try to get existing file SHA for update
    let sha: string | undefined;
    try {
      const existing = await octokit.repos.getContent({ owner, repo, path, ref: branch });
      if ("sha" in existing.data) {
        sha = existing.data.sha;
      }
    } catch {
      // File doesn't exist, we'll create it
    }

    await octokit.repos.createOrUpdateFileContents({
      owner,
      repo,
      path,
      message,
      content: contentBase64,
      branch,
      ...(sha && { sha }),
    });
    return true;
  } catch (error) {
    console.error(`Failed to write ${path}:`, error);
    return false;
  }
}

// ===== Text File Helpers =====

export async function readTextFile(
  octokit: Octokit,
  owner: string,
  repo: string,
  path: string,
  branch: string
): Promise<string | null> {
  try {
    const { data } = await octokit.repos.getContent({ owner, repo, path, ref: branch });
    if (!("content" in data) || !data.content) return null;
    return Buffer.from(data.content, "base64").toString("utf-8");
  } catch (error: any) {
    if (error?.status === 404) return null;
    throw error;
  }
}

export async function writeTextFile(
  octokit: Octokit,
  owner: string,
  repo: string,
  path: string,
  content: string,
  branch: string,
  message: string
): Promise<boolean> {
  try {
    const contentBase64 = Buffer.from(content).toString("base64");

    // Try to get existing file SHA for update
    let sha: string | undefined;
    try {
      const existing = await octokit.repos.getContent({ owner, repo, path, ref: branch });
      if ("sha" in existing.data) {
        sha = existing.data.sha;
      }
    } catch {
      // File doesn't exist, we'll create it
    }

    await octokit.repos.createOrUpdateFileContents({
      owner,
      repo,
      path,
      message,
      content: contentBase64,
      branch,
      ...(sha && { sha }),
    });
    return true;
  } catch (error) {
    console.error(`Failed to write ${path}:`, error);
    return false;
  }
}

// ===== tsconfig.json Helpers =====

export async function updateTsconfigPathAlias(
  octokit: Octokit,
  owner: string,
  repo: string,
  branch: string
): Promise<boolean> {
  const tsconfig = await readJsonFile(octokit, owner, repo, "tsconfig.json", branch);
  if (!tsconfig) {
    console.warn("tsconfig.json not found");
    return false;
  }

  // Ensure compilerOptions exists
  if (!tsconfig.compilerOptions) {
    tsconfig.compilerOptions = {};
  }

  // Ensure paths object exists
  if (!tsconfig.compilerOptions.paths) {
    tsconfig.compilerOptions.paths = {};
  }

  // Add content-collections path alias
  if (!tsconfig.compilerOptions.paths["content-collections"]) {
    tsconfig.compilerOptions.paths["content-collections"] = ["./.content-collections/generated"];
  }

  // Write updated tsconfig
  return await writeJsonFile(
    octokit,
    owner,
    repo,
    "tsconfig.json",
    tsconfig,
    branch,
    "chore: Add content-collections path alias to tsconfig.json"
  );
}

// ===== next.config Helpers =====

export async function updateNextConfig(
  octokit: Octokit,
  owner: string,
  repo: string,
  branch: string
): Promise<boolean> {
  // Try to find next.config.* file (could be .js, .mjs, .ts)
  const extensions = ["js", "mjs", "ts"];
  let nextConfigPath: string | null = null;
  let currentContent: string | null = null;

  for (const ext of extensions) {
    const path = `next.config.${ext}`;
    const content = await readTextFile(octokit, owner, repo, path, branch);
    if (content) {
      nextConfigPath = path;
      currentContent = content;
      break;
    }
  }

  if (!nextConfigPath || !currentContent) {
    console.warn("next.config.* not found");
    return false;
  }

  // Check if already wrapped
  if (currentContent.includes("withContentCollections")) {
    return true; // Already configured
  }

  // Determine file extension to use correct import syntax
  const isTS = nextConfigPath.endsWith(".ts");
  const isMJS = nextConfigPath.endsWith(".mjs");

  let updatedContent = currentContent;

  // Add import if not present
  if (!updatedContent.includes("@content-collections/next")) {
    const importLine = isTS || isMJS
      ? `import { withContentCollections } from "@content-collections/next";\n`
      : `const { withContentCollections } = require("@content-collections/next");\n`;

    updatedContent = importLine + updatedContent;
  }

  // Wrap the default export
  if (updatedContent.includes("export default")) {
    updatedContent = updatedContent.replace(
      /export default\s+(.+?)([;\s]*$)/m,
      "export default withContentCollections($1)$2"
    );
  } else if (updatedContent.includes("module.exports")) {
    updatedContent = updatedContent.replace(
      /module\.exports\s*=\s*(.+?)([;\s]*$)/m,
      "module.exports = withContentCollections($1)$2"
    );
  }

  // Write updated next.config
  return await writeTextFile(
    octokit,
    owner,
    repo,
    nextConfigPath,
    updatedContent,
    branch,
    "chore: Add withContentCollections wrapper to next.config"
  );
}

// ===== vite.config Helpers =====

export async function updateViteConfig(
  octokit: Octokit,
  owner: string,
  repo: string,
  branch: string,
  _isTanStackStart: boolean = false
): Promise<boolean> {
  const viteConfigContent = await readTextFile(octokit, owner, repo, "vite.config.ts", branch);

  if (!viteConfigContent) {
    console.warn("vite.config.ts not found");
    return false;
  }

  // Check if already has contentCollections plugin
  if (viteConfigContent.includes("contentCollections")) {
    return true; // Already configured
  }

  let updatedContent = viteConfigContent;

  // Add import if not present
  if (!updatedContent.includes("@content-collections/vite")) {
    const importLine = `import contentCollections from "@content-collections/vite";\n`;
    // Add import after other imports
    updatedContent = updatedContent.replace(
      /^(import[\s\S]*?;)\n/m,
      `$1\n${importLine}`
    );
  }

  // Add plugin to defineConfig
  if (updatedContent.includes("defineConfig")) {
    // Look for plugins array
    if (updatedContent.includes("plugins:")) {
      // Already has plugins array, add to it
      updatedContent = updatedContent.replace(
        /plugins:\s*\[/,
        "plugins: [\n    contentCollections(),"
      );
    } else if (updatedContent.includes("plugins:") && !updatedContent.includes("plugins: [")) {
      // Has plugins but not as array, convert to array
      updatedContent = updatedContent.replace(
        /plugins:\s*(\w+),/,
        "plugins: [\n      contentCollections(),\n      $1,"
      );
    } else {
      // No plugins defined, add them
      updatedContent = updatedContent.replace(
        /}[^}]*\);$/m,
        (match) => {
          const indent = "  ";
          return `${indent}plugins: [contentCollections()],\n${match}`;
        }
      );
    }
  }

  // Write updated vite.config.ts
  return await writeTextFile(
    octokit,
    owner,
    repo,
    "vite.config.ts",
    updatedContent,
    branch,
    "chore: Add contentCollections plugin to vite.config.ts"
  );
}

// ===== .gitignore Helpers =====

export async function updateGitignore(
  octokit: Octokit,
  owner: string,
  repo: string,
  branch: string
): Promise<boolean> {
  let gitignoreContent = await readTextFile(octokit, owner, repo, ".gitignore", branch);

  if (!gitignoreContent) {
    gitignoreContent = ""; // Create new .gitignore if doesn't exist
  }

  // Check if already has .content-collections
  if (gitignoreContent.includes(".content-collections")) {
    return true; // Already there
  }

  // Add .content-collections to .gitignore
  if (gitignoreContent && !gitignoreContent.endsWith("\n")) {
    gitignoreContent += "\n";
  }

  gitignoreContent += "\n# Content Collections generated files\n.content-collections\n";

  // Write updated .gitignore
  return await writeTextFile(
    octokit,
    owner,
    repo,
    ".gitignore",
    gitignoreContent,
    branch,
    "chore: Add .content-collections to .gitignore"
  );
}

// ===== Framework Setup Orchestration =====

export async function setupFrameworkConfigs(
  octokit: Octokit,
  owner: string,
  repo: string,
  framework: "nextjs" | "vite" | "tanstack-start",
  branch: string
): Promise<{ success: boolean; results: Record<string, boolean> }> {
  const results: Record<string, boolean> = {
    tsconfig: false,
    gitignore: false,
    framework: false,
  };

  try {
    // All frameworks need tsconfig update
    results.tsconfig = await updateTsconfigPathAlias(octokit, owner, repo, branch);

    // All frameworks need .gitignore update
    results.gitignore = await updateGitignore(octokit, owner, repo, branch);

    // Framework-specific updates
    if (framework === "nextjs") {
      results.framework = await updateNextConfig(octokit, owner, repo, branch);
    } else if (framework === "vite" || framework === "tanstack-start") {
      results.framework = await updateViteConfig(octokit, owner, repo, branch, framework === "tanstack-start");
    }

    const success = Object.values(results).every((r) => r);
    return { success, results };
  } catch (error) {
    console.error("Error setting up framework configs:", error);
    return { success: false, results };
  }
}
