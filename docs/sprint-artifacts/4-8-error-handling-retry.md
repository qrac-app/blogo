# Story 4.8: Comprehensive Error Handling with Retry Logic

**Status:** drafted  
**Epic:** 4 - AI Content Generation Engine  
**Story ID:** 4.8  
**Depends On:** 4.1 (Single Blog Generation), 4.6 (Real-Time Progress UI)  
**Blocks:** None

---

## Story

**As a** user,  
**I want** clear error messages and automatic retry when blog generation fails,  
**So that** temporary issues don't cause complete failure and I understand what went wrong.

---

## Context

Blog generation involves 3 external APIs (Firecrawl, OpenRouter, Gemini), each with different failure modes: rate limits, quota exceeded, network timeouts, invalid API keys. Comprehensive error handling means:

1. **Classification:** Identify error type (retryable vs. permanent)
2. **Retry Logic:** Automatic exponential backoff for transient errors
3. **User Messaging:** Clear, actionable error descriptions
4. **Partial Progress:** Save completed phases even if later phases fail
5. **Graceful Degradation:** Use fallbacks when possible (e.g., placeholder images)

**Technical Challenge:** Distinguishing retryable errors from permanent failures, and ensuring retries don't cascade failures in batch generation.

---

## Acceptance Criteria

| # | Criterion | Verification Method |
|---|-----------|---------------------|
| AC-1 | Rate limit errors (429) trigger automatic retry | Mock 429 response, verify 3 retry attempts with backoff |
| AC-2 | Network timeouts trigger automatic retry | Simulate timeout, verify retry behavior |
| AC-3 | Invalid API key errors don't retry (permanent failure) | Mock 401 response, verify no retry, clear error message |
| AC-4 | Quota exceeded errors don't retry (permanent failure) | Mock 402 response, verify no retry, actionable message |
| AC-5 | Partial progress preserved on failure | Fail at image phase, verify content/sources saved |
| AC-6 | User sees phase where error occurred | Trigger failure, check UI shows "Failed in image generation" |
| AC-7 | Error messages are user-friendly (no stack traces) | Check error message: "Gemini image generation failed. Check API key." |
| AC-8 | User can manually retry failed blog generation | Click retry button, verify generation restarts from failed phase |
| AC-9 | Exponential backoff delays: 2s, 4s, 8s, 16s, 32s | Log retry timestamps, verify delay doubles each time |
| AC-10 | Email notification sent for critical failures (optional) | Trigger permanent failure, check email queued |

---

## Tasks / Subtasks

### **Task 1: Create Error Classification System** (AC-1 to AC-4)

