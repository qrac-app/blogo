# Story 4.7: Trending Topic Suggestions

**Status:** drafted  
**Epic:** 4 - AI Content Generation Engine  
**Story ID:** 4.7  
**Depends On:** 4.3 (Firecrawl Integration)  
**Blocks:** None

---

## Story

**As a** user,  
**I want** to see trending topic suggestions when I start blog generation,  
**So that** I can create timely, relevant content that's currently popular.

---

## Context

Firecrawl's search API can discover trending topics by analyzing recent web content. We use this to suggest 10-15 currently popular topics filtered by blog category (tech, business, AI, design). Suggestions are cached for 24 hours to reduce API costs.

**Key Benefits:**
- **Timeliness:** Topics reflect current trends (updated daily)
- **Category-Specific:** Filter by user's blog focus (tech vs. business)
- **Cost-Effective:** 24-hour cache means $0.02/day for trending data
- **User Engagement:** Reduces "blank page" problem, inspires content ideas

**Technical Challenge:** Extracting trending topics from search results and filtering out low-quality or overly specific trends.

---

## Acceptance Criteria

| # | Criterion | Verification Method |
|---|-----------|---------------------|
| AC-1 | UI displays 10-15 trending topic suggestions on /generate page | Load /generate, verify suggestions displayed |
| AC-2 | Suggestions filtered by category (tech, business, AI, design) | Select category filter, verify suggestions update |
| AC-3 | Clicking suggestion auto-fills topic input | Click suggestion, verify input populated |
| AC-4 | Suggestions update daily (24-hour cache) | Check same time next day, verify new suggestions |
| AC-5 | Suggestions load in <2 seconds | Measure query response time |
| AC-6 | Empty state when no trends found (graceful fallback) | Mock empty response, verify fallback UI |
| AC-7 | Suggestions show topic + brief description | Check each suggestion has title and 1-sentence description |
| AC-8 | Manual refresh button to force new suggestions | Click refresh, verify bypasses cache |
| AC-9 | Suggestions persist across page navigation | Navigate to /drafts and back, verify suggestions still visible |
| AC-10 | Mobile-friendly suggestion cards (scrollable horizontal) | Test on mobile viewport, verify horizontal scroll works |

---

## Tasks / Subtasks

### **Task 1: Create Trending Topics Discovery Action** (AC-1, AC-2, AC-4)

