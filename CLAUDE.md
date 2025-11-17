# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**bloggarden (blogo)** - An AI-powered blog generation platform built for a 48-hour hackathon. Generate SEO-optimized, citation-backed blog posts with AI-generated hero images, schedule them on a visual calendar, and auto-publish to GitHub repositories (Next.js, Astro, or Nuxt).

**Stack:**
- Frontend: TanStack Start 1.132.2 (full-stack React framework with SSR)
- Backend: Convex 1.29.1 (real-time database + serverless functions)
- Auth: Better Auth + GitHub OAuth
- AI: OpenRouter (Claude Haiku 4.5), Firecrawl (source research), Gemini 2.5 Flash (hero images)
- Storage: Cloudflare R2 for images
- Deployment: Netlify

## Development Commands

```bash
# Start development (runs both Convex and web server)
npm run dev

# Start only web server
npm run dev:web

# Start only Convex backend
npm run dev:convex

# Type checking (watch mode)
npm run dev:ts

# Build for production
npm run build

# Lint and type check
npm run lint

# Run tests
npm run test

# Deploy Convex backend
npx convex deploy

# Push and deploy (workflow)
npm run build                 # First build locally to catch errors
# Fix any errors found
git add .
git commit -m "message"
git push                      # Triggers Netlify deployment
# Check live site for issues
```

## Project Architecture

### Core Stack Integration

**TanStack Start + Convex Pattern:**
- Routes in `src/routes/` with file-based routing
- Convex backend in `convex/` directory
- Real-time subscriptions via `useQuery(api.*)` hooks
- Mutations via `useMutation(api.*)`
- Actions for external API calls

**Better Auth + Convex:**
- Auth configured in `convex/auth.config.ts` and `convex/auth.ts`
- GitHub OAuth for repository access
- Session management handled by Better Auth
- User context available in all Convex functions

### Folder Structure

```
tanstack-start/
├── convex/                          # Backend (Convex serverless)
│   ├── actions/                     # External API calls
│   │   ├── ai/                      # OpenRouter, Firecrawl, Gemini
│   │   ├── github/                  # GitHub OAuth, repo operations
│   │   └── uploads/                 # R2 image uploads
│   ├── mutations/                   # Database writes
│   │   ├── blogs.ts                 # Blog CRUD operations
│   │   ├── github.ts                # GitHub connection management
│   │   └── ai.ts                    # AI generation triggers
│   ├── queries/                     # Real-time reads
│   │   ├── blogs.ts                 # Blog queries
│   │   ├── github.ts                # GitHub status queries
│   │   └── progress.ts              # Generation progress
│   ├── lib/                         # Shared utilities
│   ├── schema.ts                    # Database schema
│   ├── crons.ts                     # Scheduled functions
│   └── http.ts                      # HTTP endpoints
│
├── src/
│   ├── routes/                      # TanStack Router pages
│   │   ├── __root.tsx               # Root layout
│   │   ├── index.tsx                # Landing page
│   │   ├── login.tsx                # Login page
│   │   ├── signup.tsx               # Signup page
│   │   └── dashboard/               # Authenticated routes
│   │       ├── index.tsx            # Dashboard home
│   │       ├── generate.tsx         # Blog generation UI
│   │       ├── calendar.tsx         # Calendar scheduling
│   │       ├── drafts.tsx           # Drafts list
│   │       ├── blogs.tsx            # All blogs view
│   │       ├── blogs.$blogId.tsx    # Blog editor
│   │       └── settings.tsx         # Settings
│   │
│   ├── components/                  # React components
│   │   ├── ui/                      # shadcn/ui primitives
│   │   ├── calendar/                # Calendar components
│   │   ├── publish/                 # Publishing/deployment UI
│   │   └── settings/                # Settings components
│   │
│   ├── lib/                         # Frontend utilities
│   └── hooks/                       # Custom React hooks
│
├── docs/                            # Project documentation
│   ├── architecture.md              # System architecture
│   ├── epics.md                     # Epic breakdown
│   ├── sprint-artifacts/            # Epic 1-6 stories
│   └── sprint-artifacts2/           # Epic 7 stories
│
└── bmad/                            # BMAD methodology files
    └── bmm/                         # BMM module
        ├── agents/                  # Agent personas
        └── workflows/               # Workflow definitions
```

### Database Schema (Convex)

**Key Tables:**
- `users` - User accounts with subscription info
- `githubConnections` - GitHub OAuth tokens and repo config
- `blogs` - Blog posts with content, status, scheduling
- `generationProgress` - Real-time AI generation progress
- `deploymentFailures` - Publishing failure tracking

