"use node";

import { v } from "convex/values";
import { action } from "../../_generated/server";

/*
 * FIRECRAWL SOURCE RESEARCH ACTION
 * 
 * Uses Firecrawl v2 Search API to find credible sources for blog topics.
 * 
 * CACHING STRATEGY:
 * Firecrawl automatically caches search results for 24 hours (maxAge: 86400000ms).
 * This means:
 * 1. First search for "AI tools 2026" → Full API call ($0.02)
 * 2. Second search for "AI tools 2026" within 24h → Cached result (free)
 * 3. After 24h → Fresh search ($0.02)
 * 
 * Benefits:
 * - Reduces costs for batch generation of similar topics
 * - Faster response times (cached results return in <1s)
 * - No manual cache management needed
 * 
 * FIRECRAWL CATEGORIES:
 * 'github': Search within GitHub repositories, code, issues, docs
 *   Use for: Programming tutorials, library documentation, code examples
 * 
 * 'research': Search academic/research websites (arXiv, Nature, IEEE, PubMed)
 *   Use for: Scientific topics, academic content, research papers
 * 
 * 'pdf': Search for PDF documents
 *   Use for: Whitepapers, reports, official documentation
 * 
 * Default (no category): General web search across all sources
 * 
 * ENVIRONMENT VARIABLES REQUIRED:
 * - FIRECRAWL_API_KEY: Get from https://firecrawl.dev
 *   Add to Convex Dashboard → Settings → Environment Variables
 */

// Type definitions for source objects
interface Source {
  url: string;
  title: string;
  markdown?: string;
  snippet?: string;
  siteName?: string;
  favicon?: string;
  publishedDate?: string;
}

interface FirecrawlError {
  statusCode: number;
  message: string;
  suggestion?: string;
  retryable: boolean;
}

// Main research sources action
export const researchSources = action({
  args: {
    topic: v.string(),
    limit: v.optional(v.number()),
    categories: v.optional(v.array(v.string())),
    forceFresh: v.optional(v.boolean()),
  },
  returns: v.array(
    v.object({
      url: v.string(),
      title: v.string(),
      markdown: v.optional(v.string()),
      snippet: v.optional(v.string()),
      siteName: v.optional(v.string()),
      favicon: v.optional(v.string()),
      publishedDate: v.optional(v.string()),
    })
  ),
  handler: async (_ctx, args): Promise<Array<Source>> => {
    const apiKey = process.env.FIRECRAWL_API_KEY;

    if (!apiKey) {
      throw new Error(
        "FIRECRAWL_API_KEY not configured. Add it to Convex environment variables at Dashboard → Settings → Environment Variables"
      );
    }

    const limit = args.limit || 5;

    // Setup timeout controller (45 seconds max)
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 45000);

    try {
      // Make direct API call to Firecrawl v2 search endpoint
      const response = await fetch("https://api.firecrawl.dev/v2/search", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query: args.topic,
          limit: limit,
          ...(args.categories ? { categories: args.categories } : {}),
          scrapeOptions: {
            formats: ["markdown"],
            onlyMainContent: true,
            maxAge: args.forceFresh ? 0 : 86400000, // Force fresh or use 24h cache
          },
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const firecrawlError = classifyFirecrawlError(
          response.status,
          errorData.error || response.statusText
        );

        throw new Error(
          `${firecrawlError.message}${firecrawlError.suggestion ? `. ${firecrawlError.suggestion}` : ""}`
        );
      }

      const result = await response.json();
      
      // Firecrawl v2 Search API returns: { success: true, data: { web: [...] } }
      const webResults = result.data?.web || result.data || [];

      // Handle no results scenario gracefully
      if (!webResults || webResults.length === 0) {
        console.warn("No sources found for topic:", args.topic);
        return [];
      }

      // Transform and process sources
      const sources = webResults.map((item: any) => {
        // Extract domain for credibility scoring and site name
        const url = new URL(item.url);
        const domain = url.hostname;

        // Truncate markdown to 2000 chars to prevent token overflow
        const markdown = item.markdown
          ? item.markdown.substring(0, 2000)
          : item.content
            ? item.content.substring(0, 2000)
            : "";

        return {
          url: item.url,
          title: item.title || domain,
          markdown,
          snippet:
            item.description ||
            item.snippet ||
            markdown.substring(0, 200),
          siteName: domain,
          favicon: item.favicon,
          publishedDate: item.publishedDate || item.date,
        };
      });

      // Filter out low-quality sources
      const validSources = sources.filter(validateSourceContent);

      // Prioritize credible sources (.edu, .gov, established domains)
      const prioritizedSources = validSources.sort((a: Source, b: Source) => {
        const aScore = getCredibilityScore(a.siteName || "");
        const bScore = getCredibilityScore(b.siteName || "");
        return bScore - aScore; // Higher score first
      });

      // Diversify sources (max 2 from same domain)
      const diversifiedSources = diversifySources(prioritizedSources);

      return diversifiedSources.slice(0, limit);
    } catch (error) {
      clearTimeout(timeoutId);

      // Handle timeout error
      if (error instanceof Error && error.name === "AbortError") {
        throw new Error(
          "Request timeout. Firecrawl search took longer than 45 seconds. Try a simpler query or reduce limit."
        );
      }

      // Log error for debugging
      console.error("Firecrawl research failed:", {
        topic: args.topic,
        error: error instanceof Error ? error.message : String(error),
      });

      // Re-throw with context
      if (error instanceof Error) {
        throw error;
      }
      throw new Error("Failed to research sources: " + String(error));
    }
  },
});

