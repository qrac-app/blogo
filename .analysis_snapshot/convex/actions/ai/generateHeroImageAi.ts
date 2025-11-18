"use node";

import { v } from "convex/values";
import { Jimp } from "jimp";
import { GoogleGenAI } from "@google/genai";

import { action } from "../../_generated/server";
import { api } from "../../_generated/api";
import { uploadImage } from "../../lib/r2";
import { getFallbackImageUrl, inferCategory } from "../../lib/fallbackImages";
import { fetchUnsplashImage } from "../../lib/unsplash";

function resolveGeminiApiKey(): string {
  const apiKey =
    process.env.GOOGLE_GENAI_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error(
      "Gemini image generation failed. Check Google Gemini API key.",
    );
  }

  return apiKey;
}

async function callGemini(topic: string, title: string, customPrompt?: string) {
  const apiKey = resolveGeminiApiKey();
  const ai = new GoogleGenAI({ apiKey });
  const category = inferCategory(topic, title);

  const prompt =
    customPrompt ??
    `Generate a modern, clean, professional blog header hero image (no text, no people, no logos) in 16:9 for a blog titled "${title}" about "${topic}". Wide composition, simple background, strong focal object, suited for ${category} content.`;

  const result = await ai.models.generateContent({
    model: "gemini-2.5-flash-image",
    contents: [
      {
        role: "user",
        parts: [{ text: prompt }],
      },
    ],
    config: {
      imageConfig: {
        aspectRatio: "16:9",
      },
    },
  } as any);

  const candidates = (result as any).response?.candidates ?? [];

  let base64Data: string | undefined;

  for (const candidate of candidates) {
    const parts = candidate.content?.parts ?? candidate?.parts ?? [];

    for (const part of parts) {
      const inlineData = part.inlineData ?? part?.content?.inlineData;
      if (inlineData?.data) {
        base64Data = inlineData.data;
        break;
      }
    }

    if (base64Data) break;
  }

  if (!base64Data) {
    throw new Error("Gemini did not return image data.");
  }

  const imageBuffer = Buffer.from(base64Data, "base64");

  const image = await Jimp.read(imageBuffer);
  await image.cover({ w: 1200, h: 630 });
  const webpBuffer = await new Promise<Buffer>((resolve, reject) => {
    image.getBuffer("image/webp" as any, (err: Error | null, buffer: Buffer) => {
      if (err) reject(err);
      else resolve(buffer);
    });
  });
  return webpBuffer;
}

export const generateHeroImageAi = action({
  args: {
    topic: v.string(),
    title: v.string(),
    userId: v.string(),
    blogId: v.id("blogs"),
    customPrompt: v.optional(v.string()),
  },
  returns: v.string(),
  handler: async (ctx, args) => {
    const { topic, title, userId, blogId, customPrompt } = args;
    try {
      await ctx.runMutation(api.mutations.blogs.recordHeroRegeneration, {
        blogId,
        type: "ai",
      });
      const buffer = await callGemini(topic, title, customPrompt);
      const key = `${userId}/${blogId}-hero.webp`;
      const heroImageUrl = await uploadImage(ctx, buffer, key);
      await ctx.runMutation(api.mutations.blogs.setHeroImageUrl, {
        blogId,
        heroImageUrl,
      });
      return heroImageUrl;
    } catch (error) {
      console.error("generateHeroImageAi failed", {
        topic,
        title,
        error: error instanceof Error ? error.message : String(error),
      });

      const fallback = await fetchUnsplashImage(`${title} ${topic}`);
      const heroImageUrl =
        fallback ?? getFallbackImageUrl(inferCategory(topic, title));

      await ctx.runMutation(api.mutations.blogs.setHeroImageUrl, {
        blogId,
        heroImageUrl,
      });

      return heroImageUrl;
    }
  },
});
