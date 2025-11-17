# Story 4.6: Real-Time Progress UI with Convex Subscriptions

**Status:** drafted  
**Epic:** 4 - AI Content Generation Engine  
**Story ID:** 4.6  
**Depends On:** 4.1 (Single Blog Generation), 4.2 (Batch Generation)  
**Blocks:** None

---

## Story

**As a** user,  
**I want** to see real-time progress updates while my blog generates,  
**So that** I understand what phase the system is working on and can estimate completion time.

---

## Context

Convex provides reactive subscriptions that automatically push database updates to the client. We can leverage this to show live progress for blog generation phases: research → content → image → SEO scoring. Users see progress bars, phase indicators, and live logs without polling or manual refreshes.

**Key Features:**
- **Real-time Updates:** Automatic UI refresh when database changes (no polling)
- **Phase Tracking:** Visual indicators for each generation step
- **Progress Percentage:** 0-100% completion per phase
- **Live Logs:** Stream generation events to UI
- **Batch Support:** Multiple blogs tracked simultaneously

**Technical Challenge:** Updating progress during long-running actions without blocking execution, and ensuring updates are atomic.

---

## Acceptance Criteria

| # | Criterion | Verification Method |
|---|-----------|---------------------|
| AC-1 | Progress updates in real-time (no page refresh needed) | Start generation, watch UI update automatically |
| AC-2 | Shows 4 phases: Research → Content → Image → Scoring | Check UI displays all 4 phases with indicators |
| AC-3 | Each phase shows percentage (0-100%) | Verify progress bar animates 0→100 per phase |
| AC-4 | Phase transitions visible (<1 second latency) | Measure time between phase completion and UI update |
| AC-5 | Live log stream shows events (e.g., "Researching sources...") | Check logs appear in UI as generation progresses |
| AC-6 | Works for single blog generation | Generate single blog, verify progress tracked |
| AC-7 | Works for batch generation (5+ blogs tracked) | Generate 5 blogs, verify each has separate progress tracker |
| AC-8 | Progress survives page refresh | Start generation, refresh browser, verify progress persists |
| AC-9 | Completed blogs show 100% with success checkmark | After generation, verify UI shows completion state |
| AC-10 | Failed blogs show error state with retry button | Mock failure, verify UI shows error with action |

---

## Tasks / Subtasks

### **Task 1: Create Progress Tracking Schema** (AC-1, AC-2, AC-3)

- [ ] **Subtask 1.1:** Add progress table to schema:
  ```typescript
  // convex/schema.ts
  
  generationProgress: defineTable({
    blogId: v.id('blogs'),
    workflowId: v.optional(v.string()),  // For batch tracking
    userId: v.id('users'),
    
    // Current status
    status: v.union(
      v.literal('pending'),
      v.literal('researching'),
      v.literal('generating'),
      v.literal('imaging'),
      v.literal('scoring'),
      v.literal('complete'),
      v.literal('failed')
    ),
    
    // Phase-specific progress (0-100)
    phaseProgress: v.object({
      research: v.number(),     // 0-100
      content: v.number(),      // 0-100
      image: v.number(),        // 0-100
      scoring: v.number()       // 0-100
    }),
    
    // Overall progress (0-100)
    overallProgress: v.number(),
    
    // Live logs
    logs: v.array(v.object({
      timestamp: v.number(),
      message: v.string(),
      level: v.union(
        v.literal('info'),
        v.literal('success'),
        v.literal('error'),
        v.literal('warning')
      )
    })),
    
    // Timestamps
    startedAt: v.number(),
    completedAt: v.optional(v.number()),
    
    // Error tracking
    error: v.optional(v.object({
      message: v.string(),
      phase: v.string(),
      retryable: v.boolean()
    }))
  })
    .index('by_blogId', ['blogId'])
    .index('by_workflowId', ['workflowId'])
    .index('by_userId', ['userId'])
  ```

