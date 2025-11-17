# Story 4.3: Firecrawl Source Research Integration

**Status:** drafted  
**Epic:** 4 - AI Content Generation Engine  
**Story ID:** 4.3  
**Depends On:** None (foundational)  
**Blocks:** 4.1 (Single Blog Generation)

---

## Story

**As a** blog generation system,  
**I want** to research 3-5 credible sources for a given topic using Firecrawl,  
**So that** generated blogs have factual accuracy and proper citations.

---

## Context

Firecrawl v2 provides a unified `/search` endpoint that returns both search results AND scraped content in a single API call. This eliminates the need for manual scraping and provides clean markdown content ready for LLM consumption.

**Key Benefits:**
- Built-in caching (24-hour default) reduces costs for similar topics
- Automatic content extraction (no HTML parsing needed)
- Credible source prioritization (.edu, .gov, established publications)
- Category filtering (research, github, pdf) for specialized content

**Technical Challenge:** Balancing source quantity (more sources = better context) vs. API costs ($0.02/search + $0.01/scrape per URL) and LLM token limits.

---

## Acceptance Criteria

| # | Criterion | Verification Method |
|---|-----------|---------------------|
| AC-1 | System can search for topic and return 3-5 web sources | Call `researchSources({ topic, limit: 5 })`, verify response has 3-5 items |
| AC-2 | Each source includes: url, title, markdown content, snippet | Check response schema matches Firecrawl v2 format |
| AC-3 | Sources are prioritized by relevance and credibility | Verify .edu/.gov domains ranked higher than generic blogs |
| AC-4 | System uses 24-hour caching to reduce duplicate search costs | Search same topic twice within 24h → 2nd call returns cached results |
| AC-5 | Markdown content is truncated to 2000 chars per source | Check `source.markdown.length <= 2000` after processing |
| AC-6 | System handles "no results found" gracefully | Search obscure topic → returns empty array, not error |
| AC-7 | Rate limit errors return user-friendly messages | Mock 429 response → check error message includes "Too many requests" |
| AC-8 | Search completes in <30 seconds | Measure API response time, verify < 30s |
| AC-9 | Invalid API key returns actionable error | Use invalid key → error says "Check your Firecrawl API key" |
| AC-10 | Source metadata includes favicon and site name | Check `source.siteName` and `source.favicon` populated |

---

## Tasks / Subtasks

### **Task 1: Install Firecrawl SDK and Configure API Key** (AC-9)

- [ ] **Subtask 1.1:** Install Firecrawl Node.js SDK:
  ```bash
  npm install @mendable/firecrawl-js
  ```

- [ ] **Subtask 1.2:** Add environment variable to `.env.local`:
  ```bash
  FIRECRAWL_API_KEY=fc-your-api-key-here
  ```
  
  Get API key from: https://firecrawl.dev

- [ ] **Subtask 1.3:** Verify API key in Convex environment:
  ```bash
  # In Convex dashboard → Settings → Environment Variables
  # Add: FIRECRAWL_API_KEY = fc-...
  ```

- [ ] **Subtask 1.4:** Test API connectivity:
  ```bash
  # In Convex dashboard, run test query:
  curl https://api.firecrawl.dev/v2/search \
    -H "Authorization: Bearer $FIRECRAWL_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{"query":"test","limit":1}'
  # Should return success response
  ```

---

### **Task 2: Create Firecrawl Source Research Action** (AC-1, AC-2, AC-3, AC-5)