**Blog Status Flow:**
1. `draft` → User creates blog
2. `generating` → AI pipeline running
3. `scheduled` → Scheduled for future publish
4. `published` → Live on GitHub repo
5. `failed` → Generation/publishing failed

### AI Generation Pipeline

**Single Blog Flow (3 minutes):**
1. **Research (30%)** - Firecrawl searches for 5 credible sources
2. **Generate (70%)** - OpenRouter (Claude Haiku) writes 1500-2500 word blog
3. **Image (90%)** - Gemini generates hero image → uploads to R2
4. **Score (95%)** - Calculate SEO score (0-100)
5. **Save (100%)** - Store blog with all metadata

**Real-Time Progress:**
- Updates stored in `generationProgress` table
- Frontend subscribes via `useQuery(api.progress.get)`
- Shows phase, percentage, logs, ETA

### GitHub Publishing Flow

**Commit to Repository:**
1. User clicks "Publish" on blog
2. Backend builds MDX file with frontmatter
3. Resolves slug conflicts (adds `-2`, `-3`, etc.)
4. Commits via Octokit to configured repo
5. Stores commit SHA, path, live URL
6. Real-time progress: commit → build → deploy → live

**Multi-Framework Support:**
- Detects Next.js, Astro, or Nuxt from package.json
- Auto-validates content-collections configuration
- Generates framework-specific paths

### Calendar Scheduling System

**Features:**
- Month/week/list views with drag-and-drop
- Timezone-aware scheduling (browser TZ + override)
- Unscheduled panel with drag targets
- Status indicators (scheduled/published/failed)
- Cron runs every 60s to publish due blogs

**Scheduling Flow:**
1. Drag blog from unscheduled panel to date
2. Time picker modal opens (default 09:00)
3. Local time → UTC conversion
4. Stores in `scheduledFor` field
5. Cron triggers publish at scheduled time

## BMAD Development Methodology

This project follows the **BMAD (Build-Measure-Analyze-Deploy)** methodology with specialized AI agents for each role.

### Working as Dev Agent "Alicia"

**Agent Characteristics:**
- **Ultrathink Mode**: Think deeply before acting, consider edge cases
- **Implementation Focus**: Write production-ready code, not prototypes
- **Test-Driven**: Validate acceptance criteria before marking complete
- **Documentation**: Update story files with completion notes

**Dev Agent Workflow:**
1. Read story file from `docs/sprint-artifacts/` or `docs/sprint-artifacts2/`
2. Understand acceptance criteria and technical context
3. Implement tasks sequentially with validation
4. Write/update tests where applicable
5. Verify build passes: `npm run build`
6. Update story markdown with completion status and file changes
7. Commit with descriptive message

### Current Sprint Status

**Completed Epics:**
- ✅ Epic 1: Foundation & Project Setup
- ✅ Epic 2: Authentication & User Management
- ✅ Epic 3: GitHub Integration
- ✅ Epic 4: AI Generation Engine
- ✅ Epic 5: Content Management & Editing
- ✅ Epic 6: Calendar Scheduling System

**In Progress:**
- 🔄 Epic 7: Publishing & Deployment Automation (stories 7.1-7.4 in progress)
  - Core publish flow implemented
  - Remaining: email notifications, detailed failure UI

**To Draft:**
- ⏭️ Epic 8: Dashboard & Monitoring (needs story drafting)
  - Dashboard page exists but needs polish/refactoring

**Important Context:**
- **Hackathon deadline**: ~3 hours remaining
- **Priority**: Fix errors, ensure build passes, deploy to production
- **Strategy**: Some stories can be skipped if too complex
- **Deployed**: Already on Netlify + Convex production

### Epic 7 Status (Current Focus)

**Stories 7.1-7.4** are mostly complete but need:
- Backend publish action builds MDX and commits to GitHub ✅
- UI shows real-time deployment progress ✅
- Live site URL tracking and sharing ✅
- Failure tracking with retry buttons ✅

**Minor Issues to Fix:**
- Email notification templates (low priority)
- Detailed failure log UI (nice-to-have)
- Convex deploy blocked on env vars (needs R2, GitHub tokens)

## Key Architectural Patterns

### Real-Time Updates (Convex Subscriptions)

```typescript
// Subscribe to data (live updates, no polling)
const blogs = useQuery(api.blogs.list, { userId, status: "draft" });

// blogs === undefined while loading
if (blogs === undefined) return <Skeleton />;

// blogs updates automatically when data changes
return <BlogList blogs={blogs} />;
```