- [ ] **Subtask 1.2:** Create mutations to update progress:
  ```typescript
  // convex/mutations/progress.ts
  
  import { mutation } from '../_generated/server'
  import { v } from 'convex/values'
  
  export const updateProgress = mutation({
    args: {
      blogId: v.id('blogs'),
      phase: v.union(
        v.literal('research'),
        v.literal('content'),
        v.literal('image'),
        v.literal('scoring')
      ),
      percentage: v.number(),  // 0-100
      log: v.optional(v.string())
    },
    handler: async (ctx, args) => {
      const existing = await ctx.db
        .query('generationProgress')
        .withIndex('by_blogId', q => q.eq('blogId', args.blogId))
        .first()
      
      if (!existing) {
        throw new Error('Progress record not found')
      }
      
      // Update phase progress
      const phaseProgress = { ...existing.phaseProgress }
      phaseProgress[args.phase] = Math.min(100, Math.max(0, args.percentage))
      
      // Calculate overall progress (average of all phases)
      const overallProgress = Math.round(
        (phaseProgress.research +
         phaseProgress.content +
         phaseProgress.image +
         phaseProgress.scoring) / 4
      )
      
      // Determine current status
      let status = existing.status
      if (args.percentage === 100) {
        // Phase complete, move to next
        if (args.phase === 'research') status = 'generating'
        else if (args.phase === 'content') status = 'imaging'
        else if (args.phase === 'image') status = 'scoring'
        else if (args.phase === 'scoring') status = 'complete'
      } else {
        // Update to current phase
        status = args.phase === 'research' ? 'researching' :
                 args.phase === 'content' ? 'generating' :
                 args.phase === 'image' ? 'imaging' :
                 'scoring'
      }
      
      // Add log entry
      const logs = args.log
        ? [
            ...existing.logs,
            {
              timestamp: Date.now(),
              message: args.log,
              level: 'info' as const
            }
          ]
        : existing.logs
      
      // Update record
      await ctx.db.patch(existing._id, {
        phaseProgress,
        overallProgress,
        status,
        logs: logs.slice(-50),  // Keep last 50 logs only
        completedAt: status === 'complete' ? Date.now() : existing.completedAt
      })
    }
  })
  
  export const logProgress = mutation({
    args: {
      blogId: v.id('blogs'),
      message: v.string(),
      level: v.union(
        v.literal('info'),
        v.literal('success'),
        v.literal('error'),
        v.literal('warning')
      )
    },
    handler: async (ctx, args) => {
      const existing = await ctx.db
        .query('generationProgress')
        .withIndex('by_blogId', q => q.eq('blogId', args.blogId))
        .first()
      
      if (!existing) return
      
      await ctx.db.patch(existing._id, {
        logs: [
          ...existing.logs,
          {
            timestamp: Date.now(),
            message: args.message,
            level: args.level
          }
        ].slice(-50)
      })
    }
  })
  
  export const markProgressFailed = mutation({
    args: {
      blogId: v.id('blogs'),
      error: v.string(),
      phase: v.string(),
      retryable: v.boolean()
    },
    handler: async (ctx, args) => {
      const existing = await ctx.db
        .query('generationProgress')
        .withIndex('by_blogId', q => q.eq('blogId', args.blogId))
        .first()
      
      if (!existing) return
      
      await ctx.db.patch(existing._id, {
        status: 'failed',
        error: {
          message: args.error,
          phase: args.phase,
          retryable: args.retryable
        },
        logs: [
          ...existing.logs,
          {
            timestamp: Date.now(),
            message: `ERROR: ${args.error}`,
            level: 'error'
          }
        ],
        completedAt: Date.now()
      })
    }
  })
  ```

---

### **Task 2: Integrate Progress Updates into Generation Pipeline** (AC-2, AC-5)

