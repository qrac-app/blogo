# Story 4.2: Batch Blog Generation with Convex Workflow

**Status:** drafted  
**Epic:** 4 - AI Content Generation Engine  
**Story ID:** 4.2  
**Depends On:** 4.1 (Single Blog Generation)  
**Blocks:** None

---

## Story

**As a** user,  
**I want** to generate 5-10 blogs in parallel from multiple topics,  
**So that** I can create a week's worth of content in under 5 minutes.

---

## Context

Convex Workflow enables durable, parallel execution of blog generation jobs. Using `Promise.all`, we can generate 5-10 blogs simultaneously, reducing total time from 30 minutes (sequential) to 4-5 minutes (parallel). Workflows survive server restarts and include automatic retry logic.

**Key Benefits:**
- **Speed:** 5 blogs in ~4 min vs. 15 min sequential
- **Durability:** Survives server restarts mid-generation
- **Isolation:** One failed blog doesn't stop others
- **Retry:** Automatic exponential backoff on transient failures

**Technical Challenge:** Managing parallel API calls (OpenRouter, Firecrawl, Gemini) without hitting rate limits, and tracking individual progress for each blog.

---

## Acceptance Criteria

| # | Criterion | Verification Method |
|---|-----------|---------------------|
| AC-1 | User can submit 5-10 topics for batch generation | UI renders multi-topic input (textarea with line-separated topics) |
| AC-2 | System generates all blogs in parallel using Convex Workflow | Check workflow uses `Promise.all` for parallel execution |
| AC-3 | Total batch time <5 minutes for 5 blogs | Measure start → all complete timestamps |
| AC-4 | Individual blog failures don't stop other blogs | Kill one API mid-generation, verify others complete |
| AC-5 | Progress tracked per blog (each shows separate status) | Query `generationProgress` table, verify per-blog records |
| AC-6 | All generated blogs saved with status "draft" | Query blogs table, verify all 5-10 records exist |
| AC-7 | Workflow survives server restart mid-generation | Restart Convex server during batch, verify resumes |
| AC-8 | Rate limits handled gracefully (automatic retry) | Mock 429 response, verify retry with backoff |
| AC-9 | Batch summary shows success/failure counts | UI displays "5 blogs generated, 0 failed" |
| AC-10 | User can navigate away and check status later | Start batch, navigate to /drafts, verify blogs appear as they complete |

---

## Tasks / Subtasks

### **Task 1: Create Convex Workflow for Batch Generation** (AC-2, AC-4, AC-7)

- [ ] **Subtask 1.1:** Create `convex/workflows/batchGenerate.ts`:
  ```typescript
  import { workflow } from '../workflow'
  import { v } from 'convex/values'
  import { internal } from '../_generated/api'
  
  export const batchGenerateBlogsWorkflow = workflow.define({
    args: {
      userId: v.id('users'),
      topics: v.array(v.string())  // 5-10 topics
    },
    returns: v.object({
      successCount: v.number(),
      failedCount: v.number(),
      blogIds: v.array(v.id('blogs'))
    }),
    handler: async (step, args) => {
      console.log(`Starting batch generation for ${args.topics.length} topics`)
      
      // Step 1: Create placeholder blog records for all topics
      const blogIds = await Promise.all(
        args.topics.map((topic, i) =>
          step.runMutation(
            internal.blogs.create,
            {
              userId: args.userId,
              topic
            },
            { name: `create-blog-${i}` }
          )
        )
      )
      
      // Step 2: Generate all blogs in parallel
      const results = await Promise.all(
        args.topics.map((topic, i) =>
          step.runAction(
            internal.ai.generateBlog,
            {
              blogId: blogIds[i],
              topic,
              userId: args.userId
            },
            {
              retry: true,  // Automatic retry with exponential backoff
              name: `generate-${i}`
            }
          ).catch(error => {
            // Catch individual failures to prevent cascade
            console.error(`Blog ${i} failed:`, error)
            return { success: false, blogId: blogIds[i], error }
          })
        )
      )
      
      // Step 3: Count successes and failures
      const successCount = results.filter(r => r && r.success !== false).length
      const failedCount = results.length - successCount
      
      console.log(`Batch complete: ${successCount} success, ${failedCount} failed`)
      
      return {
        successCount,
        failedCount,
        blogIds
      }
    }
  })
  ```

