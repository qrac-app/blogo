"use node";

import { v } from "convex/values";
import { action } from "../../_generated/server";

export const calculateSeoScore = action({
  args: {
    content: v.string(),
    title: v.string(),
    description: v.string(),
    tags: v.array(v.string()),
  },
  returns: v.number(),
  handler: async (_ctx, args): Promise<number> => {
    const words = args.content.split(/\s+/).filter(Boolean);
    const wordCount = words.length;

    const hasCitations = /\[\d+\]/g.test(args.content);
    const hasHeadings = /(^|\n)##?\s+/m.test(args.content);

    let score = 60;

    if (wordCount >= 1500 && wordCount <= 2500) {
      score += 10;
    }

    if (hasCitations) {
      score += 10;
    }

    if (hasHeadings) {
      score += 10;
    }

    if (args.tags.length >= 3) {
      score += 5;
    }

    if (score > 100) score = 100;

    return score;
  },
});

