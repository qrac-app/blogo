# Epic 4: AI Content Generation Engine - Technical Context

**Epic:** AI Content Generation Engine  
**Stories:** 4.1 - 4.8  
**Date Created:** 2025-11-15  
**Author:** Bob (Scrum Master Agent)  
**User:** shak

---

## Epic Overview

Epic 4 implements the core AI-powered blog generation engine, integrating OpenRouter (Claude), Firecrawl (source research), and Gemini (hero images) into a cohesive pipeline that produces SEO-optimized, citation-backed blog posts in under 3 minutes.

**Key Capabilities:**
- Single blog generation with full AI pipeline
- Batch generation (5-10 blogs in parallel) using Convex Workflow
- Credible source discovery and citation via Firecrawl
- Hero image generation with Gemini 2.5 Flash Image
- SEO scoring algorithm (0-100 scale)
- Real-time progress tracking with Convex subscriptions
- Trending topic suggestions
- Robust error handling with automatic retries

---

## Technology Stack Summary

### 1. OpenRouter + Claude Haiku 4.5 (Content Generation)

**Purpose:** Main LLM for blog content generation  
**Cost:** $0.015 per blog (avg. 2K tokens @ $0.25/1M input, $1.25/1M output)  
**API Endpoint:** `https://openrouter.ai/api/v1/chat/completions`

**Key Features:**
- OpenAI-compatible API (drop-in replacement)
- Supports streaming responses
- Automatic fallbacks if model unavailable
- Model: `anthropic/claude-haiku-4.5`

**Example Call (from docs):**
```typescript
const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
    'HTTP-Referer': 'https://blogo.app',  // Optional - for rankings
    'X-Title': 'blogo',  // Optional - for rankings
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    model: 'anthropic/claude-haiku-4.5',
    messages: [{
      role: 'user',
      content: 'Generate a 1500-word SEO-optimized blog post about...'
    }],
    temperature: 0.7,
    max_tokens: 4000
  })
})
```

---

### 2. Firecrawl v2 (Source Research)

**Purpose:** Credible source discovery + content scraping  
**Cost:** $0.02/search (2 credits per 10 results) + $0.01/URL for scraping  
**API Endpoint:** `https://api.firecrawl.dev/v2/search`

**Key Features:**
- Web, news, and images search in single API call
- Returns scraped markdown content automatically
- Built-in caching (24-hour maxAge by default)
- Category filtering (github, research, pdf)
- Source credibility metadata

**Search API (from docs):**
```typescript
const searchResponse = await fetch('https://api.firecrawl.dev/v2/search', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${FIRECRAWL_API_KEY}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    query: 'AI tools for developers',
    sources: ['web', 'news'],  // web, news, images
    limit: 5,  // Max results
    scrapeOptions: {
      formats: ['markdown'],  // Also supports: html, links, rawHtml
      onlyMainContent: true,  // Strip nav/footer/ads
      maxAge: 86400000  // 24 hours cache (milliseconds)
    }
  })
})

// Response structure:
{
  success: true,
  data: {
    web: [{
      url: 'https://example.com',
      title: 'Article Title',
      description: 'Meta description',
      markdown: '# Full Article Content...',
      content: 'Plain text version',
      metadata: { /* og tags, etc */ }
    }],
    news: [{
      url: 'https://news.com/article',
      title: 'News Title',
      snippet: 'Preview text',
      date: '3 months ago',
      source: 'TechCrunch'
    }]
  }
}
```

**Rate Limits (from docs):**
- Free: 5 requests/min
- Hobby: 50 requests/min
- Standard: 250 requests/min

---

### 3. Google Gemini 2.5 Flash Image (Hero Images)

**Purpose:** Generate blog hero images  
**Cost:** $0.039/image (1290 tokens @ $30/1M output tokens)  
**SDK:** `@google/genai` v1.28.0

**Key Features:**
- Text-to-image generation from prompts
- Multiple aspect ratios (1:1, 16:9, 4:3, etc.)
- Built-in SynthID watermarking
- Response formats: base64 inline data
- Average generation time: 15-20 seconds