- [ ] **Subtask 1.2:** Create mutation to start batch workflow:
  ```typescript
  // convex/mutations/ai.ts
  
  export const startBatchGeneration = mutation({
    args: {
      userId: v.id('users'),
      topics: v.array(v.string())
    },
    returns: v.string(),  // Returns workflow ID
    handler: async (ctx, args) => {
      // Validate input
      if (args.topics.length < 1 || args.topics.length > 10) {
        throw new Error('Batch generation supports 1-10 topics')
      }
      
      // Start workflow
      const workflowId = await workflow.start(
        ctx,
        internal.workflows.batchGenerateBlogsWorkflow,
        {
          userId: args.userId,
          topics: args.topics
        }
      )
      
      return workflowId
    }
  })
  ```

---

### **Task 2: Create Batch Generation UI** (AC-1, AC-9, AC-10)

- [ ] **Subtask 2.1:** Add batch mode to `/generate` page:
  ```typescript
  // src/routes/generate.tsx
  
  export default function GeneratePage() {
    const [mode, setMode] = useState<'single' | 'batch'>('single')
    const [topic, setTopic] = useState('')
    const [topics, setTopics] = useState('')  // Multi-line textarea
    const [isGenerating, setIsGenerating] = useState(false)
    const [workflowId, setWorkflowId] = useState<string | null>(null)
    
    const startBatch = useMutation(api.ai.startBatchGeneration)
    const { user } = useAuth()
    
    const handleBatchGenerate = async () => {
      if (!topics.trim() || !user) return
      
      // Parse topics (one per line)
      const topicList = topics
        .split('\n')
        .map(t => t.trim())
        .filter(t => t.length > 0)
      
      if (topicList.length < 1 || topicList.length > 10) {
        toast.error('Please enter 1-10 topics (one per line)')
        return
      }
      
      setIsGenerating(true)
      try {
        const wfId = await startBatch({
          userId: user._id,
          topics: topicList
        })
        
        setWorkflowId(wfId)
        
        toast.success(`Batch generation started! Generating ${topicList.length} blogs...`)
        
        // Navigate to progress tracker
        router.navigate({ to: `/generate/progress/${wfId}` })
        
      } catch (error) {
        toast.error('Batch generation failed. Please try again.')
      } finally {
        setIsGenerating(false)
      }
    }
    
    return (
      <div className="max-w-2xl mx-auto p-6">
        <h1 className="text-3xl font-bold mb-6">Generate Blogs</h1>
        
        {/* Mode Toggle */}
        <div className="flex gap-2 mb-4">
          <Button
            variant={mode === 'single' ? 'default' : 'outline'}
            onClick={() => setMode('single')}
          >
            Single Blog
          </Button>
          <Button
            variant={mode === 'batch' ? 'default' : 'outline'}
            onClick={() => setMode('batch')}
          >
            Batch (5-10 blogs)
          </Button>
        </div>
        
        {mode === 'batch' && (
          <div className="space-y-4">
            <div>
              <label htmlFor="topics" className="block text-sm font-medium mb-2">
                Blog Topics (one per line)
              </label>
              <Textarea
                id="topics"
                placeholder="AI tools for developers
React hooks guide
SEO best practices 2026
..."
                value={topics}
                onChange={(e) => setTopics(e.target.value)}
                rows={8}
                disabled={isGenerating}
                className="w-full font-mono"
              />
              <p className="text-sm text-muted-foreground mt-1">
                Enter 5-10 topics, one per line. All blogs will generate in parallel (~4 minutes total).
              </p>
            </div>
            
            <Button
              onClick={handleBatchGenerate}
              disabled={!topics.trim() || isGenerating}
              className="w-full"
            >
              {isGenerating ? 'Starting Batch...' : 'Generate All Blogs'}
            </Button>
          </div>
        )}
      </div>
    )
  }
  ```