- [ ] **Subtask 1.1:** Create error types module:
  ```typescript
  // convex/lib/errors.ts
  
  export type ErrorType =
    | 'rate_limit'      // 429 - Retryable
    | 'timeout'         // Network timeout - Retryable
    | 'server_error'    // 5xx - Retryable
    | 'invalid_key'     // 401 - Permanent
    | 'quota_exceeded'  // 402 - Permanent
    | 'invalid_input'   // 400 - Permanent
    | 'not_found'       // 404 - Permanent
    | 'unknown'         // Unknown - Check manually
  
  export interface ClassifiedError {
    type: ErrorType
    message: string
    userMessage: string  // User-friendly version
    retryable: boolean
    suggestedAction?: string
    phase?: string  // Where error occurred
  }
  
  export function classifyError(error: any, phase: string): ClassifiedError {
    const errorMessage = error.message || String(error)
    const statusCode = error.status || error.statusCode
    
    // Rate limit errors (retryable)
    if (statusCode === 429 || errorMessage.includes('rate limit')) {
      return {
        type: 'rate_limit',
        message: errorMessage,
        userMessage: 'Too many requests. Retrying automatically...',
        retryable: true,
        suggestedAction: 'Wait a moment. The system will retry automatically.',
        phase
      }
    }
    
    // Timeout errors (retryable)
    if (
      statusCode === 504 ||
      errorMessage.includes('timeout') ||
      errorMessage.includes('ETIMEDOUT')
    ) {
      return {
        type: 'timeout',
        message: errorMessage,
        userMessage: 'Request timed out. Retrying automatically...',
        retryable: true,
        suggestedAction: 'If this persists, try simplifying your topic.',
        phase
      }
    }
    
    // Server errors (retryable)
    if (statusCode >= 500 && statusCode < 600) {
      return {
        type: 'server_error',
        message: errorMessage,
        userMessage: 'Service temporarily unavailable. Retrying...',
        retryable: true,
        suggestedAction: 'If this persists, the API may be down. Try again later.',
        phase
      }
    }
    
    // Invalid API key (permanent)
    if (
      statusCode === 401 ||
      errorMessage.includes('API key') ||
      errorMessage.includes('unauthorized')
    ) {
      return {
        type: 'invalid_key',
        message: errorMessage,
        userMessage: 'Invalid API key. Please check your configuration.',
        retryable: false,
        suggestedAction: 'Contact support or check your API key settings.',
        phase
      }
    }
    
    // Quota exceeded (permanent)
    if (
      statusCode === 402 ||
      errorMessage.includes('quota') ||
      errorMessage.includes('insufficient credits')
    ) {
      return {
        type: 'quota_exceeded',
        message: errorMessage,
        userMessage: 'API quota exceeded. Please upgrade your plan.',
        retryable: false,
        suggestedAction: 'Upgrade your Firecrawl/OpenRouter/Gemini plan to continue.',
        phase
      }
    }
    
    // Invalid input (permanent)
    if (statusCode === 400 || errorMessage.includes('invalid') || errorMessage.includes('malformed')) {
      return {
        type: 'invalid_input',
        message: errorMessage,
        userMessage: 'Invalid input provided.',
        retryable: false,
        suggestedAction: 'Check your topic and try again.',
        phase
      }
    }
    
    // Not found (permanent)
    if (statusCode === 404) {
      return {
        type: 'not_found',
        message: errorMessage,
        userMessage: 'Resource not found.',
        retryable: false,
        phase
      }
    }
    
    // Unknown error (manual check)
    return {
      type: 'unknown',
      message: errorMessage,
      userMessage: 'An unexpected error occurred.',
      retryable: false,
      suggestedAction: 'Please try again. If this persists, contact support.',
      phase
    }
  }
  ```

- [ ] **Subtask 1.2:** Add service-specific error mappers:
  ```typescript
  // Add to errors.ts
  
  export function mapFirecrawlError(error: any): ClassifiedError {
    const classified = classifyError(error, 'research')
    
    // Firecrawl-specific messages
    if (classified.type === 'quota_exceeded') {
      classified.userMessage = 'Firecrawl credits exhausted. Upgrade at firecrawl.dev'
    } else if (classified.type === 'rate_limit') {
      classified.userMessage = 'Firecrawl rate limit reached. Free: 5/min, Hobby: 50/min.'
    }
    
    return classified
  }
  
  export function mapOpenRouterError(error: any): ClassifiedError {
    const classified = classifyError(error, 'content')
    
    if (classified.type === 'quota_exceeded') {
      classified.userMessage = 'OpenRouter credits exhausted. Add credits at openrouter.ai'
    }
    
    return classified
  }
  
  export function mapGeminiError(error: any): ClassifiedError {
    const classified = classifyError(error, 'image')
    
    if (errorMessage.includes('safety')) {
      return {
        type: 'invalid_input',
        message: error.message,
        userMessage: 'Image generation blocked by safety filters.',
        retryable: false,
        suggestedAction: 'Try a different topic or use placeholder image.',
        phase: 'image'
      }
    }
    
    return classified
  }
  ```

---

### **Task 2: Implement Exponential Backoff Retry** (AC-9)