**Example (from docs):**
```typescript
import { GoogleGenAI } from '@google/genai'

const ai = new GoogleGenAI({})

const response = await ai.models.generateContent({
  model: 'gemini-2.5-flash-image',
  contents: 'Create a professional header image for a blog post about AI development tools. Modern, clean, tech-focused aesthetic.',
  config: {
    imageConfig: {
      aspectRatio: '16:9'  // 1344x768px output
    }
  }
})

// Extract image from response
for (const part of response.parts) {
  if (part.inlineData) {
    const imageData = part.inlineData.data  // base64 string
    const buffer = Buffer.from(imageData, 'base64')
    // Upload to R2 or save locally
  }
}
```

**Aspect Ratios & Resolutions (from docs):**
| Ratio | Resolution | Use Case |
|-------|-----------|----------|
| 1:1 | 1024x1024 | Square social media |
| 16:9 | 1344x768 | Blog headers (optimal) |
| 4:3 | 1184x864 | Traditional displays |
| 9:16 | 768x1344 | Mobile vertical |

---

### 4. Convex Workflow Component

**Purpose:** Durable, parallel execution with automatic retries  
**Package:** `@convex-dev/workflow`  
**Key Benefit:** Survives server restarts, handles failures gracefully

**Installation:**
```bash
npm install @convex-dev/workflow
```

**Configuration (`convex/convex.config.ts`):**
```typescript
import workflow from '@convex-dev/workflow/convex.config'
import { defineApp } from 'convex/server'

const app = defineApp()
app.use(workflow)
export default app
```

**Core Patterns (from docs):**

**1. Parallel Execution (Promise.all):**
```typescript
import { WorkflowManager } from '@convex-dev/workflow'
import { components, internal } from './_generated/api'

const workflow = new WorkflowManager(components.workflow)

export const batchGenerate = workflow.define({
  args: { topics: v.array(v.string()), userId: v.id('users') },
  handler: async (step, args): Promise<void> => {
    // Generate all blogs in parallel
    const results = await Promise.all(
      args.topics.map((topic, i) =>
        step.runAction(
          internal.ai.generateBlog,
          { topic, userId: args.userId },
          { 
            retry: true,  // Auto-retry with exponential backoff
            name: `generate-${i}`  // For tracking
          }
        )
      )
    )
  }
})
```

**2. Retry Configuration:**
```typescript
const workflow = new WorkflowManager(components.workflow, {
  defaultRetryBehavior: {
    maxAttempts: 3,
    initialBackoffMs: 1000,  // 1s, 2s, 4s
    base: 2  // Exponential multiplier
  }
})
```

**3. Progress Tracking:**
```typescript
export const generateWithProgress = workflow.define({
  args: { blogId: v.id('blogs') },
  handler: async (step, args): Promise<void> => {
    // Phase 1: Research (30%)
    await step.runMutation(internal.progress.update, {
      blogId: args.blogId,
      phase: 'research',
      percentage: 30
    })
    
    const sources = await step.runAction(
      internal.ai.researchSources,
      { blogId: args.blogId },
      { retry: true }
    )
    
    // Phase 2: Generate (70%)
    await step.runMutation(internal.progress.update, {
      blogId: args.blogId,
      phase: 'generate',
      percentage: 70
    })
    
    // ... continue with phases
  }
})
```

**4. Error Handling:**
```typescript
export const generateBlog = workflow.define({
  args: { topic: v.string() },
  handler: async (step, args): Promise<void> => {
    try {
      // Step with custom retry
      await step.runAction(
        internal.ai.generateContent,
        args,
        {
          retry: {
            maxAttempts: 5,
            initialBackoffMs: 2000,
            base: 1.5
          }
        }
      )
    } catch (error) {
      // Fallback logic
      await step.runMutation(internal.blogs.markFailed, {
        topic: args.topic,
        error: error.message
      })
      throw error
    }
  }
})
```

---

### 5. Content-Collections MDX Format

**Purpose:** Framework-agnostic MDX frontmatter structure  
**Website:** https://www.content-collections.dev/

**Frontmatter Schema (for Next.js/Astro/Nuxt):**
```yaml
---
title: "10 AI Tools for Developers in 2026"
description: "Discover the top AI development tools that boost productivity and code quality."
date: "2025-11-15"
author: "blogo AI"
tags: ["ai", "development", "tools", "productivity"]
image: "https://blogo-images.r2.dev/hero-ai-tools.webp"
seoScore: 94
published: true
---
```