- [ ] **Subtask 2.2:** Create batch progress page:
  ```typescript
  // src/routes/generate/progress/$workflowId.tsx
  
  import { useQuery } from 'convex/react'
  import { api } from '~/convex/_generated/api'
  
  export default function BatchProgressPage() {
    const { workflowId } = useParams()
    
    const status = useQuery(api.workflows.getBatchStatus, {
      workflowId: workflowId as any
    })
    
    if (!status) return <Spinner />
    
    return (
      <div className="max-w-4xl mx-auto p-6">
        <h1 className="text-3xl font-bold mb-6">Batch Generation Progress</h1>
        
        {/* Overall Summary */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold">
                  {status.completed} / {status.total}
                </p>
                <p className="text-muted-foreground">Blogs Generated</p>
              </div>
              
              {status.status === 'completed' ? (
                <Badge variant="success">Complete</Badge>
              ) : (
                <Spinner className="w-8 h-8" />
              )}
            </div>
            
            <Progress 
              value={(status.completed / status.total) * 100} 
              className="mt-4"
            />
            
            {status.failedCount > 0 && (
              <p className="text-sm text-red-600 mt-2">
                {status.failedCount} blog(s) failed
              </p>
            )}
          </CardContent>
        </Card>
        
        {/* Individual Blog Progress */}
        <div className="space-y-4">
          {status.blogs.map((blog: any, i: number) => (
            <Card key={blog.blogId}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className="font-medium">{blog.topic}</p>
                    <p className="text-sm text-muted-foreground">
                      {blog.status === 'complete' ? 'Generated' : 
                       blog.status === 'failed' ? 'Failed' : 
                       blog.phase || 'Pending'}
                    </p>
                  </div>
                  
                  {blog.status === 'complete' && (
                    <Badge variant="success">✓</Badge>
                  )}
                  {blog.status === 'failed' && (
                    <Badge variant="destructive">✗</Badge>
                  )}
                  {blog.status === 'generating' && (
                    <Spinner className="w-5 h-5" />
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        
        {status.status === 'completed' && (
          <Button
            onClick={() => router.navigate({ to: '/drafts' })}
            className="w-full mt-6"
          >
            View Generated Blogs
          </Button>
        )}
      </div>
    )
  }
  ```

---

### **Task 3: Add Rate Limit Handling** (AC-8)

- [ ] **Subtask 3.1:** Configure Workflow retry behavior:
  ```typescript
  // convex/workflow.ts
  
  import { WorkflowManager } from '@convex-dev/workflow'
  import { components } from './_generated/api'
  
  export const workflow = new WorkflowManager(components.workflow, {
    defaultRetryBehavior: {
      maxAttempts: 5,         // Retry up to 5 times
      initialBackoffMs: 2000, // Start with 2 second delay
      base: 2                 // Exponential: 2s, 4s, 8s, 16s, 32s
    }
  })
  ```

- [ ] **Subtask 3.2:** Add intelligent rate limit detection:
  ```typescript
  // Add to ai actions (generateBlog, researchSources, etc.)
  
  catch (error) {
    // Check if error is rate limit
    if (error.status === 429 || error.message?.includes('rate limit')) {
      // Throw retryable error
      throw new Error('RETRYABLE: Rate limit exceeded. Will retry automatically.')
    }
    
    // Non-retryable errors
    throw error
  }
  ```

---

### **Task 4: Add Batch Status Query** (AC-5, AC-9)

