# Story 4.1: Single Blog Generation from Topic Input

**Status:** drafted  
**Epic:** 4 - AI Content Generation Engine  
**Story ID:** 4.1  
**Depends On:** 4.3 (Firecrawl), 4.4 (Gemini), 4.5 (SEO Score)  
**Blocks:** 4.2 (Batch Generation)

---

## Story

**As a** user,  
**I want** to generate a single SEO-optimized blog from a topic input,  
**So that** I can create quality content with credible sources in under 3 minutes.

---

## Context

This story integrates all AI components (Firecrawl source research, OpenRouter content generation, Gemini hero images, and SEO scoring) into a single cohesive pipeline. It represents the core value proposition of blogo: transforming a simple topic into a publish-ready blog post.

**Key Integration Points:**
1. User submits topic → Firecrawl researches sources (Story 4.3)
2. Sources + topic → OpenRouter generates 1500-2500 word blog
3. Topic → Gemini generates hero image (Story 4.4)
4. Generated content → SEO scoring algorithm (Story 4.5)
5. All outputs → Save to Convex blogs table as draft

**Technical Challenge:** Orchestrating sequential async operations while maintaining error handling and progress tracking.

---

## Acceptance Criteria

| # | Criterion | Verification Method |
|---|-----------|---------------------|
| AC-1 | User can submit a blog topic via /generate page | UI renders topic input field + "Generate" button |
| AC-2 | System researches 3-5 credible sources using Firecrawl | Check `sources` field in blogs table contains array of {url, title, snippet} objects |
| AC-3 | System generates 1500-2500 word blog using Claude Haiku 4.5 | Word count check: `content.split(/\s+/).length` between 1500-2500 |
| AC-4 | Generated blog includes inline source citations ([1], [2], etc.) | Regex match: `/\[(\d+)\]/g` finds at least 3 citations |
| AC-5 | System generates 16:9 hero image relevant to topic | `heroImageUrl` field populated with valid Cloudflare R2 URL |
| AC-6 | System calculates SEO score (0-100) for generated blog | `seoScore` field contains number, score >=75 for valid input |
| AC-7 | Blog saved to Convex with status "draft" | Query blogs table: `status === 'draft'`, all fields populated |
| AC-8 | Generation completes in <3 minutes for single blog | Measure `publishedAt - createdAt` timestamps |
| AC-9 | User sees generated blog in drafts list after completion | Navigate to /drafts, verify new blog card appears |
| AC-10 | Generation errors display user-friendly messages | Trigger API failure (invalid key), check error toast message |

---

## Tasks / Subtasks

### **Task 1: Create Convex Action for OpenRouter Content Generation** (AC-3, AC-4)

- [ ] **Subtask 1.1:** Install OpenRouter dependencies
  ```bash
  npm install @openrouter/ai-sdk-provider ai
  ```