- [ ] **Subtask 2.1:** Create `convex/actions/ai/researchSources.ts`:
  ```typescript
  import { action } from '../../_generated/server'
  import { v } from 'convex/values'
  
  // Source research using Firecrawl v2 Search API
  export const researchSources = action({
    args: {
      topic: v.string(),
      limit: v.optional(v.number()),  // Default 5
      categories: v.optional(v.array(v.string()))  // Optional: ['research', 'github', 'pdf']
    },
    returns: v.array(v.object({
      url: v.string(),
      title: v.string(),
      markdown: v.optional(v.string()),
      snippet: v.optional(v.string()),
      siteName: v.optional(v.string()),
      favicon: v.optional(v.string()),
      publishedDate: v.optional(v.string())
    })),
    handler: async (ctx, args) => {
      const apiKey = process.env.FIRECRAWL_API_KEY
      
      if (!apiKey) {
        throw new Error('FIRECRAWL_API_KEY not configured. Add it to environment variables.')
      }
      
      const limit = args.limit || 5
      
      try {
        // Make direct API call to Firecrawl v2 search endpoint
        const response = await fetch('https://api.firecrawl.dev/v2/search', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            query: args.topic,
            sources: ['web'],  // Focus on web sources (not news/images for research)
            limit: limit,
            ...(args.categories ? { categories: args.categories } : {}),
            scrapeOptions: {
              formats: ['markdown'],  // Get markdown content
              onlyMainContent: true,  // Strip nav/footer/ads
              maxAge: 86400000  // 24 hours cache (milliseconds)
            }
          })
        })
        
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}))
          
          // Handle specific error codes
          if (response.status === 401) {
            throw new Error('Invalid Firecrawl API key. Check your configuration.')
          } else if (response.status === 402) {
            throw new Error('Insufficient Firecrawl credits. Please upgrade your plan.')
          } else if (response.status === 429) {
            throw new Error('Rate limit exceeded. Too many requests. Please wait and try again.')
          } else if (response.status === 504) {
            throw new Error('Request timeout. Try a simpler query or fewer sources.')
          }
          
          throw new Error(`Firecrawl API error: ${errorData.error || response.statusText}`)
        }
        
        const result = await response.json()
        const webResults = result.data?.web || []
        
        // Transform and prioritize sources
        const sources = webResults.map((item: any) => {
          // Extract domain for credibility scoring
          const url = new URL(item.url)
          const domain = url.hostname
          
          // Truncate markdown to 2000 chars to prevent token overflow
          const markdown = item.markdown 
            ? item.markdown.substring(0, 2000)
            : (item.content || '').substring(0, 2000)
          
          return {
            url: item.url,
            title: item.title || domain,
            markdown,
            snippet: item.description || item.snippet || markdown.substring(0, 200),
            siteName: domain,
            favicon: item.favicon,
            publishedDate: item.publishedDate || item.date
          }
        })
        
        // Prioritize credible sources (.edu, .gov, established domains)
        const prioritizedSources = sources.sort((a: any, b: any) => {
          const aScore = getCredibilityScore(a.siteName)
          const bScore = getCredibilityScore(b.siteName)
          return bScore - aScore  // Higher score first
        })
        
        return prioritizedSources.slice(0, limit)
        
      } catch (error) {
        console.error('Firecrawl research failed:', {
          topic: args.topic,
          error: error instanceof Error ? error.message : String(error)
        })
        
        // Re-throw with context
        if (error instanceof Error) {
          throw error
        }
        throw new Error('Failed to research sources: ' + String(error))
      }
    }
  })
  
  // Helper function to score source credibility
  function getCredibilityScore(domain: string): number {
    // Academic and government sources (highest priority)
    if (domain.endsWith('.edu') || domain.endsWith('.gov')) return 100
    
    // Research institutions
    if (domain.includes('research') || domain.includes('institute')) return 90
    
    // Established tech/news sites
    const reputableSites = [
      'github.com', 'stackoverflow.com', 'medium.com',
      'techcrunch.com', 'wired.com', 'theverge.com',
      'nature.com', 'sciencedirect.com', 'ieee.org',
      'nytimes.com', 'bbc.com', 'reuters.com'
    ]
    if (reputableSites.some(site => domain.includes(site))) return 80
    
    // Documentation sites
    if (domain.includes('docs.') || domain.includes('documentation')) return 70
    
    // Default score for other domains
    return 50
  }
  ```

- [ ] **Subtask 2.2:** Create type definitions for better type safety:
  ```typescript
  // convex/types/sources.ts
  export interface Source {
    url: string
    title: string
    markdown?: string
    snippet?: string
    siteName?: string
    favicon?: string
    publishedDate?: string
  }
  ```

---

### **Task 3: Add Caching Strategy** (AC-4)

- [ ] **Subtask 3.1:** Document caching behavior in code comments:
  ```typescript
  // In researchSources action, add comment:
  /*
   * CACHING STRATEGY:
   * 
   * Firecrawl automatically caches search results for 24 hours (maxAge: 86400000ms).
   * This means:
   * 
   * 1. First search for "AI tools 2026" → Full API call ($0.02)
   * 2. Second search for "AI tools 2026" within 24h → Cached result (free)
   * 3. After 24h → Fresh search ($0.02)
   * 
   * Benefits:
   * - Reduces costs for batch generation of similar topics
   * - Faster response times (cached results return in <1s)
   * - No manual cache management needed
   * 
   * To force fresh results (e.g., for breaking news):
   * Set maxAge: 0 in scrapeOptions
   */
  ```