- [ ] **Subtask 4.1:** Create batch status query:
  ```typescript
  // convex/queries/workflows.ts
  
  import { query } from '../_generated/server'
  import { v } from 'convex/values'
  import { vWorkflowId } from '@convex-dev/workflow'
  
  export const getBatchStatus = query({
    args: {
      workflowId: vWorkflowId
    },
    handler: async (ctx, args) => {
      // Get workflow status
      const status = await workflow.status(ctx, args.workflowId)
      
      // Get all blogs for this batch (track via workflowId reference)
      const blogs = await ctx.db
        .query('blogs')
        .filter(q => q.eq(q.field('workflowId'), args.workflowId))
        .collect()
      
      const completed = blogs.filter(b => b.status === 'draft').length
      const failed = blogs.filter(b => b.status === 'failed').length
      const generating = blogs.filter(b => b.status === 'generating').length
      
      return {
        status: status.type,  // 'inProgress' | 'completed' | 'failed' | 'canceled'
        total: blogs.length,
        completed,
        failed,
        generating,
        blogs: blogs.map(b => ({
          blogId: b._id,
          topic: b.title,
          status: b.status,
          phase: b.currentPhase,
          createdAt: b.createdAt
        }))
      }
    }
  })
  ```

- [ ] **Subtask 4.2:** Update blog schema to track workflow:
  ```typescript
  // convex/schema.ts
  
  blogs: defineTable({
    // ... existing fields
    workflowId: v.optional(v.string()),  // Link blog to batch workflow
    currentPhase: v.optional(v.string())  // 'research' | 'generate' | 'image' | 'score'
  })
  ```

---

## Technical Notes

### Parallel Execution with Promise.all

```typescript
// Sequential (30 minutes for 10 blogs):
for (const topic of topics) {
  await generateBlog(topic)  // 3 min each
}

// Parallel (4 minutes for 10 blogs):
await Promise.all(
  topics.map(topic => generateBlog(topic))  // All at once
)
```

**Bottleneck:** API rate limits may throttle parallel requests  
**Solution:** Convex Workflow retry logic handles 429 responses automatically

### Workflow Durability

Convex Workflow persists execution state to database, enabling:
1. **Server Restart Recovery:** If Convex restarts mid-batch, workflow resumes from last checkpoint
2. **Failure Isolation:** Each blog in `Promise.all` runs independently; one failure doesn't stop others
3. **Automatic Retries:** Transient errors (network, rate limits) retried with exponential backoff

### Cost Analysis (Batch vs Single)

| Blogs | Sequential Time | Parallel Time | Cost | Cost/Blog |
|-------|----------------|---------------|------|-----------|
| 1 | 3 min | 3 min | $0.124 | $0.124 |
| 5 | 15 min | 4 min | $0.620 | $0.124 |
| 10 | 30 min | 5 min | $1.240 | $0.124 |

**Key Insight:** Parallel execution doesn't increase per-blog cost, only total throughput.

---

## Definition of Done

- [ ] Convex Workflow component configured with retry behavior
- [ ] `batchGenerateBlogsWorkflow` created with parallel execution
- [ ] Batch mode added to /generate page UI
- [ ] Batch progress page created with real-time updates
- [ ] Blog schema updated to track workflow ID
- [ ] Rate limit errors handled with automatic retry
- [ ] Individual blog failures isolated (don't stop batch)
- [ ] Workflow survives server restart (tested manually)
- [ ] 5 blogs generated in <5 minutes (performance test)
- [ ] Code reviewed and merged to main branch

---

## Story Points

**Estimate:** 5 points (Large)

**Reasoning:**
- Convex Workflow integration moderate complexity
- Parallel execution logic requires careful error handling
- UI for batch progress tracking
- Testing durability requires simulating failures
- Performance testing with real APIs

---

## Notes

**From Architecture:** Convex Workflow chosen for:
1. **Durability:** Survives restarts (critical for long-running batches)
2. **Built-in Retries:** No manual retry logic needed
3. **Parallel Execution:** `Promise.all` support out-of-box

**Next Story:** 4.6 (Real-Time Progress UI) enhances batch + single generation with live updates