- [ ] **Subtask 2.1:** Update `generateBlog` action with progress tracking:
  ```typescript
  // convex/actions/ai/generateBlog.ts (update existing)
  
  export const generateBlog = action({
    args: { blogId, topic, userId },
    handler: async (ctx, args) => {
      try {
        // Initialize progress record
        await ctx.runMutation(internal.progress.create, {
          blogId: args.blogId,
          userId: args.userId
        })
        
        // PHASE 1: Research sources (25%)
        await ctx.runMutation(internal.progress.logProgress, {
          blogId: args.blogId,
          message: 'Starting source research...',
          level: 'info'
        })
        
        await ctx.runMutation(internal.progress.updateProgress, {
          blogId: args.blogId,
          phase: 'research',
          percentage: 0
        })
        
        const sources = await ctx.runAction(internal.ai.researchSources, {
          topic: args.topic,
          limit: 5
        })
        
        await ctx.runMutation(internal.progress.updateProgress, {
          blogId: args.blogId,
          phase: 'research',
          percentage: 100,
          log: `Found ${sources.length} credible sources`
        })
        
        // PHASE 2: Generate content (25%)
        await ctx.runMutation(internal.progress.logProgress, {
          blogId: args.blogId,
          message: 'Generating blog content with AI...',
          level: 'info'
        })
        
        await ctx.runMutation(internal.progress.updateProgress, {
          blogId: args.blogId,
          phase: 'content',
          percentage: 0
        })
        
        const content = await ctx.runAction(internal.ai.generateContent, {
          topic: args.topic,
          sources
        })
        
        await ctx.runMutation(internal.progress.updateProgress, {
          blogId: args.blogId,
          phase: 'content',
          percentage: 100,
          log: 'Content generated successfully'
        })
        
        // PHASE 3: Generate hero image (25%)
        await ctx.runMutation(internal.progress.logProgress, {
          blogId: args.blogId,
          message: 'Creating hero image...',
          level: 'info'
        })
        
        await ctx.runMutation(internal.progress.updateProgress, {
          blogId: args.blogId,
          phase: 'image',
          percentage: 0
        })
        
        const imageUrl = await ctx.runAction(internal.ai.generateHeroImage, {
          topic: args.topic,
          title: content.title,
          userId: args.userId,
          blogId: args.blogId
        })
        
        await ctx.runMutation(internal.progress.updateProgress, {
          blogId: args.blogId,
          phase: 'image',
          percentage: 100,
          log: 'Hero image uploaded'
        })
        
        // PHASE 4: Calculate SEO score (25%)
        await ctx.runMutation(internal.progress.logProgress, {
          blogId: args.blogId,
          message: 'Analyzing SEO quality...',
          level: 'info'
        })
        
        await ctx.runMutation(internal.progress.updateProgress, {
          blogId: args.blogId,
          phase: 'scoring',
          percentage: 0
        })
        
        const seoScore = await ctx.runAction(internal.ai.calculateSeoScore, {
          title: content.title,
          description: content.description,
          content: content.markdown,
          tags: content.tags
        })
        
        await ctx.runMutation(internal.progress.updateProgress, {
          blogId: args.blogId,
          phase: 'scoring',
          percentage: 100,
          log: `SEO Score: ${seoScore.score}/100`
        })
        
        // Save final blog
        await ctx.runMutation(internal.blogs.update, {
          blogId: args.blogId,
          ...content,
          heroImageUrl: imageUrl,
          seoScore: seoScore.score,
          status: 'draft'
        })
        
        await ctx.runMutation(internal.progress.logProgress, {
          blogId: args.blogId,
          message: '✅ Blog generation complete!',
          level: 'success'
        })
        
        return { success: true }
        
      } catch (error) {
        await ctx.runMutation(internal.progress.markProgressFailed, {
          blogId: args.blogId,
          error: error.message,
          phase: 'unknown',
          retryable: true
        })
        throw error
      }
    }
  })
  ```

---

### **Task 3: Create Real-Time Progress UI Components** (AC-4, AC-6, AC-9, AC-10)

- [ ] **Subtask 3.1:** Create progress display component:
  ```typescript
  // src/components/generation/ProgressTracker.tsx
  
  import { useQuery } from 'convex/react'
  import { api } from '~/convex/_generated/api'
  import { Progress } from '~/components/ui/progress'
  import { Badge } from '~/components/ui/badge'
  
  export function ProgressTracker({ blogId }: { blogId: string }) {
    // Real-time subscription - updates automatically
    const progress = useQuery(api.progress.get, { blogId })
    
    if (!progress) return <Spinner />
    
    const phases = [
      { key: 'research', label: 'Research', icon: '🔍' },
      { key: 'content', label: 'Content', icon: '✍️' },
      { key: 'image', label: 'Image', icon: '🎨' },
      { key: 'scoring', label: 'SEO', icon: '📊' }
    ]
    
    return (
      <Card className="p-6">
        {/* Overall Progress */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-lg font-semibold">Generating Blog</h3>
            <span className="text-2xl font-bold">
              {progress.overallProgress}%
            </span>
          </div>
          <Progress value={progress.overallProgress} className="h-3" />
          
          {progress.status === 'complete' && (
            <Badge variant="success" className="mt-2">
              ✅ Complete
            </Badge>
          )}
          {progress.status === 'failed' && (
            <Badge variant="destructive" className="mt-2">
              ❌ Failed
            </Badge>
          )}
        </div>
        
        {/* Phase Breakdown */}
        <div className="space-y-4">
          {phases.map(phase => {
            const phaseProgress = progress.phaseProgress[phase.key]
            const isActive = progress.status === phase.key + 'ing'
            const isComplete = phaseProgress === 100
            
            return (
              <div key={phase.key} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className={isActive ? 'font-semibold' : ''}>
                    {phase.icon} {phase.label}
                  </span>
                  <span className="text-muted-foreground">
                    {phaseProgress}%
                  </span>
                </div>
                <Progress 
                  value={phaseProgress} 
                  className={`h-2 ${isActive ? 'animate-pulse' : ''}`}
                />
              </div>
            )
          })}
        </div>
        
        {/* Live Logs */}
        <div className="mt-6 pt-6 border-t">
          <h4 className="text-sm font-medium mb-2">Activity Log</h4>
          <div className="space-y-1 max-h-40 overflow-y-auto">
            {progress.logs.slice(-10).reverse().map((log, i) => (
              <div key={i} className="text-xs flex items-start gap-2">
                <span className="text-muted-foreground shrink-0">
                  {new Date(log.timestamp).toLocaleTimeString()}
                </span>
                <span className={
                  log.level === 'error' ? 'text-red-600' :
                  log.level === 'success' ? 'text-green-600' :
                  log.level === 'warning' ? 'text-yellow-600' :
                  ''
                }>
                  {log.message}
                </span>
              </div>
            ))}
          </div>
        </div>
        
        {/* Error State */}
        {progress.error && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded">
            <p className="text-sm text-red-800 font-medium">
              Error in {progress.error.phase} phase
            </p>
            <p className="text-sm text-red-600 mt-1">
              {progress.error.message}
            </p>
            {progress.error.retryable && (
              <Button
                size="sm"
                variant="outline"
                className="mt-2"
                onClick={() => {/* Implement retry */}}
              >
                Retry Generation
              </Button>
            )}
          </div>
        )}
      </Card>
    )
  }
  ```