- [ ] **Subtask 3.2:** Add optional `forceFresh` parameter:
  ```typescript
  // Update action args:
  args: {
    topic: v.string(),
    limit: v.optional(v.number()),
    categories: v.optional(v.array(v.string())),
    forceFresh: v.optional(v.boolean())  // NEW: bypass cache if true
  }
  
  // In API call:
  scrapeOptions: {
    formats: ['markdown'],
    onlyMainContent: true,
    maxAge: args.forceFresh ? 0 : 86400000  // Force fresh or use 24h cache
  }
  ```

---

### **Task 4: Add Specialized Search Categories** (AC-3)

- [ ] **Subtask 4.1:** Create category-specific search helpers:
  ```typescript
  // In researchSources action, add helper function:
  
  // Specialized research for technical topics
  export const researchTechnicalSources = action({
    args: {
      topic: v.string(),
      limit: v.optional(v.number())
    },
    returns: v.array(v.object({
      url: v.string(),
      title: v.string(),
      markdown: v.optional(v.string()),
      snippet: v.optional(v.string()),
      siteName: v.optional(v.string()),
      favicon: v.optional(v.string())
    })),
    handler: async (ctx, args) => {
      // Use 'github' and 'research' categories for technical content
      return await ctx.runAction(internal.ai.researchSources, {
        topic: args.topic,
        limit: args.limit,
        categories: ['github', 'research']
      })
    }
  })
  ```

- [ ] **Subtask 4.2:** Document category use cases:
  ```typescript
  /*
   * FIRECRAWL CATEGORIES:
   * 
   * 'github': Search within GitHub repositories, code, issues, docs
   *   Use for: Programming tutorials, library documentation, code examples
   *   Example: "React hooks tutorial" → Returns GitHub repos/docs
   * 
   * 'research': Search academic/research websites (arXiv, Nature, IEEE, PubMed)
   *   Use for: Scientific topics, academic content, research papers
   *   Example: "machine learning algorithms" → Returns academic papers
   * 
   * 'pdf': Search for PDF documents
   *   Use for: Whitepapers, reports, official documentation
   *   Example: "cybersecurity best practices" → Returns PDF reports
   * 
   * Default (no category): General web search across all sources
   */
  ```

---

### **Task 5: Add Error Handling and Fallbacks** (AC-6, AC-7, AC-9)

- [ ] **Subtask 5.1:** Create error classification helper:
  ```typescript
  // Add to researchSources.ts
  
  interface FirecrawlError {
    statusCode: number
    message: string
    suggestion?: string
    retryable: boolean
  }
  
  function classifyFirecrawlError(
    statusCode: number,
    errorMessage: string
  ): FirecrawlError {
    switch (statusCode) {
      case 401:
        return {
          statusCode,
          message: 'Invalid Firecrawl API key',
          suggestion: 'Check your FIRECRAWL_API_KEY environment variable is correct.',
          retryable: false
        }
      
      case 402:
        return {
          statusCode,
          message: 'Insufficient Firecrawl credits',
          suggestion: 'Your account is out of credits. Please upgrade your plan at firecrawl.dev',
          retryable: false
        }
      
      case 429:
        return {
          statusCode,
          message: 'Rate limit exceeded',
          suggestion: 'Too many requests. Free tier: 5/min, Hobby: 50/min. Wait and retry.',
          retryable: true
        }
      
      case 504:
        return {
          statusCode,
          message: 'Request timeout',
          suggestion: 'Search took too long. Try a simpler query or reduce limit.',
          retryable: true
        }
      
      default:
        return {
          statusCode,
          message: errorMessage || 'Unknown error',
          retryable: statusCode >= 500
        }
    }
  }
  ```

- [ ] **Subtask 5.2:** Handle no results scenario:
  ```typescript
  // In handler, after API call:
  
  if (!webResults || webResults.length === 0) {
    console.warn('No sources found for topic:', args.topic)
    
    // Return empty array instead of throwing error
    // This allows blog generation to continue without sources
    return []
  }
  ```

