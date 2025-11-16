"use node";

import { v } from "convex/values";
import { Jimp } from "jimp";
import { GoogleGenAI } from "@google/genai";

import { action, type ActionCtx } from "../../_generated/server";
import { api } from "../../_generated/api";
import { uploadImage } from "../../lib/r2";
import { getFallbackImageUrl, inferCategory } from "../../lib/fallbackImages";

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

async function generateImageBufferFromGemini(
  _ctx: ActionCtx,
  topic: string,
  title: string,
): Promise<Buffer> {
  const apiKey = resolveGeminiApiKey();
  const ai = new GoogleGenAI({ apiKey });
  const category = inferCategory(topic, title);

  const prompt = `Generate a modern, clean, professional blog header hero image (no text, no people, no logos) in 16:9 for a blog titled "${title}" about "${topic}". Wide composition, simple background, strong focal object, suited for ${category} content.`;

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
      if (err) {
        reject(err);
      } else {
        resolve(buffer);
      }
    });
  });

  return webpBuffer;
}

export const generateHeroImage = action({
  args: {
    topic: v.string(),
    title: v.string(),
    userId: v.string(),
    blogId: v.id("blogs"),
  },
  returns: v.string(),
  handler: async (ctx, args): Promise<string> => {
    const { topic, title, userId, blogId } = args;

    try {
      const webpBuffer = await generateImageBufferFromGemini(
        ctx,
        topic,
        title,
      );

      const key = `${userId}/${blogId}-hero.webp`;

      const heroImageUrl = await uploadImage(ctx, webpBuffer, key);

      await ctx.runMutation(api.mutations.blogs.setHeroImageUrl, {
        blogId,
        heroImageUrl,
      });

      return heroImageUrl;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      const lower = message.toLowerCase();

      if (
        lower.includes("api key") ||
        lower.includes("unauthorized") ||
        lower.includes("unauthenticated")
      ) {
        throw new Error(
          "Gemini image generation failed. Check Google Gemini API key.",
        );
      }

      console.error("generateHeroImage failed", {
        topic,
        title,
        error: message,
      });

      const category = inferCategory(topic, title);
      const fallbackUrl = getFallbackImageUrl(category);

      await ctx.runMutation(api.mutations.blogs.setHeroImageUrl, {
        blogId,
        heroImageUrl: fallbackUrl,
      });

      return fallbackUrl;
    }
  },
});