**Markdown Structure:**
```markdown
# 10 AI Tools for Developers in 2026

Artificial intelligence is transforming how developers build software. From code completion to automated testing, AI tools are becoming essential in modern development workflows. Here are the top 10 AI tools you should know about in 2026.

## 1. GitHub Copilot X

GitHub Copilot has evolved into Copilot X, offering chat-based assistance directly in your IDE [[1]](https://example.com). With GPT-4 integration, it can now...

### Key Features
- Multi-language support
- Context-aware suggestions
- Inline documentation generation

[1] GitHub Docs: https://docs.github.com/copilot-x
```

**Inline Citations Format:**
- Use `[[1]]` or `[1]` format
- Link directly to source URL
- Place at end of claim/sentence

---

## Cost Analysis (Per Blog)

| Component | Action | Cost | Notes |
|-----------|--------|------|-------|
| **Firecrawl** | Search (5 results) | $0.02 | 2 credits |
| | Scrape (5 URLs) | $0.05 | Optional if using `scrapeOptions` |
| **OpenRouter** | Claude Haiku generation | $0.015 | ~2K tokens input + 2K output |
| **Gemini** | Hero image (16:9) | $0.039 | 1290 tokens @ $30/1M |
| **Total** | | **$0.124** | **~12.4¢ per blog** |

**Optimization Strategies:**
1. **Caching:** Firecrawl maxAge=86400000 (24h) reduces duplicate scrapes
2. **Batch:** Parallel generation shares overhead costs
3. **Smart scraping:** Use `onlyMainContent: true` to reduce token count

---

## Architecture Patterns for Epic 4

### Pattern 1: AI Pipeline (Sequential)

```
User Input (Topic)
    ↓
[1] Firecrawl Search (5 sources)  ← 30 seconds
    ↓
[2] OpenRouter Generate (1500-2500 words)  ← 60-90 seconds
    ↓
[3] Gemini Image (hero)  ← 15-20 seconds
    ↓
[4] SEO Score Calculation  ← 2 seconds
    ↓
[5] Save to Convex (blogs table)  ← 1 second
```

**Total Time: ~3 minutes (single blog)**

### Pattern 2: Batch Generation (Parallel)

```
User Input (5 Topics)
    ↓
Convex Workflow.start()
    ↓
Promise.all([
  Pipeline(Topic 1),
  Pipeline(Topic 2),
  Pipeline(Topic 3),
  Pipeline(Topic 4),
  Pipeline(Topic 5)
])
    ↓
All Complete in ~3-4 minutes
```

**Total Time: ~4 minutes (5 blogs) = 48 seconds/blog**

### Pattern 3: Real-Time Progress

```
Frontend (useQuery)  ←→  Convex (generationProgress table)
                            ↑
                         Workflow updates progress
                         after each step
```

**Implementation:**
```typescript
// Backend: Update progress
await ctx.runMutation(internal.progress.update, {
  blogId: 'abc123',
  phase: 'research',
  percentage: 30,
  logs: ['Found 5 credible sources', 'Prioritizing .edu domains']
})

// Frontend: Subscribe to updates
const progress = useQuery(api.progress.get, { blogId: 'abc123' })
// progress updates automatically via WebSocket
```

---

## Key Architectural Decisions

### Decision 1: Use Firecrawl Search (not Scrape)

**Rationale:**
- Single API call returns both search results AND scraped content
- Built-in caching reduces costs
- Automatic content extraction (no HTML parsing needed)

**Alternative Considered:**
- Google Custom Search API + manual scraping
- Rejected: More complex, higher cost, no caching

### Decision 2: Convex Workflow for Batch Generation

**Rationale:**
- Survives server restarts (durability)
- Automatic retries with exponential backoff
- Built-in progress tracking via Convex tables

**Alternative Considered:**
- BullMQ or Redis-based queue
- Rejected: Adds infrastructure complexity, no native Convex integration

### Decision 3: Inline Progress Updates (not separate table)

**Rationale:**
- Single `generationProgress` table with blogId index
- Clean up after completion to avoid bloat
- Real-time via Convex subscriptions (no polling)

**Schema:**
```typescript
generationProgress: {
  blogId: v.id('blogs'),
  phase: v.string(),  // 'research' | 'generate' | 'image' | 'complete'
  percentage: v.number(),  // 0-100
  logs: v.array(v.string()),  // ['Step 1 done', 'Step 2 started']
  estimatedTimeRemaining: v.optional(v.number()),  // seconds
  createdAt: v.number()
}
```

