# Story 2.6: Usage Quota Display and Tracking

Status: drafted

## Story

As a **free tier user**,  
I want **to see my current blog generation usage and quota reset date**,  
so that **I know how many blogs I have left this month and when my limit resets**.

## Acceptance Criteria

| # | Criterion | Verification Method |
|---|-----------|-------------------|
| AC-1 | Dashboard displays current usage (X/3 blogs used) | See "2/3 blogs used this month" on dashboard |
| AC-2 | Quota reset date shown with countdown | See "Resets in 5 days" or specific date |
| AC-3 | Visual progress bar shows usage percentage | See filled bar representing 67% (2/3) |
| AC-4 | Upgrade CTA displayed when quota exceeded | Generate 3 blogs → see "Upgrade to Pro" banner |
| AC-5 | Usage updates in real-time after blog creation | Create blog → usage instantly updates to 1/3 |
| AC-6 | Pro tier users see "Unlimited" instead of quota | Upgrade to Pro → see "Unlimited blogs" |
| AC-7 | Quota prevents blog generation when limit reached | Try to generate 4th blog → blocked with upgrade prompt |

## Tasks / Subtasks

- [ ] **Task 1: Create Convex Query for Usage Data** (AC-1, AC-2, AC-6)
  - [ ] Add to `convex/subscriptions.ts` (create if doesn't exist):
    ```typescript
    import { query } from "./_generated/server";
    import { authComponent } from "./auth";
    
    // Get current user's subscription and usage data
    export const getCurrentUsage = query({
      args: {},
      handler: async (ctx) => {
        const authUser = await authComponent.getAuthUser(ctx);
        if (!authUser) {
          throw new Error("Not authenticated");
        }
        
        const userId = authUser.id;
        
        // Get subscription record
        const subscription = await ctx.db
          .query("subscriptions")
          .withIndex("by_userId", (q) => q.eq("userId", userId))
          .first();
        
        if (!subscription) {
          throw new Error("Subscription not found");
        }
        
        // Calculate days until reset
        const now = Math.floor(Date.now() / 1000);
        const secondsUntilReset = subscription.quotaResetDate - now;
        const daysUntilReset = Math.ceil(secondsUntilReset / (60 * 60 * 24));
        
        return {
          tier: subscription.tier,
          blogsUsed: subscription.blogsUsed,
          blogsLimit: subscription.blogsLimit,
          quotaResetDate: subscription.quotaResetDate,
          daysUntilReset,
          canGenerate: subscription.tier === "pro" || 
                       subscription.blogsUsed < subscription.blogsLimit,
        };
      },
    });
    ```

- [ ] **Task 2: Create Usage Indicator Component** (AC-1, AC-2, AC-3, AC-6)
  - [ ] Create file: `src/components/dashboard/UsageIndicator.tsx`:
    ```typescript
    import { useQuery } from 'convex/react';
    import { api } from '~/convex/_generated/api';
    import { Card, CardHeader, CardTitle, CardContent } from '~/components/ui/card';
    import { Progress } from '~/components/ui/progress';
    import { Badge } from '~/components/ui/badge';
    import { Calendar, TrendingUp, Sparkles } from 'lucide-react';
    
    export function UsageIndicator() {
      const usage = useQuery(api.subscriptions.getCurrentUsage);
      
      if (!usage) {
        return (
          <Card>
            <CardContent className="pt-6">
              <div className="h-20 animate-pulse bg-muted rounded" />
            </CardContent>
          </Card>
        );
      }
      
      const isPro = usage.tier === 'pro';
      const usagePercent = isPro 
        ? 0 
        : (usage.blogsUsed / usage.blogsLimit) * 100;
      
      const isNearLimit = usagePercent >= 80 && !isPro;
      const isOverLimit = usage.blogsUsed >= usage.blogsLimit && !isPro;
      
      return (
        <Card className={isOverLimit ? 'border-destructive' : ''}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Blog Generation Quota
            </CardTitle>
            {isPro ? (
              <Badge variant="secondary" className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
                <Sparkles className="h-3 w-3 mr-1" />
                Pro
              </Badge>
            ) : (
              <Badge variant="outline">Free</Badge>
            )}
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Usage Display */}
              <div>
                {isPro ? (
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-purple-500" />
                    <span className="text-2xl font-bold">Unlimited</span>
                  </div>
                ) : (
                  <div>
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl font-bold">
                        {usage.blogsUsed}
                      </span>
                      <span className="text-muted-foreground">
                        / {usage.blogsLimit} blogs used
                      </span>
                    </div>
                    
                    {/* Progress Bar */}
                    <Progress 
                      value={usagePercent} 
                      className={`mt-2 ${
                        isOverLimit 
                          ? 'bg-destructive/20' 
                          : isNearLimit 
                          ? 'bg-yellow-500/20' 
                          : ''
                      }`}
                    />
                  </div>
                )}
              </div>
              
              {/* Reset Date */}
              {!isPro && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  <span>
                    Resets in {usage.daysUntilReset} day{usage.daysUntilReset !== 1 ? 's' : ''}
                  </span>
                </div>
              )}
              
              {/* Warning/Upgrade CTA */}
              {isOverLimit && (
                <div className="pt-2 border-t">
                  <p className="text-sm text-destructive font-medium mb-2">
                    You've reached your monthly limit
                  </p>
                  <a 
                    href="/dashboard/billing"
                    className="text-sm text-primary hover:underline flex items-center gap-1"
                  >
                    Upgrade to Pro for unlimited blogs
                    <TrendingUp className="h-3 w-3" />
                  </a>
                </div>
              )}
              
              {isNearLimit && !isOverLimit && (
                <div className="pt-2 border-t">
                  <p className="text-sm text-yellow-600 dark:text-yellow-500 mb-1">
                    You're running low on blogs
                  </p>
                  <a 
                    href="/dashboard/billing"
                    className="text-sm text-primary hover:underline"
                  >
                    Upgrade to Pro
                  </a>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      );
    }
    ```

- [ ] **Task 3: Add Usage Indicator to Dashboard** (AC-1)
  - [ ] Update `src/routes/dashboard/index.tsx`:
    ```typescript
    import { UsageIndicator } from '~/components/dashboard/UsageIndicator';
    
    export default function DashboardPage() {
      return (
        <div className="container mx-auto py-8">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {/* Usage Indicator - Prominent placement */}
            <UsageIndicator />
            
            {/* Other dashboard widgets */}
            {/* ... */}
          </div>
        </div>
      );
    }
    ```

- [ ] **Task 4: Create Mutation to Increment Usage** (AC-5)
  - [ ] Add to `convex/subscriptions.ts`:
    ```typescript
    import { mutation } from "./_generated/server";
    import { authComponent } from "./auth";
    
    // Increment blogs used count (called when blog created)
    export const incrementBlogsUsed = mutation({
      args: {},
      handler: async (ctx) => {
        const authUser = await authComponent.getAuthUser(ctx);
        if (!authUser) {
          throw new Error("Not authenticated");
        }
        
        const userId = authUser.id;
        
        // Get subscription
        const subscription = await ctx.db
          .query("subscriptions")
          .withIndex("by_userId", (q) => q.eq("userId", userId))
          .first();
        
        if (!subscription) {
          throw new Error("Subscription not found");
        }
        
        // Don't increment if Pro (unlimited)
        if (subscription.tier === "pro") {
          return { success: true, unlimited: true };
        }
        
        // Increment usage
        await ctx.db.patch(subscription._id, {
          blogsUsed: subscription.blogsUsed + 1,
        });
        
        return { 
          success: true, 
          newUsage: subscription.blogsUsed + 1,
          limit: subscription.blogsLimit,
        };
      },
    });
    ```

- [ ] **Task 5: Integrate Usage Check in Blog Generation** (AC-7)
  - [ ] Update `convex/blogs.ts` create mutation (Epic 4):
    ```typescript
    import { mutation } from "./_generated/server";
    import { v } from "convex/values";
    import { authComponent } from "./auth";
    
    // Create blog with quota check
    export const create = mutation({
      args: {
        title: v.string(),
        // ... other args
      },
      handler: async (ctx, args) => {
        const authUser = await authComponent.getAuthUser(ctx);
        if (!authUser) {
          throw new Error("Not authenticated");
        }
        
        const userId = authUser.id;
        
        // Check quota before creating
        const subscription = await ctx.db
          .query("subscriptions")
          .withIndex("by_userId", (q) => q.eq("userId", userId))
          .first();
        
        if (!subscription) {
          throw new Error("Subscription not found");
        }
        
        // Block if free tier at limit
        if (subscription.tier === "free" && 
            subscription.blogsUsed >= subscription.blogsLimit) {
          throw new Error(
            "You've reached your monthly blog limit. Upgrade to Pro for unlimited blogs."
          );
        }
        
        // Create blog
        const blogId = await ctx.db.insert("blogs", {
          userId,
          title: args.title,
          // ... other fields
          status: "draft",
          createdAt: Math.floor(Date.now() / 1000),
        });
        
        // Increment usage count (only for free tier)
        if (subscription.tier === "free") {
          await ctx.db.patch(subscription._id, {
            blogsUsed: subscription.blogsUsed + 1,
          });
        }
        
        return { blogId };
      },
    });
    ```

- [ ] **Task 6: Add Upgrade CTA Banner Component** (AC-4)
  - [ ] Create file: `src/components/dashboard/UpgradeBanner.tsx`:
    ```typescript
    import { useQuery } from 'convex/react';
    import { api } from '~/convex/_generated/api';
    import { Card } from '~/components/ui/card';
    import { Button } from '~/components/ui/button';
    import { Sparkles, ArrowRight } from 'lucide-react';
    
    export function UpgradeBanner() {
      const usage = useQuery(api.subscriptions.getCurrentUsage);
      
      // Only show if free tier and at/over limit
      if (!usage || usage.tier === 'pro' || usage.canGenerate) {
        return null;
      }
      
      return (
        <Card className="border-purple-500 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20">
          <div className="p-6">
            <div className="flex items-start gap-4">
              <div className="rounded-full bg-purple-500 p-3">
                <Sparkles className="h-6 w-6 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold mb-1">
                  You've reached your monthly limit
                </h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Upgrade to Pro for unlimited blog generation, advanced AI features, 
                  and priority support.
                </p>
                <Button 
                  className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                  onClick={() => window.location.href = '/dashboard/billing'}
                >
                  Upgrade to Pro
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </Card>
      );
    }
    ```
  - [ ] Add to dashboard when limit reached

- [ ] **Task 7: Create Cron Job for Monthly Quota Reset** (Background Task)
  - [ ] Create or update `convex/crons.ts`:
    ```typescript
    import { cronJobs } from "convex/server";
    import { internal } from "./_generated/api";
    
    const crons = cronJobs();
    
    // Check for quota resets daily at midnight UTC
    crons.daily(
      "reset-monthly-quotas",
      { hourUTC: 0, minuteUTC: 0 },
      internal.subscriptions.resetQuotasIfNeeded
    );
    
    export default crons;
    ```
  - [ ] Add to `convex/subscriptions.ts`:
    ```typescript
    import { internalMutation } from "./_generated/server";
    
    // Reset quotas for subscriptions past reset date
    export const resetQuotasIfNeeded = internalMutation({
      args: {},
      handler: async (ctx) => {
        const now = Math.floor(Date.now() / 1000);
        
        // Find subscriptions that need reset
        const subscriptionsToReset = await ctx.db
          .query("subscriptions")
          .withIndex("by_quotaResetDate", (q) => 
            q.lte("quotaResetDate", now)
          )
          .collect();
        
        for (const sub of subscriptionsToReset) {
          // Reset usage to 0
          // Set new reset date (first day of next month)
          const nextMonth = new Date(sub.quotaResetDate * 1000);
          nextMonth.setMonth(nextMonth.getMonth() + 1);
          
          await ctx.db.patch(sub._id, {
            blogsUsed: 0,
            quotaResetDate: Math.floor(nextMonth.getTime() / 1000),
          });
        }
        
        return { reset: subscriptionsToReset.length };
      },
    });
    ```

- [ ] **Task 8: Test Usage Tracking Flow** (AC-1 through AC-7)
  - [ ] Test initial display:
    - [ ] Login as free tier user
    - [ ] See "0/3 blogs used" on dashboard
    - [ ] See progress bar at 0%
    - [ ] See "Resets in X days"
  - [ ] Test usage increment:
    - [ ] Create 1st blog → see "1/3 blogs used"
    - [ ] Progress bar updates to ~33%
    - [ ] Create 2nd blog → see "2/3 blogs used"
    - [ ] Progress bar ~67%, see "running low" warning
    - [ ] Create 3rd blog → see "3/3 blogs used"
    - [ ] Progress bar 100%, see upgrade banner
  - [ ] Test quota enforcement:
    - [ ] Try to create 4th blog
    - [ ] See error: "You've reached your monthly blog limit"
    - [ ] Generation blocked, redirect to upgrade page
  - [ ] Test Pro tier:
    - [ ] Manually upgrade user to Pro (update subscription tier in Convex)
    - [ ] See "Unlimited blogs" instead of quota
    - [ ] No progress bar shown
    - [ ] Can generate without limit
  - [ ] Test quota reset:
    - [ ] Manually trigger cron job or wait for scheduled run
    - [ ] Verify blogsUsed reset to 0
    - [ ] Verify quotaResetDate updated to next month
  - [ ] Test real-time updates:
    - [ ] Open dashboard in two tabs
    - [ ] Create blog in tab 1
    - [ ] Tab 2 usage updates automatically (Convex subscription)

- [ ] **Task 9: Add Usage Tracking to Other UI Locations** (Consistency)
  - [ ] Add mini usage indicator to generation page:
    - Show "2/3 blogs remaining" near generate button
    - Disable button when quota reached
  - [ ] Add to navigation bar (optional):
    - Small badge showing remaining blogs
  - [ ] Add to billing page:
    - Full usage history (optional - post-MVP)

## Dev Notes

### Architecture Context

Usage quota tracking is essential for the freemium business model, ensuring fair use of free tier while encouraging Pro upgrades. Real-time updates via Convex subscriptions provide instant feedback.

**Usage Tracking Flow**:
```
User creates blog
→ Check subscription quota (free tier: 3/month)
→ If at limit: Block with upgrade prompt
→ If under limit: Create blog + increment blogsUsed
→ UI updates instantly via Convex subscription
→ Progress bar and warnings update
→ Monthly cron job resets quota to 0
```

**Pattern**: Real-Time Subscription Updates
- Frontend subscribes to getCurrentUsage query
- Mutation increments blogsUsed in DB
- Convex pushes update to all subscribed clients
- UI rerenders with new usage data

[Source: docs/architecture.md#Pattern: Real-Time Updates via Convex Subscriptions]

### Technical Implementation Notes

1. **Subscription Data Model** (from Story 1.4):
   - tier: "free" | "pro"
   - blogsUsed: current month counter (resets monthly)
   - blogsLimit: 3 for free, unlimited for Pro
   - quotaResetDate: Unix timestamp (first day of next month)

2. **Free Tier Limits**:
   - 3 blogs per calendar month
   - Quota resets first day of month (midnight UTC)
   - Hard block at limit (no overage allowed)
   - Clear upgrade path to Pro (unlimited)

3. **Pro Tier Behavior**:
   - tier: "pro"
   - blogsUsed not incremented (stays at 0)
   - No quota checks in blog creation
   - Display: "Unlimited" instead of "X/Y"

4. **Real-Time Updates**:
   - useQuery hook auto-subscribes to data changes
   - When blogsUsed increments, UI updates instantly
   - No manual refresh needed
   - Works across multiple browser tabs

5. **Quota Enforcement**:
   - Check performed in Convex mutation (server-side)
   - Cannot be bypassed by client manipulation
   - Clear error message with upgrade link
   - Graceful degradation (show warning before blocking)

6. **Cron Job for Reset**:
   - Runs daily at midnight UTC
   - Queries subscriptions with quotaResetDate <= now
   - Resets blogsUsed to 0, sets new resetDate
   - Efficient via by_quotaResetDate index

7. **UX Considerations**:
   - Progress bar: Green → Yellow (80%) → Red (100%)
   - Warning at 80% usage: "Running low"
   - Upgrade CTA at 100%: Prominent banner
   - Countdown: "Resets in X days" (user-friendly)

### Prerequisites & Dependencies

**Story Dependencies**:
- Story 1.4: subscriptions table schema ✅
- Story 2.1: User signup creates subscription record ✅
- Epic 4: Blog creation mutation (will integrate quota check)

**Business Logic**:
- Free tier: 3 blogs/month ($0)
- Pro tier: Unlimited blogs ($9-19/month - Epic 9)
- Monthly reset cycle

### Project Structure Alignment

**New Files Created**:
```
src/
└── components/
    └── dashboard/
        ├── UsageIndicator.tsx        # Main usage display widget
        └── UpgradeBanner.tsx          # Upgrade CTA when limit reached

convex/
├── subscriptions.ts                  # Usage queries/mutations
└── crons.ts                          # Monthly quota reset job
```

**Modified Files**:
- `convex/blogs.ts`: Add quota check in create mutation (Epic 4)
- `src/routes/dashboard/index.tsx`: Add UsageIndicator component

[Source: docs/architecture.md#Complete Project Structure]

### Testing Checklist

- [ ] Dashboard displays current usage (0/3 initial)
- [ ] Progress bar shows correct percentage
- [ ] Quota reset date displayed with countdown
- [ ] Usage increments after blog creation (1/3, 2/3, 3/3)
- [ ] Warning shown at 80% usage (after 2nd blog)
- [ ] Upgrade banner shown at 100% usage (after 3rd blog)
- [ ] 4th blog creation blocked with error message
- [ ] Error message includes link to billing/upgrade
- [ ] Pro tier shows "Unlimited" instead of quota
- [ ] Pro tier can create blogs without limit
- [ ] Real-time update: usage changes reflect immediately
- [ ] Multi-tab test: Changes in tab 1 update tab 2
- [ ] Cron job resets quota on schedule
- [ ] Reset correctly sets blogsUsed to 0 and new reset date
- [ ] Mobile responsive design

### Common Issues & Troubleshooting

**Issue**: "Usage not updating after blog creation"
- **Solution**: Verify incrementBlogsUsed mutation called, check Convex logs

**Issue**: "Can still create blogs after limit"
- **Solution**: Check quota enforcement in blogs.create mutation, verify subscription tier

**Issue**: "Quota reset not working"
- **Solution**: Check cron job scheduled correctly, verify by_quotaResetDate index exists

**Issue**: "Progress bar showing wrong percentage"
- **Solution**: Verify math: (blogsUsed / blogsLimit) * 100, check for division by zero

**Issue**: "Upgrade banner always showing"
- **Solution**: Check conditional logic: only show if !canGenerate && tier === 'free'

**Issue**: "Pro tier showing quota"
- **Solution**: Verify tier check: if (usage.tier === 'pro') → show "Unlimited"

**Issue**: "Real-time updates not working"
- **Solution**: Ensure using useQuery (not fetch), verify Convex subscription active

### References

- [Architecture: Database Schema - subscriptions](../architecture.md#Technology-Stack-Details)
- [Architecture: Real-Time Updates Pattern](../architecture.md#Pattern-1-Parallel-AI-Pipeline)
- [Architecture: Cost Optimization](../architecture.md#Cost-Optimization)
- [Story 1.4: Database Schema](./1-4-create-database-schema-in-convex.md)
- [Story 2.1: Email/Password Registration](./2-1-email-password-registration.md) (subscription creation)
- [Convex Real-Time Queries](https://docs.convex.dev/client/react/usequery)
- [Convex Cron Jobs](https://docs.convex.dev/scheduling/cron-jobs)

### Learnings from Previous Stories

**From Story 1.4 (Database Schema)**:
- subscriptions table structure defined
- Fields: userId, tier, blogsUsed, blogsLimit, quotaResetDate
- Indexes: by_userId, by_quotaResetDate

**From Story 2.1 (Email/Password Registration)**:
- Auto-create subscription on signup
- Default: tier=free, blogsUsed=0, blogsLimit=3
- quotaResetDate set to first day of next month

**Key Pattern**: Convex Real-Time Subscriptions
```typescript
// Component automatically rerenders when data changes
const usage = useQuery(api.subscriptions.getCurrentUsage);

// Usage updates instantly when mutation runs
await incrementBlogsUsed();
// → usage data updates
// → Component rerenders
// → User sees new "2/3 blogs used"
```

No polling, no manual refresh, no WebSocket setup needed.

## Dev Agent Record

### Context Reference

<!-- Story context XML will be added by story-context workflow -->

### Agent Model Used

_To be filled by DEV agent during implementation_

### Debug Log References

_To be filled by DEV agent during implementation_

### Completion Notes List

_To be filled by DEV agent after implementation_

### File List

_To be filled by DEV agent after implementation_

---

**Change Log**:
- 2025-11-14: Initial story creation (SM agent - Bob)