- [ ] **Subtask 5.3:** Add timeout handling:
  ```typescript
  // Wrap fetch with timeout:
  
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 45000)  // 45 second timeout
  
  try {
    const response = await fetch('https://api.firecrawl.dev/v2/search', {
      method: 'POST',
      headers: { /* ... */ },
      body: JSON.stringify({ /* ... */ }),
      signal: controller.signal
    })
    
    clearTimeout(timeoutId)
    
    // ... rest of handler
  } catch (error) {
    clearTimeout(timeoutId)
    
    if (error.name === 'AbortError') {
      throw new Error('Request timeout. Firecrawl search took longer than 45 seconds.')
    }
    
    throw error
  }
  ```

---

### **Task 6: Add Rate Limit Tracking** (AC-7)

- [ ] **Subtask 6.1:** Create optional rate limit tracker table in schema:
  ```typescript
  // convex/schema.ts
  
  // Optional: Track API usage for debugging/monitoring
  apiUsage: defineTable({
    service: v.string(),  // 'firecrawl', 'openrouter', 'gemini'
    endpoint: v.string(),  // '/search', '/completions', '/generate'
    timestamp: v.number(),  // Unix timestamp
    statusCode: v.number(),
    costCents: v.number(),  // Cost in cents (e.g., 2 = $0.02)
    metadata: v.optional(v.object({
      topic: v.optional(v.string()),
      limit: v.optional(v.number()),
      cached: v.optional(v.boolean())
    }))
  }).index('by_service', ['service', 'timestamp'])
  ```

- [ ] **Subtask 6.2:** Log API usage in action:
  ```typescript
  // After successful API call:
  
  await ctx.runMutation(internal.tracking.logApiUsage, {
    service: 'firecrawl',
    endpoint: '/search',
    timestamp: Math.floor(Date.now() / 1000),
    statusCode: response.status,
    costCents: 2,  // $0.02 per search
    metadata: {
      topic: args.topic,
      limit: limit,
      cached: false  // Would need to check response headers for cache hit
    }
  })
  ```

---

### **Task 7: Create Testing Utilities** (AC-8, AC-10)

- [ ] **Subtask 7.1:** Create test action with sample topics:
  ```typescript
  // convex/testing/testFirecrawl.ts
  
  import { action } from '../_generated/server'
  import { internal } from '../_generated/api'
  
  export const testSourceResearch = action({
    handler: async (ctx) => {
      const testTopics = [
        'AI coding assistants 2026',
        'React Server Components tutorial',
        'climate change latest research',
        'obscure-nonexistent-topic-12345'  // Test no results
      ]
      
      const results: any[] = []
      
      for (const topic of testTopics) {
        const startTime = Date.now()
        
        try {
          const sources = await ctx.runAction(internal.ai.researchSources, {
            topic,
            limit: 5
          })
          
          const duration = Date.now() - startTime
          
          results.push({
            topic,
            success: true,
            sourceCount: sources.length,
            duration,
            samples: sources.slice(0, 2).map(s => ({
              title: s.title,
              siteName: s.siteName,
              hasMarkdown: !!s.markdown,
              markdownLength: s.markdown?.length || 0
            }))
          })
        } catch (error) {
          results.push({
            topic,
            success: false,
            error: error instanceof Error ? error.message : String(error),
            duration: Date.now() - startTime
          })
        }
      }
      
      return {
        testCount: testTopics.length,
        results,
        summary: {
          passed: results.filter(r => r.success).length,
          failed: results.filter(r => !r.success).length,
          avgDuration: results.reduce((sum, r) => sum + r.duration, 0) / results.length
        }
      }
    }
  })
  ```

- [ ] **Subtask 7.2:** Manual test checklist:
  - [ ] Search "AI tools for developers" → 5 sources returned
  - [ ] Check first source has `markdown` field with content
  - [ ] Check all sources have `url`, `title`, `siteName`
  - [ ] Verify .edu or .gov domain ranked higher if present
  - [ ] Search same topic twice → 2nd call completes faster (cached)
  - [ ] Search with invalid API key → clear error message
  - [ ] Search with `limit: 3` → exactly 3 sources returned
  - [ ] Check response time < 30 seconds

---

### **Task 8: Add Content Quality Filters** (AC-5)

- [ ] **Subtask 8.1:** Create content validation helper:
  ```typescript
  // Add to researchSources.ts
  
  function validateSourceContent(source: any): boolean {
    // Filter out low-quality sources
    
    // Must have meaningful content
    if (!source.markdown && !source.snippet) return false
    
    // Content too short (likely error page or placeholder)
    const content = source.markdown || source.snippet || ''
    if (content.length < 100) return false
    
    // Filter spam indicators
    const spamKeywords = ['casino', 'viagra', 'lottery', 'click here']
    const lowerContent = content.toLowerCase()
    if (spamKeywords.some(keyword => lowerContent.includes(keyword))) {
      return false
    }
    
    // Filter paywalled content (common indicators)
    if (content.includes('Subscribe to continue reading') ||
        content.includes('This content is for premium members')) {
      return false
    }
    
    return true
  }
  
  // Use in handler:
  const validSources = sources.filter(validateSourceContent)
  ```

