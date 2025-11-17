export type PublishFrontmatter = {
  title: string;
  description: string;
  date: string;
  tags: string[];
  image: string;
  seoScore: number;
};

export type ProgressLog = { message: string; timestamp: number };

export function toKebabSlug(input: string): string {
  const normalized = input
    .toLowerCase()
    .replace(/['"`]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-")
    .trim();
  if (normalized) return normalized;
  return `blog-${Date.now()}`;
}

export function normalizeDomain(domain?: string | null): string | undefined {
  if (!domain) return undefined;
  let normalized = domain.trim();
  if (!normalized) return undefined;
  if (!/^https?:\/\//i.test(normalized)) {
    normalized = `https://${normalized}`;
  }
  normalized = normalized.replace(/\/+$/, "");
  return normalized;
}

export function buildLiveUrl(domain: string | undefined, slug: string): string | undefined {
  const normalized = normalizeDomain(domain);
  if (!normalized) return undefined;
  const safeSlug = slug.replace(/^\//, "");
  return `${normalized}/blog/${safeSlug}`;
}

export type SupportedFramework = "nextjs" | "vite" | "tanstack-start";

export function getContentDirectory(framework?: string | null): string {
  if (framework === "nextjs" || framework === "vite" || framework === "tanstack-start") {
    return "src/posts";
  }
  // Default to src/posts for unknown frameworks
  return "src/posts";
}

function escapeQuotes(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/"/g, '\\"').trim();
}

export function sanitizeMdxContent(content: string): string {
  if (!content) return "";
  // Remove script tags and inline event handlers to prevent injection in MDX
  const withoutScripts = content.replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "");
  return withoutScripts.replace(/\son[a-z]+=\s*["'][^"']*["']/gi, "").trim();
}

export function buildFrontmatter(frontmatter: PublishFrontmatter): string {
  const tags =
    frontmatter.tags && frontmatter.tags.length > 0
      ? frontmatter.tags.map((tag) => `  - "${escapeQuotes(tag)}"`).join("\n")
      : "  - \"\"";

  return [
    "---",
    `title: "${escapeQuotes(frontmatter.title)}"`,
    `description: "${escapeQuotes(frontmatter.description)}"`,
    `date: "${frontmatter.date}"`,
    `tags:\n${tags}`,
    `image: "${escapeQuotes(frontmatter.image)}"`,
    `seoScore: ${frontmatter.seoScore ?? 0}`,
    "---",
    "",
  ].join("\n");
}

export function buildMdxContent(frontmatter: PublishFrontmatter, body: string): string {
  const safeBody = sanitizeMdxContent(body);
  return `${buildFrontmatter(frontmatter)}${safeBody}\n`;
}

export async function resolveUniquePath(
  baseSlug: string,
  checkExists: (path: string) => Promise<boolean>,
  contentDir: string = "src/posts",
): Promise<{ slug: string; path: string; suffix: number }> {
  let slug = baseSlug;
  let suffix = 1;
  // Path uses forward slashes for GitHub content API
  let path = `${contentDir}/${slug}.mdx`;

  while (await checkExists(slug)) {
    suffix += 1;
    slug = `${baseSlug}-${suffix}`;
    path = `${contentDir}/${slug}.mdx`;
  }

  return { slug, path, suffix };
}

export function prependLog(existing: ProgressLog[], message: string): ProgressLog[] {
  const log: ProgressLog = { message, timestamp: Date.now() };
  return [log, ...existing].slice(0, 50);
}
