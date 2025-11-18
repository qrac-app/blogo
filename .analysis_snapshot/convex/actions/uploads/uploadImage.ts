"use node";

import { v } from "convex/values";

import { authAction } from "../../auth";
import { uploadImage } from "../../lib/r2";

export const uploadImageAction = authAction({
  args: {
    file: v.string(), // base64 data URL
    fileName: v.string(),
    contentType: v.string(),
    skipR2Delete: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const { file, fileName, contentType } = args;

    if (!file.startsWith("data:")) {
      throw new Error("Invalid file encoding");
    }
    const base64Part = file.split(",")[1];
    const buffer = Buffer.from(base64Part, "base64");

    if (buffer.byteLength > 5 * 1024 * 1024) {
      throw new Error("File too large (max 5MB)");
    }

    const key = `uploads/${Date.now()}-${fileName}`;
    const url = await uploadImage(ctx, buffer, key);
    return { url, key, contentType };
  },
});