// Specialized research for technical topics (uses GitHub + research categories)
export const researchTechnicalSources = action({
  args: {
    topic: v.string(),
    limit: v.optional(v.number()),
  },
  returns: v.array(
    v.object({
      url: v.string(),
      title: v.string(),
      markdown: v.optional(v.string()),
      snippet: v.optional(v.string()),
      siteName: v.optional(v.string()),
      favicon: v.optional(v.string()),
      publishedDate: v.optional(v.string()),
    })
  ),
  handler: async (_ctx, args): Promise<Array<Source>> => {
    // Call the main research action with GitHub + research categories
    // Note: This will be auto-wired by Convex after deployment
    const apiKey = process.env.FIRECRAWL_API_KEY;
    if (!apiKey) {
      throw new Error("FIRECRAWL_API_KEY not configured");
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 45000);

    try {
      const response = await fetch("https://api.firecrawl.dev/v2/search", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query: args.topic,
          limit: args.limit || 5,
          categories: ["github", "research"],
          scrapeOptions: {
            formats: ["markdown"],
            onlyMainContent: true,
            maxAge: 86400000,
          },
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const firecrawlError = classifyFirecrawlError(
          response.status,
          errorData.error || response.statusText
        );
        throw new Error(
          `${firecrawlError.message}${firecrawlError.suggestion ? `. ${firecrawlError.suggestion}` : ""}`
        );
      }

      const result = await response.json();
      
      // Firecrawl v2 Search API returns: { success: true, data: { web: [...] } }
      const webResults = result.data?.web || result.data || [];

      if (!webResults || webResults.length === 0) {
        return [];
      }

      const sources = webResults.map((item: any) => {
        const url = new URL(item.url);
        const domain = url.hostname;
        const markdown = item.markdown
          ? item.markdown.substring(0, 2000)
          : item.content
            ? item.content.substring(0, 2000)
            : "";

        return {
          url: item.url,
          title: item.title || domain,
          markdown,
          snippet:
            item.description ||
            item.snippet ||
            markdown.substring(0, 200),
          siteName: domain,
          favicon: item.favicon,
          publishedDate: item.publishedDate || item.date,
        };
      });

      const validSources = sources.filter(validateSourceContent);
      const prioritizedSources = validSources.sort((a: Source, b: Source) => {
        const aScore = getCredibilityScore(a.siteName || "");
        const bScore = getCredibilityScore(b.siteName || "");
        return bScore - aScore;
      });
      const diversifiedSources = diversifySources(prioritizedSources);

      return diversifiedSources.slice(0, args.limit || 5);
    } catch (error) {
      clearTimeout(timeoutId);
      if (error instanceof Error && error.name === "AbortError") {
        throw new Error("Request timeout. Try a simpler query or reduce limit.");
      }
      throw error instanceof Error ? error : new Error(String(error));
    }
  },
});