- [ ] **Subtask 2.1:** Create retry wrapper utility:
  ```typescript
  // convex/lib/retry.ts
  
  export interface RetryOptions {
    maxAttempts: number
    initialDelayMs: number
    maxDelayMs: number
    backoffMultiplier: number
  }
  
  const DEFAULT_RETRY_OPTIONS: RetryOptions = {
    maxAttempts: 5,
    initialDelayMs: 2000,  // 2 seconds
    maxDelayMs: 32000,     // 32 seconds
    backoffMultiplier: 2   // Double each time
  }
  
  export async function withRetry<T>(
    fn: () => Promise<T>,
    options: Partial<RetryOptions> = {},
    shouldRetry: (error: any) => boolean = (error) => {
      const classified = classifyError(error, 'unknown')
      return classified.retryable
    }
  ): Promise<T> {
    const opts = { ...DEFAULT_RETRY_OPTIONS, ...options }
    
    let lastError: any
    
    for (let attempt = 1; attempt <= opts.maxAttempts; attempt++) {
      try {
        return await fn()
      } catch (error) {
        lastError = error
        
        // Check if we should retry
        if (!shouldRetry(error) || attempt === opts.maxAttempts) {
          throw error
        }
        
        // Calculate delay with exponential backoff
        const delay = Math.min(
          opts.initialDelayMs * Math.pow(opts.backoffMultiplier, attempt - 1),
          opts.maxDelayMs
        )
        
        console.log(`Attempt ${attempt} failed. Retrying in ${delay}ms...`, {
          error: error.message
        })
        
        // Wait before retry
        await new Promise(resolve => setTimeout(resolve, delay))
      }
    }
    
    throw lastError
  }
  ```

- [ ] **Subtask 2.2:** Apply retry wrapper to API calls:
  ```typescript
  // Update convex/actions/ai/researchSources.ts
  
  import { withRetry } from '../../lib/retry'
  import { mapFirecrawlError } from '../../lib/errors'
  
  export const researchSources = action({
    handler: async (ctx, args) => {
      return await withRetry(
        async () => {
          const response = await fetch('https://api.firecrawl.dev/v2/search', {
            method: 'POST',
            headers: { /* ... */ },
            body: JSON.stringify({ /* ... */ })
          })
          
          if (!response.ok) {
            const error = await response.json()
            throw { status: response.status, message: error.message }
          }
          
          return await response.json()
        },
        { maxAttempts: 3 },  // Firecrawl: 3 attempts (2s, 4s, 8s)
        (error) => {
          const classified = mapFirecrawlError(error)
          return classified.retryable
        }
      )
    }
  })
  ```

---

### **Task 3: Preserve Partial Progress on Failure** (AC-5)