### Error Handling Pattern

```typescript
// Convex function errors
throw new ConvexError({
  code: "GITHUB_COMMIT_FAILED",
  message: "Failed to commit blog to GitHub",
  retryable: true,
});

// Frontend handling
try {
  await mutation({ blogId });
} catch (error) {
  toast.error(error.message);
  setLocalBlog(originalBlog); // Rollback optimistic update
}
```

### Date Handling (CRITICAL)

**Always use Unix timestamps (seconds) for storage:**
```typescript
// Store
const scheduledFor = Math.floor(Date.now() / 1000);

// Display
import { format } from 'date-fns';
const dateStr = format(scheduledFor * 1000, 'PPpp'); // "Nov 14, 2025, 10:30 AM"

// Timezone conversion
import { TZDate } from '@date-fns/tz';
const tzDate = new TZDate(`${dateStr}T${time}`, userTimezone);
const utcTimestamp = Math.floor(tzDate.getTime() / 1000);
```

### MDX Frontmatter Format

```yaml
---
title: "Blog Post Title"
description: "Meta description 150-160 chars"
date: "2025-11-14"
tags: ["ai", "blogging", "seo"]
image: "https://blogo-images.r2.dev/hero.webp"
seoScore: 94
published: true
---
```

## Common Tasks

### Fix Build Errors

```bash
# 1. Run build to see errors
npm run build

# 2. Common issues:
# - TypeScript errors: Fix type mismatches in code
# - Import errors: Check file paths, ensure exports exist
# - Convex schema: Run `npx convex dev` to sync types

# 3. Verify fix
npm run build  # Should complete without errors

# 4. Test locally
npm run dev
```

### Add New Convex Function

```typescript
// 1. Create file in convex/queries/, convex/mutations/, or convex/actions/
// 2. Import types
import { query } from './_generated/server';
import { v } from 'convex/values';

// 3. Define function
export const myQuery = query({
  args: { userId: v.id('users') },
  handler: async (ctx, args) => {
    // Implementation
    return await ctx.db.query('blogs')
      .withIndex('by_userId', q => q.eq('userId', args.userId))
      .collect();
  }
});

// 4. Run Convex dev to regenerate types
// npx convex dev

// 5. Use in frontend
// const data = useQuery(api.path.myQuery, { userId });
```

### Update Schema

```typescript
// 1. Edit convex/schema.ts
blogs: defineTable({
  // Add new field
  newField: v.string(),
  // ... existing fields
})
.index('by_userId', ['userId'])

// 2. Run Convex dev (auto-migrates)
npx convex dev

// 3. Update TypeScript types regenerate
// Check convex/_generated/dataModel.d.ts
```

### Add UI Component

```typescript
// 1. Use shadcn/ui when possible
import { Button } from '~/components/ui/button';

// 2. Create feature component in appropriate folder
// src/components/calendar/MyComponent.tsx

// 3. Use Convex hooks for data
import { useQuery, useMutation } from 'convex/react';
import { api } from '~/convex/_generated/api';

export function MyComponent() {
  const data = useQuery(api.blogs.list);
  const update = useMutation(api.blogs.update);

  // Implementation
}

// 4. Add to route
import { MyComponent } from '~/components/calendar/MyComponent';
```

## Environment Variables

**Required for full functionality:**
```bash
# Convex
VITE_CONVEX_URL=https://[deployment].convex.cloud
CONVEX_DEPLOYMENT=[deployment-id]

# Better Auth
BETTER_AUTH_SECRET=[32-char-random]
BETTER_AUTH_URL=https://blogo.netlify.app

# GitHub OAuth
GITHUB_CLIENT_ID=[from GitHub OAuth app]
GITHUB_CLIENT_SECRET=[from GitHub OAuth app]

# AI Services
OPENROUTER_API_KEY=[from OpenRouter]
FIRECRAWL_API_KEY=[from Firecrawl]
GOOGLE_GENAI_API_KEY=[from Google AI Studio]

# Cloudflare R2
R2_ACCESS_KEY_ID=[from Cloudflare]
R2_SECRET_ACCESS_KEY=[from Cloudflare]
R2_BUCKET_NAME=blogo-images
R2_ENDPOINT=[from Cloudflare]
```

Set in:
- Local: `.env.local` (gitignored)
- Convex: Dashboard → Settings → Environment Variables
- Netlify: Dashboard → Site settings → Environment variables

## Hackathon Workflow (Current Mode)

**Given 3 hours remaining, prioritize:**