/*
 * HELPER FUNCTIONS
 */

// Score source credibility based on domain
function getCredibilityScore(domain: string): number {
  // Academic and government sources (highest priority)
  if (domain.endsWith(".edu") || domain.endsWith(".gov")) return 100;

  // Research institutions
  if (domain.includes("research") || domain.includes("institute")) return 90;

  // Established tech/news sites
  const reputableSites = [
    "github.com",
    "stackoverflow.com",
    "medium.com",
    "techcrunch.com",
    "wired.com",
    "theverge.com",
    "nature.com",
    "sciencedirect.com",
    "ieee.org",
    "nytimes.com",
    "bbc.com",
    "reuters.com",
    "arxiv.org",
    "developer.mozilla.org",
    "dev.to",
  ];

  if (reputableSites.some((site) => domain.includes(site))) return 80;

  // Documentation sites
  if (domain.includes("docs.") || domain.includes("documentation")) return 70;

  // Default score for other domains
  return 50;
}

// Validate source content quality
function validateSourceContent(source: Source): boolean {
  // Must have meaningful content
  if (!source.markdown && !source.snippet) return false;

  // Content too short (likely error page or placeholder)
  const content = source.markdown || source.snippet || "";
  if (content.length < 100) return false;

  // Filter spam indicators
  const spamKeywords = ["casino", "viagra", "lottery", "click here"];
  const lowerContent = content.toLowerCase();
  if (spamKeywords.some((keyword) => lowerContent.includes(keyword))) {
    return false;
  }

  // Filter paywalled content (common indicators)
  if (
    content.includes("Subscribe to continue reading") ||
    content.includes("This content is for premium members")
  ) {
    return false;
  }

  return true;
}

// Ensure sources are from different domains (max 2 per domain)
function diversifySources(sources: Array<Source>): Array<Source> {
  const domainCounts = new Map<string, number>();
  const diversified: Array<Source> = [];

  for (const source of sources) {
    const domain = source.siteName || new URL(source.url).hostname;
    const count = domainCounts.get(domain) || 0;

    // Max 2 sources per domain
    if (count < 2) {
      diversified.push(source);
      domainCounts.set(domain, count + 1);
    }
  }

  return diversified;
}

// Classify Firecrawl API errors
function classifyFirecrawlError(
  statusCode: number,
  errorMessage: string
): FirecrawlError {
  switch (statusCode) {
    case 401:
      return {
        statusCode,
        message: "Invalid Firecrawl API key",
        suggestion:
          "Check your FIRECRAWL_API_KEY environment variable is correct",
        retryable: false,
      };

    case 402:
      return {
        statusCode,
        message: "Insufficient Firecrawl credits",
        suggestion:
          "Your account is out of credits. Please upgrade your plan at firecrawl.dev",
        retryable: false,
      };

    case 429:
      return {
        statusCode,
        message: "Rate limit exceeded",
        suggestion:
          "Too many requests. Free tier: 5/min, Hobby: 50/min. Wait and retry",
        retryable: true,
      };

    case 504:
      return {
        statusCode,
        message: "Request timeout",
        suggestion: "Search took too long. Try a simpler query or reduce limit",
        retryable: true,
      };

    default:
      return {
        statusCode,
        message: errorMessage || "Unknown error",
        retryable: statusCode >= 500,
      };
  }
}