- [ ] **Subtask 1.1:** Create Firecrawl trending search action:
  ```typescript
  // convex/actions/ai/discoverTrends.ts
  
  import { action } from '../../_generated/server'
  import { v } from 'convex/values'
  
  export const discoverTrendingTopics = action({
    args: {
      category: v.optional(v.union(
        v.literal('tech'),
        v.literal('business'),
        v.literal('ai'),
        v.literal('design'),
        v.literal('general')
      ))
    },
    returns: v.array(v.object({
      topic: v.string(),
      description: v.string(),
      category: v.string(),
      trendScore: v.number()  // 0-100
    })),
    handler: async (ctx, args) => {
      const apiKey = process.env.FIRECRAWL_API_KEY
      
      if (!apiKey) {
        throw new Error('FIRECRAWL_API_KEY not configured')
      }
      
      // Construct category-specific query
      const query = constructTrendingQuery(args.category || 'general')
      
      try {
        // Search with Firecrawl to find trending topics
        const response = await fetch('https://api.firecrawl.dev/v2/search', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            query,
            sources: ['web'],
            limit: 20,  // Get 20 results to filter down to 10-15
            scrapeOptions: {
              formats: ['markdown'],
              onlyMainContent: true,
              maxAge: 86400000  // 24-hour cache
            }
          })
        })
        
        if (!response.ok) {
          throw new Error(`Firecrawl API error: ${response.status}`)
        }
        
        const result = await response.json()
        const webResults = result.data?.web || []
        
        // Extract trending topics from titles and descriptions
        const topics = extractTrendingTopics(webResults, args.category || 'general')
        
        // Filter and rank
        const rankedTopics = topics
          .filter(t => t.trendScore > 50)  // Only high-quality trends
          .sort((a, b) => b.trendScore - a.trendScore)
          .slice(0, 15)  // Top 15 topics
        
        return rankedTopics
        
      } catch (error) {
        console.error('Trending topics discovery failed:', error)
        
        // Return fallback topics if API fails
        return getFallbackTopics(args.category || 'general')
      }
    }
  })
  
  // Construct search query for trending content
  function constructTrendingQuery(category: string): string {
    const baseQueries: Record<string, string> = {
      tech: 'trending technology news tools frameworks 2026',
      business: 'trending business strategies growth marketing 2026',
      ai: 'trending AI tools artificial intelligence machine learning 2026',
      design: 'trending design UI UX web design 2026',
      general: 'trending topics news 2026'
    }
    
    return baseQueries[category] || baseQueries.general
  }
  
  // Extract topics from search results
  function extractTrendingTopics(
    results: any[],
    category: string
  ): Array<{ topic: string; description: string; category: string; trendScore: number }> {
    const topics = []
    
    for (const result of results) {
      // Extract topic from title (remove common prefixes)
      let topic = result.title
        .replace(/^(Top \d+|Best|Latest|New|Trending)\s+/i, '')
        .replace(/\s+(in \d{4}|for \d{4}|2026|2025)$/i, '')
        .trim()
      
      // Skip if too short or too long
      if (topic.length < 10 || topic.length > 80) continue
      
      // Create description from snippet
      const description = result.description || result.snippet || ''
      const shortDescription = description.substring(0, 100) + '...'
      
      // Calculate trend score based on recency and credibility
      const trendScore = calculateTrendScore(result, category)
      
      topics.push({
        topic,
        description: shortDescription,
        category,
        trendScore
      })
    }
    
    return topics
  }
  
  // Score trends by recency and relevance
  function calculateTrendScore(result: any, category: string): number {
    let score = 50  // Base score
    
    // Recent content (published date if available)
    if (result.publishedDate) {
      const daysSincePublished = (Date.now() - new Date(result.publishedDate).getTime()) / (1000 * 60 * 60 * 24)
      if (daysSincePublished < 7) score += 30
      else if (daysSincePublished < 30) score += 15
    }
    
    // Credible source
    const domain = new URL(result.url).hostname
    if (domain.includes('techcrunch') || domain.includes('wired') || domain.includes('theverge')) {
      score += 20
    }
    
    // Category relevance (check if category keywords in title/description)
    const text = (result.title + ' ' + result.description).toLowerCase()
    const categoryKeywords = {
      tech: ['technology', 'developer', 'coding', 'software'],
      business: ['business', 'startup', 'marketing', 'growth'],
      ai: ['ai', 'artificial intelligence', 'machine learning', 'llm'],
      design: ['design', 'ui', 'ux', 'interface']
    }
    
    const keywords = categoryKeywords[category] || []
    const matches = keywords.filter(kw => text.includes(kw)).length
    score += matches * 5
    
    return Math.min(100, score)
  }
  
  // Fallback topics when API fails
  function getFallbackTopics(category: string): any[] {
    const fallbacks: Record<string, any[]> = {
      tech: [
        { topic: 'AI Coding Assistants Comparison', description: 'Compare top AI coding tools like GitHub Copilot, Claude Code, and Cursor.', category: 'tech', trendScore: 80 },
        { topic: 'React Server Components Tutorial', description: 'Learn how to use React Server Components in Next.js 15.', category: 'tech', trendScore: 75 },
        { topic: 'WebAssembly for Beginners', description: 'Introduction to WebAssembly and how it improves web performance.', category: 'tech', trendScore: 70 }
      ],
      business: [
        { topic: 'SaaS Growth Strategies 2026', description: 'Proven strategies for scaling SaaS startups in 2026.', category: 'business', trendScore: 80 },
        { topic: 'Product-Led Growth Framework', description: 'How to implement PLG to accelerate customer acquisition.', category: 'business', trendScore: 75 }
      ],
      ai: [
        { topic: 'Large Language Models Guide', description: 'Understanding LLMs like GPT-4, Claude, and Gemini.', category: 'ai', trendScore: 85 },
        { topic: 'AI Agents for Business Automation', description: 'How to use AI agents to automate business workflows.', category: 'ai', trendScore: 80 }
      ],
      design: [
        { topic: 'Modern UI Design Trends 2026', description: 'Latest trends in UI/UX design for web and mobile apps.', category: 'design', trendScore: 75 },
        { topic: 'Design Systems Best Practices', description: 'Building scalable design systems for growing teams.', category: 'design', trendScore: 70 }
      ],
      general: [
        { topic: 'Remote Work Productivity Tips', description: 'Proven strategies to stay productive working remotely.', category: 'general', trendScore: 70 },
        { topic: 'Digital Marketing Trends 2026', description: 'Key digital marketing trends shaping 2026.', category: 'general', trendScore: 65 }
      ]
    }
    
    return fallbacks[category] || fallbacks.general
  }
  ```