- [ ] **Subtask 8.2:** Add source diversity check:
  ```typescript
  // Ensure sources are from different domains (no 3+ from same site)
  
  function diversifySources(sources: any[]): any[] {
    const domainCounts = new Map<string, number>()
    const diversified: any[] = []
    
    for (const source of sources) {
      const domain = source.siteName || new URL(source.url).hostname
      const count = domainCounts.get(domain) || 0
      
      // Max 2 sources per domain
      if (count < 2) {
        diversified.push(source)
        domainCounts.set(domain, count + 1)
      }
    }
    
    return diversified
  }
  
  // Use before returning:
  return diversifySources(prioritizedSources).slice(0, limit)
  ```

---

## Technical Notes

### Firecrawl v2 API Specifics

**Endpoint:** `https://api.firecrawl.dev/v2/search`

**Request Body:**
```json
{
  "query": "topic string",
  "sources": ["web", "news", "images"],
  "limit": 5,
  "categories": ["github", "research", "pdf"],  // Optional
  "scrapeOptions": {
    "formats": ["markdown"],
    "onlyMainContent": true,
    "maxAge": 86400000
  }
}
```

**Response Structure:**
```json
{
  "success": true,
  "data": {
    "web": [{
      "url": "https://...",
      "title": "Article Title",
      "description": "Meta description",
      "markdown": "# Full content...",
      "content": "Plain text version",
      "favicon": "https://...",
      "metadata": { /* og tags */ }
    }]
  }
}
```

### Cost Calculation

| Operation | Cost | Notes |
|-----------|------|-------|
| Search (10 results) | $0.02 | 2 credits |
| Scrape per URL | Free | Included with `scrapeOptions` in search |
| Cached result | $0.00 | Within 24h maxAge |

**Optimization:** Using `scrapeOptions` in search call avoids separate scrape API calls.

### Rate Limits (from docs)

| Plan | Requests/Min | Concurrent Browsers |
|------|--------------|---------------------|
| Free | 5 | 2 |
| Hobby | 50 | 5 |
| Standard | 250 | 50 |
| Growth | 2500 | 100 |

For MVP with batch generation (5 blogs), Hobby plan recommended (50 req/min sufficient).

### Token Optimization

**Problem:** 5 sources × 2000 chars = 10,000 chars = ~2,500 tokens  
**Solution:** Already implemented via `markdown.substring(0, 2000)` per source

This keeps total source context under 3,000 tokens, leaving ~7,000 tokens for OpenRouter prompt.

---

## Definition of Done

- [ ] Firecrawl SDK installed and API key configured
- [ ] `researchSources` action created and returns 3-5 sources for valid topics
- [ ] Each source includes required fields: url, title, markdown, snippet
- [ ] Source credibility scoring implemented (.edu/.gov prioritized)
- [ ] 24-hour caching enabled via maxAge parameter
- [ ] Empty results handled gracefully (returns empty array, not error)
- [ ] Rate limit and invalid key errors return user-friendly messages
- [ ] Content truncated to 2000 chars per source
- [ ] Test action created and manual tests passing
- [ ] Code reviewed and merged to main branch
- [ ] Story 4.1 can successfully call this action and receive valid sources

---

## Story Points

**Estimate:** 3 points (Medium)

**Reasoning:**
- Straightforward API integration (well-documented)
- Main complexity in error handling and content validation
- Credibility scoring adds moderate complexity
- No database operations (stateless action)

---

## Notes

**From Architecture Analysis:**
- Firecrawl chosen over Google Custom Search API for:
  1. Built-in content scraping (no separate HTML parsing)
  2. Automatic caching (reduces costs)
  3. Clean markdown output (LLM-ready)

**From Fireplexity Example:**
- Direct fetch to `/v2/search` more reliable than SDK for streaming use cases
- Error handling must be comprehensive (401, 402, 429, 504 all have different user actions)
- Content selection strategy: prioritize first 2000 chars (intro usually most relevant)

**Next Story:** 4.4 (Gemini Hero Image) - independent, can be implemented in parallel