### Decision 4: Claude Haiku 4.5 (not GPT-4o or Gemini)

**Rationale:**
- Cost: $0.015 vs GPT-4o $0.15 (10x cheaper)
- Speed: 60-90s vs GPT-4o 120s+ (faster)
- Quality: Sufficient for SEO blog posts (not creative writing)

**Quality Check:**
- SEO score algorithm validates output quality
- Users can regenerate if score <85

---

## Fireplexity Analysis (Example Repo Patterns)

**Key Takeaways from `/fireplexity/app/api/fireplexity/search/route.ts`:**

1. **UIMessageStream Pattern:**
   ```typescript
   const stream = createUIMessageStream({
     originalMessages: messages,
     execute: async ({ writer }) => {
       // Send status updates as transient parts
       writer.write({
         type: 'data-status',
         id: 'status-1',
         data: { message: 'Searching...' },
         transient: true  // Disappears after completion
       })
       
       // Send persistent results
       writer.write({
         type: 'data-sources',
         id: 'sources-1',
         data: { sources, newsResults, imageResults }
       })
       
       // Merge AI stream
       writer.merge(result.toUIMessageStream())
     }
   })
   ```

2. **Error Handling with User-Friendly Messages:**
   ```typescript
   const errorResponses: Record<number, { error: string; suggestion?: string }> = {
     401: {
       error: 'Invalid API key',
       suggestion: 'Please check your Firecrawl API key.'
     },
     429: {
       error: 'Rate limit exceeded',
       suggestion: 'Too many requests. Please wait and try again.'
     }
   }
   ```

3. **Content Selection for Context:**
   - Uses `selectRelevantContent()` to limit context to 2000 chars per source
   - Prevents token overflow in LLM prompt

---

## Implementation Sequence (Story Order)

**Why this order:**
1. **4.3 (Firecrawl)** → Build source research first (foundational)
2. **4.4 (Gemini)** → Add image generation (independent)
3. **4.5 (SEO Score)** → Implement scoring logic (pure function)
4. **4.1 (Single Blog)** → Integrate all components into main pipeline
5. **4.6 (Progress UI)** → Add real-time feedback (enhances UX)
6. **4.2 (Batch)** → Enable parallel generation with Workflow
7. **4.8 (Error Handling)** → Add robust retry/fallback logic
8. **4.7 (Trending Topics)** → Nice-to-have feature (optional)

---

## Testing Strategy

### Unit Tests (Vitest)
- **4.5 SEO Score:** Pure function testing
  - `calculateSeoScore({ title, content, ... })` → number (0-100)
  - Test cases: perfect blog (100), no keywords (40), etc.

### Integration Tests (Convex Test Harness)
- **4.3 Firecrawl:** Mock API responses
  - Test search with 0, 1, 5, 10 results
  - Test error handling (401, 429, 504)
- **4.4 Gemini:** Mock image generation
  - Test base64 decoding
  - Test R2 upload
- **4.1 Pipeline:** End-to-end with mocks

### Manual Testing (MVP)
- Generate 1 blog, inspect quality
- Generate 5 blogs in parallel, check completion
- Kill server mid-generation, verify Workflow resumes

---

## Environment Variables Required

```bash
# OpenRouter
OPENROUTER_API_KEY=sk-or-v1-...  # From openrouter.ai

# Firecrawl
FIRECRAWL_API_KEY=fc-...  # From firecrawl.dev

# Google Gemini
GOOGLE_GENAI_API_KEY=AIza...  # From aistudio.google.com/apikey

# Cloudflare R2 (for image storage)
R2_ACCESS_KEY_ID=...
R2_SECRET_ACCESS_KEY=...
R2_BUCKET_NAME=blogo-images
R2_ENDPOINT=https://...r2.cloudflarestorage.com
```

---

## Next Steps

1. **Review this context document** with development team
2. **Draft Story 4.3** (Firecrawl integration) - starts tomorrow
3. **Set up API keys** in `.env.local` for testing
4. **Create `convex/actions/ai/` directory** for AI-related actions

**Estimated Epic Duration:** 5-7 days (8 stories, avg. 1 story/day)

---

**Document Version:** 1.0  
**Last Updated:** 2025-11-15  
**Status:** Ready for Story Drafting