---

### **Task 2: Create Trending Topics Query with Cache** (AC-4, AC-5)

- [ ] **Subtask 2.1:** Add trending topics cache table to schema:
  ```typescript
  // convex/schema.ts
  
  trendingTopics: defineTable({
    category: v.string(),
    topics: v.array(v.object({
      topic: v.string(),
      description: v.string(),
      category: v.string(),
      trendScore: v.number()
    })),
    cachedAt: v.number(),  // Unix timestamp
    expiresAt: v.number()  // Unix timestamp (cachedAt + 24 hours)
  }).index('by_category', ['category'])
  ```

- [ ] **Subtask 2.2:** Create cached query:
  ```typescript
  // convex/queries/trends.ts
  
  import { query } from '../_generated/server'
  import { v } from 'convex/values'
  
  export const getTrendingTopics = query({
    args: {
      category: v.optional(v.string()),
      forceRefresh: v.optional(v.boolean())  // Bypass cache
    },
    handler: async (ctx, args) => {
      const category = args.category || 'general'
      
      // Check cache first (unless force refresh)
      if (!args.forceRefresh) {
        const cached = await ctx.db
          .query('trendingTopics')
          .withIndex('by_category', q => q.eq('category', category))
          .first()
        
        // Return cached if still valid
        if (cached && cached.expiresAt > Date.now()) {
          return {
            topics: cached.topics,
            cached: true,
            lastUpdated: cached.cachedAt
          }
        }
      }
      
      // Trigger action to fetch new trends
      // (In practice, this would be called via a mutation to trigger action)
      // Return empty for now if no cache
      return {
        topics: [],
        cached: false,
        lastUpdated: null
      }
    }
  })
  ```

- [ ] **Subtask 2.3:** Create mutation to refresh trends:
  ```typescript
  // convex/mutations/trends.ts
  
  export const refreshTrendingTopics = mutation({
    args: {
      category: v.string()
    },
    handler: async (ctx, args) => {
      // Trigger action to fetch new trends
      const topics = await ctx.runAction(internal.ai.discoverTrendingTopics, {
        category: args.category
      })
      
      // Update cache
      const existing = await ctx.db
        .query('trendingTopics')
        .withIndex('by_category', q => q.eq('category', args.category))
        .first()
      
      const now = Date.now()
      const data = {
        category: args.category,
        topics,
        cachedAt: now,
        expiresAt: now + (24 * 60 * 60 * 1000)  // 24 hours
      }
      
      if (existing) {
        await ctx.db.patch(existing._id, data)
      } else {
        await ctx.db.insert('trendingTopics', data)
      }
      
      return topics
    }
  })
  ```

