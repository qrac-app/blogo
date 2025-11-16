"use node";

import { v } from "convex/values";
import { action } from "../../_generated/server";
import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import { generateText } from "ai";

type SourceInput = {
  url: string;
  title: string;
  markdown?: string;
  snippet?: string;
};

export const generateContent = action({
  args: {
    topic: v.string(),
    sources: v.array(
      v.object({
        url: v.string(),
        title: v.string(),
        markdown: v.optional(v.string()),
        snippet: v.optional(v.string()),
        siteName: v.optional(v.string()),
        favicon: v.optional(v.string()),
        publishedDate: v.optional(v.string()),
      }),
    ),
  },
  returns: v.object({
    title: v.string(),
    content: v.string(),
    description: v.string(),
    tags: v.array(v.string()),
    wordCount: v.number(),
  }),
  handler: async (_ctx, args) => {
    const apiKey = process.env.OPENROUTER_API_KEY;

    if (!apiKey) {
      throw new Error(
        "OPENROUTER_API_KEY not configured. Add it to Convex environment variables.",
      );
    }

    const openrouter = createOpenRouter({ apiKey });

    const sources = (args.sources as SourceInput[]).slice(0, 5);

    const sourceContext = sources
      .map((source, i) => {
        const content = source.markdown || source.snippet || "";
        const trimmed = content.substring(0, 2000);
        return `[${i + 1}] ${source.title}
URL: ${source.url}
${trimmed}`;
      })
      .join("\n\n---\n\n");

    const prompt = `You are an expert SEO content writer. Generate a comprehensive, well-researched blog post.

TOPIC: "${args.topic}"

REQUIREMENTS:
1. Length: 1500-2500 words
2. Structure: Engaging title (H1), introduction, 5-8 main sections (H2), conclusion
3. SEO: Keyword density 1-2%, semantic variations, proper heading hierarchy
4. Citations: Include inline citations [1], [2], etc. referencing the sources below
5. Readability: Flesch Reading Ease >60 (8th grade level)
6. Format: Markdown with proper frontmatter

CREDIBLE SOURCES:
${sourceContext}

OUTPUT FORMAT (Markdown with frontmatter):
---
title: "Engaging Title (50-70 chars)"
description: "Compelling meta description (120-160 chars)"
tags:
  - "primary keyword"
  - "secondary keyword"
  - "tertiary keyword"
seoScore: 0
---

# Title

Introduction...

## Section 1
...

## Section 2
...

## Section 3
...

## Section 4
...

## Section 5
...

## Conclusion
...

Remember to:
- Use inline citations like [1], [2], [3] referencing the sources list above
- Optimize for SEO without keyword stuffing
- Keep language simple and accessible (8th grade level)`;

    const model = openrouter("anthropic/claude-3.5-haiku");

    const result = await generateText({
      model,
      prompt,
    });

    const content = result.text ?? "";

    if (!content) {
      throw new Error("OpenRouter did not return any content.");
    }

    const frontmatterMatch = /^---\s*[\s\S]*?---\s*/.exec(content);

    let body = content;
    let description = "";
    let title = args.topic;
    const tags: string[] = [];

    if (frontmatterMatch) {
      const frontmatter = frontmatterMatch[0];
      body = content.slice(frontmatter.length);

      const titleMatch = /title:\s*["']?(.*)["']?/i.exec(frontmatter);
      if (titleMatch?.[1]) {
        title = titleMatch[1].trim();
      }

      const descriptionMatch =
        /description:\s*["']?(.*)["']?/i.exec(frontmatter);
      if (descriptionMatch?.[1]) {
        description = descriptionMatch[1].trim();
      }

      const tagsMatch = /tags:\s*\n([\s\S]*)/i.exec(frontmatter);
      if (tagsMatch?.[1]) {
        tagsMatch[1]
          .split("\n")
          .map((line) => line.trim())
          .filter((line) => line.startsWith("-"))
          .forEach((line) => {
            const value = line
              .replace(/^-/, "")
              .trim()
              .replace(/^["']|["']$/g, "");
            if (value) tags.push(value);
          });
      }
    }

    if (!description) {
      description = `SEO-optimized blog about ${args.topic}.`;
    }

    const wordCount = body.split(/\s+/).filter(Boolean).length;

    return {
      title,
      content: body.trim(),
      description,
      tags,
      wordCount,
    };
  },
});