- [ ] **Subtask 3.1:** Save intermediate results:
  ```typescript
  // Update convex/actions/ai/generateBlog.ts
  
  export const generateBlog = action({
    handler: async (ctx, args) => {
      let sources: any[] = []
      let content: any = null
      let imageUrl: string = ''
      let seoScore: any = null
      
      try {
        // Phase 1: Research (save result)
        sources = await ctx.runAction(internal.ai.researchSources, { /* ... */ })
        
        await ctx.runMutation(internal.blogs.updatePartial, {
          blogId: args.blogId,
          sources  // Save sources even if next phase fails
        })
        
        // Phase 2: Content (save result)
        content = await ctx.runAction(internal.ai.generateContent, { /* ... */ })
        
        await ctx.runMutation(internal.blogs.updatePartial, {
          blogId: args.blogId,
          title: content.title,
          markdown: content.markdown,
          description: content.description,
          tags: content.tags
        })
        
        // Phase 3: Image (fallback on failure)
        try {
          imageUrl = await ctx.runAction(internal.ai.generateHeroImage, { /* ... */ })
        } catch (error) {
          const classified = mapGeminiError(error)
          console.warn('Image generation failed, using fallback:', classified.userMessage)
          imageUrl = getFallbackImageUrl()
        }
        
        await ctx.runMutation(internal.blogs.updatePartial, {
          blogId: args.blogId,
          heroImageUrl: imageUrl
        })
        
        // Phase 4: SEO Score (optional, don't fail if it errors)
        try {
          seoScore = await ctx.runAction(internal.ai.calculateSeoScore, { /* ... */ })
          
          await ctx.runMutation(internal.blogs.updatePartial, {
            blogId: args.blogId,
            seoScore: seoScore.score,
            seoFeedback: seoScore.feedback
          })
        } catch (error) {
          console.warn('SEO scoring failed, skipping:', error.message)
        }
        
        // Mark complete
        await ctx.runMutation(internal.blogs.update, {
          blogId: args.blogId,
          status: 'draft'
        })
        
        return { success: true }
        
      } catch (error) {
        // Classify error
        const classified = classifyError(error, 'generation')
        
        // Mark as failed with detailed error
        await ctx.runMutation(internal.progress.markProgressFailed, {
          blogId: args.blogId,
          error: classified.userMessage,
          phase: classified.phase || 'unknown',
          retryable: classified.retryable
        })
        
        await ctx.runMutation(internal.blogs.update, {
          blogId: args.blogId,
          status: 'failed',
          errorMessage: classified.userMessage
        })
        
        throw error
      }
    }
  })
  ```

---

### **Task 4: Add Manual Retry Functionality** (AC-8)

- [ ] **Subtask 4.1:** Create retry mutation:
  ```typescript
  // convex/mutations/blogs.ts
  
  export const retryGeneration = mutation({
    args: {
      blogId: v.id('blogs')
    },
    handler: async (ctx, args) => {
      const blog = await ctx.db.get(args.blogId)
      
      if (!blog) {
        throw new Error('Blog not found')
      }
      
      // Reset status to allow retry
      await ctx.db.patch(args.blogId, {
        status: 'generating'
      })
      
      // Clear error state in progress
      const progress = await ctx.db
        .query('generationProgress')
        .withIndex('by_blogId', q => q.eq('blogId', args.blogId))
        .first()
      
      if (progress) {
        await ctx.db.patch(progress._id, {
          status: 'pending',
          error: undefined,
          logs: [
            ...progress.logs,
            {
              timestamp: Date.now(),
              message: '🔄 Retrying generation...',
              level: 'info'
            }
          ]
        })
      }
      
      // Trigger new generation workflow
      return await ctx.runAction(internal.ai.generateBlog, {
        blogId: args.blogId,
        topic: blog.topic || blog.title,
        userId: blog.userId
      })
    }
  })
  ```

- [ ] **Subtask 4.2:** Add retry button to UI:
  ```typescript
  // Update src/components/generation/ProgressTracker.tsx
  
  {progress.error && (
    <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded">
      <div className="flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
        <div className="flex-1">
          <p className="text-sm text-red-800 font-medium">
            Failed in {progress.error.phase} phase
          </p>
          <p className="text-sm text-red-600 mt-1">
            {progress.error.message}
          </p>
          {progress.error.suggestedAction && (
            <p className="text-sm text-red-600 mt-1 italic">
              💡 {progress.error.suggestedAction}
            </p>
          )}
        </div>
      </div>
      
      {progress.error.retryable && (
        <Button
          size="sm"
          variant="outline"
          className="mt-3"
          onClick={async () => {
            await retryMutation({ blogId: progress.blogId })
            toast.success('Retrying generation...')
          }}
        >
          <RotateCw className="w-4 h-4 mr-2" />
          Retry Generation
        </Button>
      )}
    </div>
  )}
  ```

---

### **Task 5: Add Email Notifications for Critical Failures** (AC-10, optional)