---

### **Task 3: Create Trending Topics UI Component** (AC-1, AC-3, AC-6, AC-7, AC-8)

- [ ] **Subtask 3.1:** Add trending topics section to /generate page:
  ```typescript
  // src/routes/generate.tsx (update existing)
  
  import { useQuery, useMutation } from 'convex/react'
  import { api } from '~/convex/_generated/api'
  
  export default function GeneratePage() {
    const [category, setCategory] = useState('tech')
    const [topic, setTopic] = useState('')
    
    // Query trending topics (reactive)
    const trendingData = useQuery(api.trends.getTrendingTopics, {
      category
    })
    
    const refreshTrends = useMutation(api.trends.refreshTrendingTopics)
    
    const handleRefresh = async () => {
      await refreshTrends({ category })
      toast.success('Suggestions refreshed!')
    }
    
    return (
      <div className="max-w-6xl mx-auto p-6">
        <h1 className="text-3xl font-bold mb-6">Generate Blog</h1>
        
        {/* Trending Topics Section */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Trending Topics</CardTitle>
                <CardDescription>
                  Popular topics updated daily
                  {trendingData?.lastUpdated && (
                    <span className="ml-2 text-xs">
                      (last updated: {new Date(trendingData.lastUpdated).toLocaleDateString()})
                    </span>
                  )}
                </CardDescription>
              </div>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={handleRefresh}
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Refresh
              </Button>
            </div>
          </CardHeader>
          
          <CardContent>
            {/* Category Filter */}
            <div className="flex gap-2 mb-4 overflow-x-auto">
              {['tech', 'business', 'ai', 'design', 'general'].map(cat => (
                <Button
                  key={cat}
                  variant={category === cat ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setCategory(cat)}
                >
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </Button>
              ))}
            </div>
            
            {/* Trending Topic Cards */}
            {trendingData?.topics && trendingData.topics.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {trendingData.topics.map((trend: any, i: number) => (
                  <Card
                    key={i}
                    className="cursor-pointer hover:border-primary transition-colors"
                    onClick={() => {
                      setTopic(trend.topic)
                      toast.success('Topic selected!')
                    }}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start gap-2">
                        <TrendingUp className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm line-clamp-2">
                            {trend.topic}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                            {trend.description}
                          </p>
                          <Badge variant="secondary" className="mt-2 text-xs">
                            Score: {trend.trendScore}
                          </Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <TrendingUp className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>No trending topics found. Try a different category.</p>
              </div>
            )}
          </CardContent>
        </Card>
        
        {/* Existing topic input */}
        <div className="space-y-4">
          <div>
            <Label htmlFor="topic">Blog Topic</Label>
            <Input
              id="topic"
              placeholder="E.g., Top 10 AI tools for developers in 2026"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="mt-2"
            />
          </div>
          
          <Button
            onClick={handleGenerate}
            disabled={!topic.trim()}
            className="w-full"
          >
            Generate Blog
          </Button>
        </div>
      </div>
    )
  }
  ```

- [ ] **Subtask 3.2:** Make mobile-friendly (horizontal scroll):
  ```typescript
  // Update grid to horizontal scroll on mobile:
  
  <div className="flex md:grid md:grid-cols-2 lg:grid-cols-3 gap-3 overflow-x-auto md:overflow-x-visible pb-2">
    {/* Cards */}
  </div>
  ```

---

### **Task 4: Add Cron Job to Refresh Trends Daily**

- [ ] **Subtask 4.1:** Create daily cron job:
  ```typescript
  // convex/crons.ts
  
  import { cronJobs } from 'convex/server'
  import { internal } from './_generated/api'
  
  const crons = cronJobs()
  
  // Refresh trending topics daily at 6 AM UTC
  crons.daily(
    'refresh-trending-topics',
    { hourUTC: 6, minuteUTC: 0 },
    internal.trends.refreshAllCategories
  )
  
  export default crons
  ```

