import { R2 } from "@convex-dev/r2";

import { components } from "../_generated/api";
import type { ActionCtx } from "../_generated/server";

export const r2 = new R2(components.r2);

export async function uploadImage(
  ctx: ActionCtx,
  buffer: Buffer,
  key: string,
): Promise<string> {
  try {
    await r2.store(ctx as any, buffer, {
      key,
      type: "image/webp",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);

    if (message.toLowerCase().includes("metadata already exists for key")) {
      await ctx.runMutation(r2.component.lib.deleteObject, {
        key,
        ...r2.config,
      });

      await r2.store(ctx as any, buffer, {
        key,
        type: "image/webp",
      });
    } else {
      throw error;
    }
  }

  return `https://blogo-images.r2.dev/${key}`;
}

export async function deleteObject(ctx: ActionCtx, key: string) {
  await ctx.runMutation(r2.component.lib.deleteObject, {
    key,
    ...r2.config,
  });
}