- [ ] **Subtask 5.1:** Create email notification action:
  ```typescript
  // convex/actions/notifications/emailAlerts.ts
  
  import { action } from '../../_generated/server'
  import { v } from 'convex/values'
  
  export const sendFailureAlert = action({
    args: {
      userId: v.id('users'),
      blogId: v.id('blogs'),
      error: v.string(),
      phase: v.string()
    },
    handler: async (ctx, args) => {
      const user = await ctx.runQuery(internal.users.get, {
        userId: args.userId
      })
      
      if (!user?.email) return
      
      // Queue email (using Resend, SendGrid, or similar)
      await ctx.runMutation(internal.emails.queue, {
        to: user.email,
        subject: 'Blog Generation Failed',
        template: 'generation-failed',
        data: {
          userName: user.name,
          blogId: args.blogId,
          errorMessage: args.error,
          phase: args.phase,
          retryUrl: `${process.env.APP_URL}/generate/retry/${args.blogId}`
        }
      })
    }
  })
  ```

- [ ] **Subtask 5.2:** Trigger email on permanent failures:
  ```typescript
  // In generateBlog catch block:
  
  catch (error) {
    const classified = classifyError(error, 'generation')
    
    // Send email for permanent failures
    if (!classified.retryable) {
      await ctx.runAction(internal.notifications.sendFailureAlert, {
        userId: args.userId,
        blogId: args.blogId,
        error: classified.userMessage,
        phase: classified.phase || 'unknown'
      })
    }
    
    throw error
  }
  ```

---

## Technical Notes

### Error Handling Philosophy

**1. Fail Fast, Retry Smart:**
- Permanent errors (401, 402, 400) → Fail immediately, no retry
- Transient errors (429, 504, 5xx) → Retry with backoff

**2. User-First Messaging:**
- Never show stack traces or technical jargon
- Always provide suggested action
- Distinguish between "retry automatically" vs. "action required"

**3. Graceful Degradation:**
- Image generation fails → Use placeholder
- SEO scoring fails → Skip, don't block blog save
- Sources fail → Generate without sources (though quality lower)

### Exponential Backoff Schedule

| Attempt | Delay | Cumulative Time |
|---------|-------|----------------|
| 1 | 0s | 0s |
| 2 | 2s | 2s |
| 3 | 4s | 6s |
| 4 | 8s | 14s |
| 5 | 16s | 30s |
| 6 | 32s | 62s |

**Max 5 attempts = ~62 seconds total retry time**

### Error Rate Monitoring

For production, track error rates:
```typescript
// Log to analytics/monitoring
await ctx.runMutation(internal.analytics.logError, {
  service: 'firecrawl',
  errorType: classified.type,
  retried: classified.retryable,
  timestamp: Date.now()
})
```

Can trigger alerts if error rate exceeds threshold (e.g., >10% failures in 5 minutes)

---

## Definition of Done

- [ ] Error classification system created with all error types
- [ ] Service-specific error mappers (Firecrawl, OpenRouter, Gemini)
- [ ] Exponential backoff retry utility implemented
- [ ] Retry logic applied to all external API calls
- [ ] Partial progress preservation implemented
- [ ] Manual retry mutation and UI button created
- [ ] User-friendly error messages tested (no stack traces)
- [ ] Error states display suggested actions
- [ ] Email notifications queued for permanent failures (optional)
- [ ] Retry delays validated (2s, 4s, 8s, 16s, 32s)
- [ ] Code reviewed and merged to main branch

---

## Story Points

**Estimate:** 5 points (Large)

**Reasoning:**
- Complex error classification logic
- Multiple service integrations to update
- Retry logic requires careful testing
- Partial progress preservation adds complexity
- Email notifications optional but recommended

---

## Notes

**From Architecture:** Error handling is often underestimated but critical for production reliability. Users forgive slow systems but not unclear errors.

**Testing Strategy:**
- Mock API responses (429, 401, 402, 504) to test each error path
- Simulate network failures (disconnect mid-request)
- Test retry limits (verify stops after 5 attempts)
- Verify no infinite retry loops

**Next Story:** 4.7 (Trending Topics) is a feature enhancement, not critical path