- [ ] **Subtask 4.2:** Create refresh action:
  ```typescript
  // convex/mutations/trends.ts (add)
  
  export const refreshAllCategories = mutation({
    handler: async (ctx) => {
      const categories = ['tech', 'business', 'ai', 'design', 'general']
      
      for (const category of categories) {
        try {
          await ctx.runAction(internal.ai.discoverTrendingTopics, {
            category
          })
          console.log(`Refreshed trending topics for ${category}`)
        } catch (error) {
          console.error(`Failed to refresh ${category}:`, error)
        }
      }
    }
  })
  ```

---

## Technical Notes

### Trending Topic Discovery Strategy

**Firecrawl Query Construction:**
- Use broad queries with year (e.g., "trending AI tools 2026")
- Firecrawl returns recent, popular content
- Extract topics from titles (remove year/numbers)
- Filter by category relevance

**Trend Scoring Algorithm:**
1. **Recency:** +30 pts if published <7 days ago
2. **Source Credibility:** +20 pts for reputable sites
3. **Category Relevance:** +5 pts per matching keyword
4. **Base Score:** 50 pts

**Filtering:**
- Minimum trend score: 50/100
- Topic length: 10-80 characters
- Remove duplicates (fuzzy match)
- Limit to top 15 per category

### Cache Strategy

**Why 24-hour cache:**
- Trends change daily, not hourly
- Reduces API costs: $0.02/day vs. $0.02/query
- Still fresh enough for timely content

**Cache Invalidation:**
1. **Automatic:** Cron job at 6 AM UTC daily
2. **Manual:** User clicks "Refresh" button (bypasses cache)

**Cache Miss Handling:**
- Return fallback topics (hardcoded high-quality topics)
- Trigger background refresh
- Never show empty state on first load

### Cost Analysis

| Operation | Cost | Frequency |
|-----------|------|-----------|
| Firecrawl search (trending) | $0.02 | 5 categories/day |
| Total daily | $0.10 | Fixed |
| Monthly | $3.00 | Affordable |

**Optimization:** Single daily refresh for all categories reduces cost vs. per-user queries.

---

## Definition of Done

- [ ] `discoverTrendingTopics` action created with category filtering
- [ ] Trending topics cache table added to schema
- [ ] Cached query returns topics within 24-hour window
- [ ] Refresh mutation triggers action and updates cache
- [ ] Daily cron job configured to refresh all categories at 6 AM
- [ ] UI displays 10-15 trending topics per category
- [ ] Category filter buttons working (tech, business, AI, design, general)
- [ ] Clicking suggestion populates topic input
- [ ] Manual refresh button bypasses cache
- [ ] Mobile-friendly horizontal scroll on small screens
- [ ] Fallback topics displayed when API fails
- [ ] Code reviewed and merged to main branch

---

## Story Points

**Estimate:** 3 points (Medium)

**Reasoning:**
- Firecrawl integration already established (Story 4.3)
- Cache logic straightforward
- UI design moderate complexity
- Cron job simple to configure
- Main effort in trend extraction algorithm

---

## Notes

**From Architecture:** Trending topics feature enhances user engagement by:
1. **Reducing Friction:** No "blank page" problem
2. **Timely Content:** Users create relevant, current blogs
3. **Discovery:** Exposes users to topics they might not consider

**Alternative Approaches Considered:**
1. **Google Trends API:** More accurate but paid, complex integration
2. **Twitter/X Trending:** High API costs, rate limits
3. **Manual Curation:** Time-consuming, not scalable

**Decision:** Firecrawl search provides good balance of accuracy, cost, and simplicity.

**Future Enhancements:**
- Personalized trends based on user's previous topics
- Trending topics within user's niche (e.g., "React" if user writes about React)
- "Save topic" feature to bookmark suggestions

**Completion:** This completes all 8 stories for Epic 4! 🎉