- [ ] **Subtask 3.2:** Add query to fetch progress:
  ```typescript
  // convex/queries/progress.ts
  
  export const get = query({
    args: { blogId: v.id('blogs') },
    handler: async (ctx, args) => {
      return await ctx.db
        .query('generationProgress')
        .withIndex('by_blogId', q => q.eq('blogId', args.blogId))
        .first()
    }
  })
  
  export const getByWorkflow = query({
    args: { workflowId: v.string() },
    handler: async (ctx, args) => {
      return await ctx.db
        .query('generationProgress')
        .withIndex('by_workflowId', q => q.eq('workflowId', args.workflowId))
        .collect()
    }
  })
  ```

---

### **Task 4: Add Progress to Batch Generation** (AC-7)

- [ ] **Subtask 4.1:** Update batch progress page to show all blogs:
  ```typescript
  // src/routes/generate/progress/$workflowId.tsx (update existing)
  
  export default function BatchProgressPage() {
    const { workflowId } = useParams()
    
    // Real-time subscription for all blogs in batch
    const progressList = useQuery(api.progress.getByWorkflow, {
      workflowId: workflowId as any
    })
    
    return (
      <div className="max-w-6xl mx-auto p-6">
        <h1 className="text-3xl font-bold mb-6">Batch Progress</h1>
        
        {/* Grid of progress trackers */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {progressList?.map(progress => (
            <ProgressTracker key={progress._id} blogId={progress.blogId} />
          ))}
        </div>
      </div>
    )
  }
  ```

---

## Technical Notes

### Convex Real-Time Subscriptions

```typescript
// Query automatically subscribes to database changes
const progress = useQuery(api.progress.get, { blogId })

// When progress table updates → UI re-renders automatically
// No polling, no manual refresh needed
```

**Latency:** Updates propagate to clients in 50-200ms after mutation

### Progress Calculation Strategy

**Overall Progress = Average of 4 Phases:**
- Research: 25%
- Content: 25%
- Image: 25%
- SEO Scoring: 25%

**Phase Progress:**
- 0%: Phase not started
- 1-99%: Phase in progress (can show sub-steps)
- 100%: Phase complete

**Example Timeline:**
| Time | Phase | Phase % | Overall % |
|------|-------|---------|-----------|
| 0s | - | - | 0% |
| 10s | Research | 100 | 25% |
| 50s | Content | 100 | 50% |
| 70s | Image | 100 | 75% |
| 72s | Scoring | 100 | 100% |

---

## Definition of Done

- [ ] `generationProgress` table added to schema
- [ ] Progress mutations created (update, log, markFailed)
- [ ] Progress queries created with reactive subscriptions
- [ ] `generateBlog` action updated with progress tracking calls
- [ ] `ProgressTracker` component created with real-time updates
- [ ] Progress persists across page refresh
- [ ] Phase indicators animate correctly
- [ ] Live logs stream to UI
- [ ] Error states display with retry options
- [ ] Batch progress page shows multiple trackers
- [ ] Code reviewed and merged to main branch

---

## Story Points

**Estimate:** 3 points (Medium)

**Reasoning:**
- Schema changes straightforward
- Convex subscriptions easy to implement
- Main complexity in UI design and animation
- Integration into existing generation pipeline

---

## Notes

**From Architecture:** Convex reactive queries eliminate need for:
- Polling (reduces server load)
- WebSocket management (Convex handles automatically)
- Cache invalidation (automatic)

**Next Story:** 4.8 (Error Handling) builds on progress tracking to show detailed error states