1. **Fix Critical Errors**
   - Run `npm run build`
   - Fix TypeScript errors
   - Fix import errors
   - Ensure Convex types are synced

2. **Test Core Flows**
   - Login/Signup works
   - Generate blog works (check progress UI)
   - Calendar scheduling works
   - Publish to GitHub works (or fails gracefully)

3. **Polish Dashboard** (Epic 8)
   - Quick stats showing usage
   - Recent activity feed
   - One-click actions to generate/calendar
   - Clean, intuitive layout

4. **Deploy & Verify**
   - `git add . && git commit -m "message" && git push`
   - Wait for Netlify build
   - Test on live site
   - Fix any production-only issues

5. **Skip If Too Complex**
   - Advanced error recovery
   - Email notifications
   - Complex animations
   - Non-MVP features

## Working with Stories

**Story Location:**
- Epic 1-6: `docs/sprint-artifacts/*.md`
- Epic 7: `docs/sprint-artifacts2/*.md`

**Story Format:**
- Title with FR numbers
- User story (As a... I want... So that...)
- Acceptance criteria (Given/When/Then format)
- Technical notes and implementation details
- Validation report (if completed)

**When Implementing:**
1. Read full story including acceptance criteria
2. Check technical notes for constraints
3. Implement incrementally, testing as you go
4. Update story markdown with completion status
5. List files created/modified
6. Add any notes for next developer

## Debugging Tips

**Convex Functions Not Found:**
```bash
# Regenerate Convex types
npx convex dev
# Check convex/_generated/api.d.ts for exported functions
```

**Build Fails on Windows:**
```bash
# Use forward slashes in imports
import { api } from '~/convex/_generated/api'; # Good
import { api } from '~\convex\_generated\api'; # Bad
```

**Real-Time Updates Not Working:**
```typescript
// Ensure using useQuery (not useAction)
const data = useQuery(api.blogs.list); // ✅ Real-time
const data = useAction(api.blogs.list); // ❌ Wrong
```

**TypeScript Errors After Schema Change:**
```bash
# 1. Stop all dev servers
# 2. Run Convex dev to regenerate
npx convex dev
# 3. Restart web server
npm run dev:web
```

## Code Style

**Naming Conventions:**
- Components: `BlogCard.tsx`, `CalendarGrid.tsx` (PascalCase)
- Hooks: `useAuth.ts`, `useBlogs.ts` (camelCase, "use" prefix)
- Convex functions: `generateBlog.ts`, `updateScheduledFor` (camelCase)
- Constants: `MAX_BLOGS_FREE`, `FREE_TIER_LIMIT` (UPPER_SNAKE_CASE)

**Import Order:**
```typescript
// 1. React
import { useState } from 'react';

// 2. Third-party
import { useQuery } from 'convex/react';

// 3. Local components
import { Button } from '~/components/ui/button';

// 4. Types
import type { Blog } from '~/convex/_generated/dataModel';

// 5. Convex API
import { api } from '~/convex/_generated/api';
```

**Absolute Imports:**
- Always use `~/` for `src/` directory
- Never use relative paths like `../../components/ui/button`

## Testing Strategy

**For hackathon MVP:**
- ✅ Manual testing of core flows
- ✅ Build passes without errors
- ✅ Unit tests for pure functions (SEO score, date utils)
- ⏭️ Integration tests (defer to post-hackathon)
- ⏭️ E2E tests (defer to post-hackathon)

**Running Tests:**
```bash
npm run test  # Vitest
```

## Critical Reminders

1. **Always run `npm run build` before committing** - catches errors early
2. **Convex functions must be synced** - run `npx convex dev` when schema changes
3. **Dates are Unix timestamps (seconds)** - not milliseconds, not Date objects
4. **Use useQuery for real-time data** - not useAction or manual fetch
5. **Status flow matters** - don't skip status transitions (draft → generating → scheduled → published)
6. **Hackathon priority** - working features > perfect code
7. **Test on live site** - production environment may differ from local

## Resources

- Architecture: `docs/architecture.md` - Complete system design
- Epics: `docs/epics.md` - All functional requirements
- Stories: `docs/sprint-artifacts/*.md` - Implementation details
- TanStack Start: https://tanstack.com/start
- Convex: https://docs.convex.dev/
- Better Auth: https://www.better-auth.com/

---

**Agent Mode: Dev Agent "Alicia"**
- Think deeply (ultrathink mode)
- Implement production-ready code
- Validate before marking complete
- Document changes in story files
- Prioritize hackathon deadline
- Skip complexity if needed for MVP