- [ ] **Subtask 1.2:** Create `convex/actions/ai/generateContent.ts`:
  ```typescript
  import { action } from '../../_generated/server'
  import { v } from 'convex/values'
  import { OpenRouter } from '@openrouter/ai-sdk-provider'
  
  export const generateContent = action({
    args: {
      topic: v.string(),
      sources: v.array(v.object({
        url: v.string(),
        title: v.string(),
        markdown: v.optional(v.string()),
        snippet: v.optional(v.string())
      }))
    },
    returns: v.object({
      title: v.string(),
      content: v.string(),  // MDX format
      description: v.string(),
      tags: v.array(v.string()),
      wordCount: v.number()
    }),
    handler: async (ctx, args) => {
      const openrouter = new OpenRouter({
        apiKey: process.env.OPENROUTER_API_KEY!
      })
      
      // Prepare source context (limit to 2000 chars per source)
      const sourceContext = args.sources
        .slice(0, 5)  // Max 5 sources
        .map((source, i) => {
          const content = source.markdown || source.snippet || ''
          const trimmed = content.substring(0, 2000)
          return `[${i + 1}] ${source.title}\nURL: ${source.url}\n${trimmed}`
        })
        .join('\n\n---\n\n')
      
      // Construct generation prompt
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
title: "Engaging Title (50-60 chars)"
description: "Meta description (150-160 chars)"
tags: ["tag1", "tag2", "tag3"]
---

# Title

Introduction paragraph that hooks the reader...

## Section 1

Content with inline citations [[1]](url) or [1]...

...continue...

## Conclusion

Summarize key takeaways...

CRITICAL RULES:
- Every factual claim must have a citation [1], [2], etc.
- Citations refer to sources above (first source = [1])
- Use markdown formatting (bold, lists, code blocks when appropriate)
- Maintain professional, engaging tone
- No fluff or filler content`

      const response = await openrouter.chat.completions.create({
        model: 'anthropic/claude-haiku-4.5',
        messages: [{
          role: 'user',
          content: prompt
        }],
        temperature: 0.7,
        max_tokens: 4000
      })
      
      const generatedContent = response.choices[0].message.content
      
      // Parse frontmatter and content
      const frontmatterMatch = generatedContent.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)
      if (!frontmatterMatch) {
        throw new Error('Generated content missing frontmatter')
      }
      
      const frontmatterText = frontmatterMatch[1]
      const content = frontmatterMatch[2].trim()
      
      // Parse YAML frontmatter (simple parser)
      const frontmatter: Record<string, any> = {}
      frontmatterText.split('\n').forEach(line => {
        const [key, ...valueParts] = line.split(':')
        if (key && valueParts.length) {
          const value = valueParts.join(':').trim().replace(/^["']|["']$/g, '')
          // Handle arrays
          if (value.startsWith('[')) {
            frontmatter[key.trim()] = JSON.parse(value)
          } else {
            frontmatter[key.trim()] = value
          }
        }
      })
      
      const wordCount = content.split(/\s+/).length
      
      return {
        title: frontmatter.title || args.topic,
        content,
        description: frontmatter.description || '',
        tags: frontmatter.tags || [],
        wordCount
      }
    }
  })
  ```

- [ ] **Subtask 1.3:** Add environment variable to `.env.local`:
  ```bash
  OPENROUTER_API_KEY=sk-or-v1-your-api-key-here
  ```

- [ ] **Subtask 1.4:** Test action with sample topic:
  ```bash
  # In Convex dashboard, run:
  await ctx.runAction(internal.ai.generateContent, {
    topic: 'Top 5 AI tools for developers',
    sources: [{
      url: 'https://example.com',
      title: 'AI Dev Tools 2025',
      markdown: 'Sample content...'
    }]
  })
  # Verify: Returns object with title, content (1500+ words), description, tags
  ```

---

### **Task 2: Create Main Blog Generation Workflow (AC-1 to AC-9)**

- [ ] **Subtask 2.1:** Create `convex/mutations/blogs.ts` for blog CRUD:
  ```typescript
  import { mutation } from '../_generated/server'
  import { v } from 'convex/values'
  
  export const create = mutation({
    args: {
      userId: v.id('users'),
      topic: v.string()
    },
    returns: v.id('blogs'),
    handler: async (ctx, args) => {
      const blogId = await ctx.db.insert('blogs', {
        userId: args.userId,
        title: args.topic,  // Placeholder, will be updated
        slug: '',  // Generated after title finalized
        content: '',
        frontmatter: {},
        status: 'generating',
        seoScore: 0,
        sources: [],
        heroImageUrl: '',
        createdAt: Math.floor(Date.now() / 1000),
        updatedAt: Math.floor(Date.now() / 1000)
      })
      
      return blogId
    }
  })
  
  export const finalize = mutation({
    args: {
      blogId: v.id('blogs'),
      title: v.string(),
      content: v.string(),
      description: v.string(),
      tags: v.array(v.string()),
      sources: v.array(v.object({
        url: v.string(),
        title: v.string(),
        snippet: v.optional(v.string())
      })),
      heroImageUrl: v.string(),
      seoScore: v.number()
    },
    handler: async (ctx, args) => {
      // Generate slug from title
      const slug = args.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
      
      await ctx.db.patch(args.blogId, {
        title: args.title,
        slug,
        content: args.content,
        frontmatter: {
          title: args.title,
          description: args.description,
          tags: args.tags,
          image: args.heroImageUrl,
          seoScore: args.seoScore
        },
        status: 'draft',
        sources: args.sources,
        heroImageUrl: args.heroImageUrl,
        seoScore: args.seoScore,
        updatedAt: Math.floor(Date.now() / 1000)
      })
    }
  })
  ```

- [ ] **Subtask 2.2:** Create `convex/actions/ai/generateBlog.ts` (main orchestration):
  ```typescript
  import { action } from '../../_generated/server'
  import { v } from 'convex/values'
  import { internal } from '../../_generated/api'
  
  export const generateBlog = action({
    args: {
      blogId: v.id('blogs'),
      topic: v.string(),
      userId: v.id('users')
    },
    handler: async (ctx, args) => {
      try {
        // Step 1: Research sources (Story 4.3)
        const sources = await ctx.runAction(
          internal.ai.researchSources,
          { topic: args.topic, limit: 5 }
        )
        
        // Step 2: Generate content (Claude)
        const generated = await ctx.runAction(
          internal.ai.generateContent,
          { topic: args.topic, sources }
        )
        
        // Step 3: Generate hero image (Story 4.4)
        const imageUrl = await ctx.runAction(
          internal.ai.generateHeroImage,
          { topic: args.topic, title: generated.title }
        )
        
        // Step 4: Calculate SEO score (Story 4.5)
        const seoScore = await ctx.runAction(
          internal.ai.calculateSeoScore,
          {
            title: generated.title,
            description: generated.description,
            content: generated.content,
            tags: generated.tags
          }
        )
        
        // Step 5: Finalize blog record
        await ctx.runMutation(
          internal.blogs.finalize,
          {
            blogId: args.blogId,
            title: generated.title,
            content: generated.content,
            description: generated.description,
            tags: generated.tags,
            sources,
            heroImageUrl: imageUrl,
            seoScore
          }
        )
        
        return { success: true, blogId: args.blogId }
        
      } catch (error) {
        // Mark blog as failed
        await ctx.runMutation(
          internal.blogs.updateStatus,
          { blogId: args.blogId, status: 'failed' }
        )
        
        throw error
      }
    }
  })
  ```

- [ ] **Subtask 2.3:** Create `/generate` page UI (`src/routes/generate.tsx`):
  ```typescript
  import { useState } from 'react'
  import { useMutation } from 'convex/react'
  import { api } from '~/convex/_generated/api'
  import { Button } from '~/components/ui/button'
  import { Input } from '~/components/ui/input'
  import { useAuth } from '~/hooks/useAuth'
  import { useRouter } from '@tanstack/react-router'
  
  export default function GeneratePage() {
    const [topic, setTopic] = useState('')
    const [isGenerating, setIsGenerating] = useState(false)
    const router = useRouter()
    const { user } = useAuth()
    
    const createBlog = useMutation(api.blogs.create)
    const startGeneration = useMutation(api.ai.startGeneration)
    
    const handleGenerate = async () => {
      if (!topic.trim() || !user) return
      
      setIsGenerating(true)
      try {
        // Create placeholder blog record
        const blogId = await createBlog({
          userId: user._id,
          topic: topic.trim()
        })
        
        // Start async generation
        await startGeneration({ blogId, topic: topic.trim(), userId: user._id })
        
        // Redirect to drafts with success message
        router.navigate({ to: '/drafts' })
        toast.success('Blog generation started! Check drafts in ~3 minutes.')
        
      } catch (error) {
        toast.error('Generation failed. Please try again.')
      } finally {
        setIsGenerating(false)
      }
    }
    
    return (
      <div className="max-w-2xl mx-auto p-6">
        <h1 className="text-3xl font-bold mb-6">Generate Blog</h1>
        
        <div className="space-y-4">
          <div>
            <label htmlFor="topic" className="block text-sm font-medium mb-2">
              Blog Topic
            </label>
            <Input
              id="topic"
              type="text"
              placeholder="e.g., Top 10 AI tools for developers in 2026"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              disabled={isGenerating}
              className="w-full"
            />
            <p className="text-sm text-muted-foreground mt-1">
              Describe what you want the blog to be about. Be specific for better results.
            </p>
          </div>
          
          <Button
            onClick={handleGenerate}
            disabled={!topic.trim() || isGenerating}
            className="w-full"
          >
            {isGenerating ? 'Starting Generation...' : 'Generate Blog'}
          </Button>
          
          {isGenerating && (
            <p className="text-sm text-center text-muted-foreground">
              This will take about 3 minutes. You can navigate away and check drafts later.
            </p>
          )}
        </div>
      </div>
    )
  }
  ```

- [ ] **Subtask 2.4:** Create mutation to trigger async generation:
  ```typescript
  // convex/mutations/ai.ts
  import { mutation } from '../_generated/server'
  import { v } from 'convex/values'
  
  export const startGeneration = mutation({
    args: {
      blogId: v.id('blogs'),
      topic: v.string(),
      userId: v.id('users')
    },
    handler: async (ctx, args) => {
      // Schedule the action to run asynchronously
      await ctx.scheduler.runAfter(0, internal.ai.generateBlog, {
        blogId: args.blogId,
        topic: args.topic,
        userId: args.userId
      })
    }
  })
  ```

---

### **Task 3: Add Error Handling and User Feedback** (AC-10)

- [ ] **Subtask 3.1:** Add error logging to generation action:
  ```typescript
  // In convex/actions/ai/generateBlog.ts
  catch (error) {
    console.error('Blog generation failed:', {
      blogId: args.blogId,
      topic: args.topic,
      error: error.message,
      stack: error.stack
    })
    
    // Save error details to blog record for debugging
    await ctx.runMutation(
      internal.blogs.updateStatus,
      {
        blogId: args.blogId,
        status: 'failed',
        errorMessage: error.message
      }
    )
    
    throw error
  }
  ```

- [ ] **Subtask 3.2:** Update blogs schema to include error field:
  ```typescript
  // In convex/schema.ts
  blogs: defineTable({
    // ... existing fields
    errorMessage: v.optional(v.string()),  // For debugging failed generations
  })
  ```

- [ ] **Subtask 3.3:** Display error state in drafts list:
  ```typescript
  // In blog card component
  {blog.status === 'failed' && (
    <div className="bg-red-50 border border-red-200 p-3 rounded">
      <p className="text-red-800 font-medium">Generation Failed</p>
      {blog.errorMessage && (
        <p className="text-sm text-red-600 mt-1">{blog.errorMessage}</p>
      )}
      <Button
        variant="outline"
        size="sm"
        onClick={() => retryGeneration(blog._id)}
        className="mt-2"
      >
        Retry
      </Button>
    </div>
  )}
  ```

---

### **Task 4: Integration Testing**

- [ ] **Subtask 4.1:** Create test mutation for E2E generation test:
  ```typescript
  // convex/testing/generateTest.ts
  import { mutation } from '../_generated/server'
  import { internal } from '../_generated/api'
  
  export const testSingleGeneration = mutation({
    handler: async (ctx) => {
      const testUserId = 'test-user-123' as any  // Mock user
      
      // Create blog
      const blogId = await ctx.db.insert('blogs', {
        userId: testUserId,
        title: 'Test Blog',
        // ... other fields
        status: 'generating'
      })
      
      // Trigger generation
      await ctx.scheduler.runAfter(0, internal.ai.generateBlog, {
        blogId,
        topic: 'Test: AI tools for developers',
        userId: testUserId
      })
      
      return { blogId, message: 'Test generation started' }
    }
  })
  ```

- [ ] **Subtask 4.2:** Manual test checklist:
  - [ ] Submit topic "AI coding assistants 2026" → blog generated in <3 min
  - [ ] Check `sources` array has 3-5 entries with valid URLs
  - [ ] Word count is between 1500-2500
  - [ ] At least 3 inline citations [1], [2], [3] present
  - [ ] Hero image URL points to R2 bucket, image loads
  - [ ] SEO score is >= 75
  - [ ] Blog appears in /drafts with status "draft"
  - [ ] Test with invalid API key → user-friendly error shown
  - [ ] Test with rate limit → appropriate error message

---

## Technical Notes

### OpenRouter Cost Optimization
- **Input tokens:** ~500 (prompt) + 10,000 (source context) = ~10,500 tokens
- **Output tokens:** ~2,000 (1500 words ≈ 2000 tokens)
- **Total cost:** (10,500 × $0.25 + 2,000 × $1.25) / 1M = **$0.015 per blog**

### Content Quality Checks
The generated content must pass these quality gates:
1. **Citation check:** Regex `/\[\d+\]/g` finds at least 3 matches
2. **Word count:** Between 1500-2500 (validates completeness)
3. **Heading structure:** Has H1 (title) + multiple H2 sections
4. **Frontmatter:** Valid YAML with required fields

If any check fails, mark blog as `needsReview` and notify user.

### Performance Considerations
- **Sequential pipeline:** Each step waits for previous (unavoidable)
- **Timeout:** Set action timeout to 5 minutes (default 30s insufficient)
- **Retry logic:** Will be added in Story 4.8 (Error Handling)

### Dependencies
**This story depends on:**
- **Story 4.3 (Firecrawl):** `internal.ai.researchSources` action
- **Story 4.4 (Gemini):** `internal.ai.generateHeroImage` action
- **Story 4.5 (SEO Score):** `internal.ai.calculateSeoScore` action

**Implementation Order:**
1. Draft Stories 4.3, 4.4, 4.5 first (can be done in parallel)
2. Then implement Story 4.1 (this story) to integrate all components

---

## Definition of Done

- [ ] User can submit topic and trigger generation from /generate page
- [ ] Blog record created with status "generating", updated to "draft" on completion
- [ ] Generated blog contains 1500-2500 words with inline citations
- [ ] Hero image uploaded to R2, URL saved to blog record
- [ ] SEO score calculated and saved (value >= 75 for valid input)
- [ ] Blog appears in /drafts list after generation
- [ ] Generation completes in <3 minutes (measured via timestamps)
- [ ] Error states handled gracefully (invalid API key, timeout, etc.)
- [ ] Code reviewed and merged to main branch
- [ ] Manual testing completed (generate 3 different topics successfully)

---

## Story Points

**Estimate:** 5 points (Medium-Large)

**Reasoning:**
- Complex integration of 4 different APIs
- Requires careful error handling
- Sequential async operations need timeout management
- Testing requires mocking multiple external services

---

## Notes

**From Scrum Master (shak):**
- This is the "hero story" of Epic 4 - it proves the entire value proposition
- Test with real API keys before demoing to stakeholders
- If generation time exceeds 3 minutes consistently, consider optimizing source context length
- Claude Haiku 4.5 chosen for speed+cost balance; can upgrade to Sonnet if quality issues arise

**Next Story:** 4.2 (Batch Generation) builds on this foundation to enable parallel generation of 5-10 blogs.
