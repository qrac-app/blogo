import { defineCollection, defineConfig } from "@content-collections/core";

const posts = defineCollection({
  name: "posts",
  directory: "content/posts",
  include: "*.mdx",
  parser: "frontmatter",
  schema: (z) => ({
    title: z.string(),
    description: z.string().optional().default(""),
    date: z.string(),
    image: z.string().optional().default(""),
    seoScore: z.number().optional().default(0),
    tags: z.array(z.string()).optional().default([]),
    content: z.string(),
  }),
});

export default defineConfig({
  collections: [posts],
});
