# UX Design Specification: blogo

**Project:** blogo - AI-Powered Blog Generator  
**Designer:** Sally (UX Designer Agent)  
**Date:** 2025-11-14  
**Version:** 1.0 (MVP Scope)  
**Based On:** Product Brief (2025-11-14)

---

## Executive Summary

This UX Design Specification defines the user experience, interface design, and interaction patterns for **blogo** - an AI-powered blog generator that combines SEO optimization, content generation, and automated publishing in one seamless platform.

**Design Philosophy:** "Vercel magic" for blogging - make complex workflows feel effortless through real-time feedback, progressive disclosure, and delightful micro-interactions.

**Core UX Principle:** Every user action should provide immediate visual feedback, build confidence through transparency, and minimize cognitive load through smart defaults.

---

## Table of Contents

1. [User Research & Personas](#user-research--personas)
2. [Information Architecture](#information-architecture)
3. [User Flows](#user-flows)
4. [Screen Designs & Wireframes](#screen-designs--wireframes)
5. [Design System](#design-system)
6. [Interaction Patterns](#interaction-patterns)
7. [Responsive Design](#responsive-design)
8. [Accessibility](#accessibility)
9. [Micro-interactions & Animations](#micro-interactions--animations)
10. [Success Metrics](#success-metrics)

---

## User Research & Personas

### Primary Persona: "Startup Sam"

**Demographics:**
- Age: 28
- Role: Solo Founder / Technical Marketer
- Location: San Francisco, CA
- Technical Skill: High (uses GitHub daily)

**Context:**
- Building SaaS product while trying to grow organic traffic
- Spends 2 hours/week on content (wishes it was more)
- Currently paying $79/month for Surfer SEO (considers it expensive)
- Blogs inconsistently: 1-2x/month instead of target 3x/week

**Goals:**
1. Publish 12+ SEO-optimized blogs per month without hiring writers
2. Maintain consistent posting schedule to improve rankings
3. Spend <1 hour/week on content strategy
4. Track SEO performance and prove ROI

**Pain Points:**
- "I don't have time to research keywords and optimize every post"
- "Manual publishing to my Next.js site is tedious and error-prone"
- "I know what to write about, just need it done efficiently"
- "Can't afford to pay $100-200 per blog post to freelancers"

**Technical Context:**
- Uses: VS Code, GitHub, Netlify, Vercel, Linear, Notion
- Comfortable with: OAuth flows, command line, markdown/MDX
- Expects: Real-time updates, keyboard shortcuts, dark mode
- Frustrated by: Loading spinners without progress, unclear errors

**Success Looks Like:**
- Dashboard shows 12 scheduled blogs for next month
- SEO score >85 on all generated content
- Organic traffic growing 20% month-over-month
- Spending 10 minutes/week on content instead of 2 hours

**UX Needs:**
- **Speed:** No action should take >3 seconds to show feedback
- **Transparency:** Show what AI is doing in real-time
- **Control:** Easy editing before publish (trust but verify)
- **Confidence:** Visual proof that content is live (GitHub commit hash, live URL)

---

### Secondary Persona: "Agency Alicia"

**Demographics:**
- Age: 35
- Role: Digital Marketing Agency Owner
- Location: Austin, TX
- Team Size: 4 people (2 marketers, 1 designer, 1 dev)

**Context:**
- Managing 8 client blogs simultaneously
- Producing 25-30 blogs/month across all clients
- Paying freelancers $150/post average = $4,500/month cost
- Clients expect consistent quality + measurable SEO results

**Goals:**
1. Scale to 15+ clients without hiring more writers
2. Reduce content costs by 70%+ while maintaining quality
3. Standardize workflow across all client sites
4. White-label solution for client dashboards (future)

**Pain Points:**
- "Freelancers are inconsistent - quality varies wildly"
- "Each client has different tech stack (WordPress, Next.js, Webflow) - chaos"
- "Manual SEO optimization per client takes too long"
- "Need to show ROI to retain clients - need analytics"

**Technical Context:**
- Uses: Notion, Slack, Google Analytics, Ahrefs
- Comfortable with: SaaS tools, light GitHub usage
- Expects: Team collaboration, role-based access, reporting
- Frustrated by: Siloed tools, manual data entry, no accountability

**Success Looks Like:**
- Dashboard showing all 8 clients with scheduled content pipeline
- Reducing costs from $4,500/month to $800/month
- Consistent SEO scores (85+) across all client blogs
- Monthly reports showing traffic growth per client

**UX Needs:**
- **Multi-account:** Switch between client views easily
- **Bulk Actions:** Generate/schedule for multiple clients at once
- **Reporting:** Export performance data for client presentations
- **Collaboration:** Team members can review/edit before publish

---

### User Empathy Map

**What Users Think:**
- "This better not waste my time like other AI tools"
- "Will the content actually rank, or is it AI garbage?"
- "I hope the GitHub integration doesn't break my site"
- "Can I trust this to auto-publish without checking every time?"

**What Users Feel:**
- **Skeptical:** AI content has bad reputation
- **Hopeful:** Could solve a real pain point
- **Anxious:** Concerned about quality and control
- **Time-starved:** Desperate for efficient solutions

**What Users Say:**
- "Show me it works first, then I'll consider paying"
- "I need to edit before publishing - give me control"
- "The real-time progress is cool, but does it actually work?"
- "If this saves me even 3 hours/week, it's worth it"

**What Users Do:**
- Test with free tier first (trust but verify)
- Edit AI content heavily initially (lack trust)
- Check GitHub commits to verify it's working
- Compare SEO scores to their manual blogs

**Design Implications:**
1. **Show, don't tell:** Demonstrate quality immediately
2. **Progressive trust:** Start with control, automate as trust builds
3. **Transparency:** Expose all AI decisions (sources, scores, reasoning)
4. **Proof:** Link to live GitHub commits, show real URLs

---

## Information Architecture

### Site Map (MVP)

```
blogo/
├── / (Landing Page)
│   ├── Hero: "Generate 5 SEO blogs in 10 minutes"
│   ├── Demo Video: Full workflow walkthrough
│   ├── Features: GitHub-native, Batch Gen, Calendar, Real-time UI
│   ├── Pricing: Free (3/mo), Pro ($10/mo, 50 blogs)
│   └── CTA: "Start Free" → /signup
│
├── /signup
│   ├── Email + Password (Better Auth)
│   └── → Redirect to /onboarding
│
├── /login
│   └── Email + Password → /dashboard
│
├── /onboarding (First-time users only)
│   ├── Step 1: Welcome + Value Prop
│   ├── Step 2: Connect GitHub (OAuth popup)
│   ├── Step 3: Select Repository
│   └── → Redirect to /dashboard
│
├── /dashboard (Main App)
│   ├── Header
│   │   ├── Logo + Nav
│   │   ├── Usage Stats: "15/50 blogs used"
│   │   └── User Menu: Settings, Billing, Logout
│   │
│   ├── Sidebar
│   │   ├── Dashboard (overview)
│   │   ├── Generate (new blog)
│   │   ├── Calendar (scheduled posts)
│   │   ├── Drafts (unpublished)
│   │   ├── Published (history)
│   │   └── Settings
│   │
│   └── Main Content Area
│       ├── Dashboard View (default)
│       │   ├── Quick Stats Cards: Blogs this month, Scheduled, Published
│       │   ├── Recent Activity Feed
│       │   ├── Calendar Preview (next 7 days)
│       │   └── CTA: "Generate New Blog"
│       │
│       ├── Generate View
│       │   ├── Single Generation
│       │   │   ├── Topic Input
│       │   │   ├── Category Dropdown
│       │   │   └── Generate Button → Real-time Progress
│       │   │
│       │   └── Batch Generation
│       │       ├── Multi-topic Input (5-10 topics)
│       │       ├── Category + Style Options
│       │       └── Generate All → Parallel Progress Bars
│       │
│       ├── Calendar View
│       │   ├── Month Navigation
│       │   ├── Calendar Grid (drag-and-drop)
│       │   ├── Sidebar: Unscheduled blogs (drag to date)
│       │   └── Legend: Scheduled (blue), Published (green), Failed (red)
│       │
│       ├── Editor View (when editing a blog)
│       │   ├── TipTap Rich Text Editor
│       │   ├── Right Sidebar: SEO Score, Metadata, Image Settings
│       │   ├── Bottom Bar: Save Draft, Schedule, Publish Now
│       │   └── Live Preview Toggle
│       │
│       ├── Drafts View
│       │   ├── Grid/List Toggle
│       │   ├── Blog Cards: Title, SEO Score, Date Created
│       │   └── Actions: Edit, Schedule, Delete
│       │
│       ├── Published View
│       │   ├── Grid/List Toggle
│       │   ├── Blog Cards: Title, Publish Date, Live URL
│       │   └── Actions: View Live, Duplicate, Archive
│       │
│       └── Settings View
│           ├── GitHub Connection Status
│           ├── Writing Style Preferences
│           ├── Default Category
│           ├── Guardrails (topics to avoid)
│           └── Billing Settings
│
├── /billing
│   ├── Current Plan: Free/Pro
│   ├── Usage This Month: Progress bar
│   ├── Upgrade Options (if Free)
│   └── Payment Method (Autumn integration)
│
└── /blog/:id (Public Preview - Optional MVP)
    └── Rendered blog preview before publish
```

### Navigation Patterns

**Primary Navigation (Sidebar):**
- Always visible on desktop (collapsible on mobile)
- Icons + Labels for clarity
- Active state clearly indicated
- Keyboard shortcuts (CMD+1 for Dashboard, CMD+2 for Generate, etc.)

**Secondary Navigation (Header):**
- User account menu (top-right)
- Usage indicator (always visible for awareness)
- Notifications bell (future: "Blog published successfully")

**Contextual Navigation:**
- Editor: Back to Drafts, Save, Publish buttons
- Calendar: Month picker, filter by status
- Blog cards: Hover actions (Edit, Schedule, Delete)

### Content Hierarchy

**Dashboard (Information Priority):**
1. **Primary:** Quick action CTA ("Generate New Blog")
2. **Secondary:** This week's calendar preview
3. **Tertiary:** Usage stats, recent activity

**Generate View:**
1. **Primary:** Topic input field (focus state on load)
2. **Secondary:** Batch options toggle
3. **Tertiary:** Advanced settings (category, style)

**Calendar View:**
1. **Primary:** Current month grid
2. **Secondary:** Unscheduled blogs sidebar
3. **Tertiary:** Month navigation, filters

**Editor View:**
1. **Primary:** Content editor (largest screen space)
2. **Secondary:** SEO score widget (right sidebar)
3. **Tertiary:** Metadata fields (title, description)

---

## User Flows

### Flow 1: First-Time User Onboarding (15 minutes)

**Goal:** Get user from signup to first published blog with minimal friction.

**Steps:**

1. **Landing Page → Signup**
   - User sees demo: "Generate 5 blogs in 10 minutes"
   - Clicks "Start Free" CTA
   - Form: Email + Password (no credit card)
   - Submits → Account created

2. **Welcome Screen**
   - Headline: "Welcome to blogo, {user_name}!"
   - Sub: "Let's get your first AI blog published in 5 minutes"
   - CTA: "Connect GitHub" (primary button)
   - Skip link: "I'll do this later" (goes to empty dashboard)

3. **GitHub OAuth (Critical Path)**
   - Clicks "Connect GitHub" → OAuth popup opens
   - GitHub login (if not authenticated)
   - Authorization screen: "blogo wants to access your repos"
   - User clicks "Authorize" → Popup closes
   - Success state: ✅ "GitHub connected!"
   - Repository selector appears

4. **Select Repository**
   - Dropdown shows user's GitHub repos
   - Auto-detect framework from package.json
   - Display: "Detected: Next.js 15 with content-collections ✅"
   - CTA: "Continue" → Redirect to Generate view

5. **First Blog Generation**
   - Pre-filled topic suggestion: "10 AI Tools to Boost Productivity"
   - Category auto-selected: "Tech" (based on repo detection)
   - CTA: "Generate Blog" (pulsing animation for attention)
   - User clicks → Real-time progress UI appears

6. **Real-Time Progress (3 minutes)**
   - Phase 1: "Analyzing topic..." (15%, 10s)
   - Phase 2: "Searching credible sources..." (40%, 30s)
   - Phase 3: "Generating SEO-optimized content..." (70%, 90s)
   - Phase 4: "Creating hero image..." (90%, 20s)
   - Phase 5: "Finalizing..." (100%, 5s)
   - Success: "Blog ready! SEO Score: 94/100 ✅"

7. **Review in Editor**
   - Auto-opens in TipTap editor
   - Tooltip: "Review and edit before publishing"
   - SEO score prominently displayed
   - Sources cited at bottom
   - CTA: "Publish Now" or "Schedule"

8. **Publish Decision**
   - User chooses "Publish Now"
   - Confirmation modal: "Publish to GitHub now?"
   - Shows: Repo name, branch, commit message preview
   - User confirms → Deployment progress

9. **Deployment Progress (1 minute)**
   - "Committing to GitHub..." ✅
   - "Netlify build triggered..." ✅
   - "Deploying..." (progress bar)
   - "Live in 45 seconds" ✅
   - Success: "Blog published! 🎉"

10. **Success State**
    - Confetti animation 🎉
    - Link to live blog post
    - Dashboard shows: "49 more blogs this month on Pro plan"
    - CTA: "Generate 5 more" or "Schedule next week's content"

**Decision Points:**
- **Skip GitHub:** User can skip, but dashboard shows persistent "Connect GitHub to publish" banner
- **Edit heavily:** If user edits >50% of content, prompt: "Want to adjust AI style?"
- **Publish later:** Saves to Drafts, shows calendar scheduling option

**Error Handling:**
- **GitHub OAuth fails:** "Couldn't connect. Try again" + link to troubleshoot
- **Generation fails:** "Oops! Try a different topic" + refund credits
- **Deployment fails:** "Committed to GitHub, but build failed. Check Netlify logs"

---

### Flow 2: Returning User - Batch Generation (5 minutes)

**Goal:** Power user generates 5 blogs and schedules for next week.

**Steps:**

1. **Dashboard → Generate**
   - User clicks "Generate" in sidebar (CMD+2)
   - Toggle to "Batch Mode"
   - Input field expands to 5 rows

2. **Input Topics**
   - Enters 5 topics:
     - "AI trends in 2026"
     - "How to build a SaaS MVP in 2 weeks"
     - "Best no-code tools for startups"
     - "SEO strategies for technical blogs"
     - "Monetizing developer blogs"
   - Category: "Tech" (remembered from profile)
   - Clicks "Generate All"

3. **Parallel Progress (3 minutes)**
   - 5 progress bars appear, updating in real-time
   - Each shows: Phase, percentage, estimated time
   - Blogs complete at different times (parallel execution)
   - Success: "5 blogs ready! Average SEO Score: 91/100"

4. **Bulk Actions**
   - Grid view shows 5 blog cards
   - Actions: "Schedule All" or "Edit Individually"
   - User clicks "Schedule All"

5. **Calendar Scheduling**
   - Calendar opens with 5 blogs in sidebar
   - User drags to dates:
     - Blog 1 → Next Monday
     - Blog 2 → Wednesday
     - Blog 3 → Friday
     - Blog 4 → Following Monday
     - Blog 5 → Following Wednesday
   - Visual feedback: Dates highlight as blogs are dragged
   - CTA: "Confirm Schedule"

6. **Confirmation**
   - Modal: "Schedule 5 blogs for next 2 weeks?"
   - Shows: List of blogs with publish dates/times
   - User confirms → Convex scheduled functions created

7. **Success State**
   - Calendar view shows all 5 scheduled (blue indicators)
   - Dashboard stat updates: "5 blogs scheduled this month"
   - Toast notification: "Blogs will auto-publish on schedule"

**Power User Shortcuts:**
- CMD+B for Batch Mode
- CMD+Enter to generate
- Arrow keys to navigate calendar
- Drag-and-drop for scheduling

---

### Flow 3: Editing Before Publish (4 minutes)

**Goal:** User wants to refine AI-generated content before publishing.

**Steps:**

1. **Drafts → Select Blog**
   - User clicks "Drafts" in sidebar
   - Sees blog card: "10 AI Tools to Boost Productivity"
   - SEO Score: 94/100 displayed
   - Clicks "Edit" → Opens editor

2. **TipTap Editor**
   - Full-screen editor mode
   - Left: Rich text content
   - Right: SEO sidebar (score, metadata, image settings)
   - Bottom: Action bar (Save, Schedule, Publish)

3. **Editing Actions**
   - User edits headline: "10 AI Tools..."
   - Adds personal anecdote in intro paragraph
   - Replaces one image (clicks "Upload" or "Regenerate with AI")
   - SEO score updates in real-time: 94 → 96

4. **Save Draft**
   - Auto-saves every 10 seconds (indicator in bottom-right)
   - Manual save: CMD+S
   - Toast: "Draft saved"

5. **Publish Decision**
   - User clicks "Schedule" in bottom bar
   - Calendar picker appears
   - Selects next Monday, 9:00 AM
   - Confirms → Blog scheduled

6. **Return to Drafts**
   - Blog removed from drafts, appears in calendar
   - Toast: "Scheduled for Monday, Nov 18 at 9:00 AM"

**Editor Features:**
- **Formatting:** Bold, italic, headings, lists, code blocks
- **Media:** Upload images, embed YouTube, regenerate AI images
- **SEO Tools:** Keyword density checker, readability score
- **Preview:** Toggle between edit and rendered view

---

### Flow 4: Monitoring Scheduled Content (Passive)

**Goal:** User checks dashboard to see what's publishing soon.

**Steps:**

1. **Login → Dashboard**
   - User opens app
   - Dashboard shows:
     - Quick stats: "3 blogs publishing this week"
     - Calendar preview: Next 7 days with scheduled posts
     - Recent activity: "Blog published 2 hours ago"

2. **View Calendar**
   - Clicks "Calendar" in sidebar
   - Month view with color-coded indicators:
     - Blue: Scheduled
     - Green: Published successfully
     - Red: Failed (with error icon)
   - Hovers over date → Tooltip shows blog title

3. **Check Failed Publish**
   - Sees red indicator on Nov 15
   - Clicks date → Sidebar shows error details
   - Error: "Netlify build failed - missing image file"
   - Actions: "Retry Publish" or "Edit & Fix"

4. **Retry Publish**
   - Clicks "Retry Publish"
   - Deployment progress appears again
   - Success: Red → Green, "Published successfully!"

**Notification Strategy:**
- Email: Daily digest of scheduled/published blogs
- In-app: Toast when blog publishes (if user is online)
- Mobile: Push notification (future)

---

## Screen Designs & Wireframes

### Landing Page

**Layout (Desktop):**
```
+------------------------------------------------------------------+
|  Logo                   Features | Pricing | Login | Start Free |
+------------------------------------------------------------------+
|                                                                  |
|        Generate 5 SEO-Optimized Blogs in 10 Minutes             |
|        [Large headline, center-aligned]                          |
|                                                                  |
|        The only AI blog generator with SEO optimization,         |
|        GitHub publishing, and calendar scheduling combined.      |
|                                                                  |
|        [Start Free - 3 blogs/month] [Watch Demo →]              |
|                                                                  |
|        [Hero Video: Demo of full workflow, 90 seconds]          |
|                                                                  |
+------------------------------------------------------------------+
|                                                                  |
|  How It Works (3 Steps)                                          |
|  +------------------+ +------------------+ +------------------+  |
|  | 1. Connect GitHub| | 2. Generate      | | 3. Auto-Publish  |  |
|  | OAuth in 10s     | | 5 blogs in 3 min | | On schedule      |  |
|  | [Icon]           | | [Icon]           | | [Icon]           |  |
|  +------------------+ +------------------+ +------------------+  |
|                                                                  |
+------------------------------------------------------------------+
|                                                                  |
|  Features (Grid: 2x3)                                            |
|  - GitHub-Native: Works with Next.js, Astro, Nuxt               |
|  - Batch Generation: Parallel AI content creation               |
|  - Calendar Scheduling: Set it and forget it                    |
|  - Real-Time UI: Vercel-style deployment tracking               |
|  - SEO Optimization: Scores 85+ automatically                   |
|  - Credible Sources: Citations from Firecrawl                   |
|                                                                  |
+------------------------------------------------------------------+
|                                                                  |
|  Pricing                                                         |
|  +------------------------+  +------------------------+          |
|  | Free                   |  | Pro                    |          |
|  | $0/month               |  | $10/month              |          |
|  | - 3 blogs/month        |  | - 50 blogs/month       |          |
|  | - All features         |  | - All features         |          |
|  | - No credit card       |  | - Priority support     |          |
|  | [Start Free]           |  | [Upgrade]              |          |
|  +------------------------+  +------------------------+          |
|                                                                  |
+------------------------------------------------------------------+
|  Footer: Links, Social, Legal                                   |
+------------------------------------------------------------------+
```

**Visual Design Notes:**
- **Hero Section:**
  - Gradient background (purple to blue, modern SaaS aesthetic)
  - Large, bold headline (60px font size)
  - Video player with auto-play muted (users can unmute)
  - CTAs: Primary (Start Free, larger), Secondary (Watch Demo, outline button)

- **How It Works:**
  - Icons: GitHub logo, AI sparkle, Calendar
  - Step numbers in circles
  - Connecting lines between steps (visual flow)

- **Features:**
  - Grid layout, 2 columns on desktop
  - Icons for each feature (shadcn UI icons)
  - Short descriptions (2 sentences max)

- **Pricing:**
  - Cards with subtle shadow
  - Free tier: Light background
  - Pro tier: Gradient border (highlights value)
  - Clear feature comparison

---

### Dashboard (Default View)

**Layout (Desktop):**
```
+----------------------+------------------------------------------------+
| Logo                 |  Dashboard     [Search]    15/50 blogs  [User] |
+----------------------+------------------------------------------------+
| [Sidebar]            | [Main Content Area]                            |
|                      |                                                |
| 🏠 Dashboard         | Quick Actions                                  |
| ✨ Generate          | +--------------------------------------------+ |
| 📅 Calendar          | |  [Generate New Blog]  [Batch Generate]    | |
| 📝 Drafts (3)        | +--------------------------------------------+ |
| ✅ Published         |                                                |
| ⚙️ Settings          | This Week's Schedule                           |
|                      | +--------------------------------------------+ |
| [Upgrade to Pro]     | | Mon 11/18: "AI Tools to Boost Productivity"| |
|                      | | Wed 11/20: "Building SaaS MVPs"            | |
|                      | | Fri 11/22: "Best No-Code Tools"            | |
|                      | +--------------------------------------------+ |
|                      |                                                |
| GitHub: Connected ✅ | Recent Activity                                |
| Repo: mysite/blog    | • Blog published 2 hours ago                   |
|                      | • 5 blogs generated yesterday                  |
|                      | • Scheduled 3 blogs for next week              |
|                      |                                                |
|                      | Quick Stats                                    |
|                      | +----------+ +----------+ +----------+         |
|                      | | This     | | Sched-   | | Pub-     |         |
|                      | | Month    | | uled     | | lished   |         |
|                      | | 15 blogs | | 5 blogs  | | 10 blogs |         |
|                      | +----------+ +----------+ +----------+         |
+----------------------+------------------------------------------------+
```

**Component Breakdown:**

1. **Header (Fixed Position):**
   - Logo (left, clickable → Dashboard)
   - Page title: "Dashboard" (breadcrumb for sub-pages)
   - Search bar: "Search blogs..." (CMD+K shortcut)
   - Usage indicator: "15/50 blogs" (progress bar on hover)
   - User menu: Avatar → Settings, Billing, Logout

2. **Sidebar (Fixed Position, Collapsible on Mobile):**
   - Navigation items with icons
   - Badge counters (Drafts: 3, Published: 10)
   - GitHub connection status at bottom
   - Upgrade CTA (if free tier)

3. **Main Content (Scrollable):**
   - **Quick Actions:** Large buttons for primary tasks
   - **This Week's Schedule:** Next 7 days, shows blog titles + dates
   - **Recent Activity:** Timeline of recent actions
   - **Quick Stats:** Cards with key metrics

**Interaction States:**
- **Sidebar hover:** Highlight background, cursor pointer
- **Quick Action hover:** Slight scale-up (1.02x), shadow increase
- **Schedule item hover:** Show preview tooltip with blog excerpt
- **Stats card hover:** Show trend graph (future feature)

---

### Generate View (Single Blog)

**Layout (Desktop):**
```
+----------------------+------------------------------------------------+
| [Sidebar]            | Generate New Blog                              |
+----------------------+------------------------------------------------+
|                      | Topic                                          |
|                      | +--------------------------------------------+ |
|                      | | What should your blog be about?            | |
|                      | | [Large text input, placeholder visible]    | |
|                      | +--------------------------------------------+ |
|                      |                                                |
|                      | Category                                       |
|                      | [Dropdown: Tech | Lifestyle | Business | ...]  |
|                      |                                                |
|                      | Writing Style (Optional)                       |
|                      | [Dropdown: Professional | Casual | Technical]  |
|                      |                                                |
|                      | [Advanced Options ▼] (Collapsed by default)    |
|                      |                                                |
|                      | +--------------------------------------------+ |
|                      | |  [Generate Blog] ✨                         | |
|                      | +--------------------------------------------+ |
|                      |                                                |
|                      | Or switch to Batch Mode → [Toggle]             |
+----------------------+------------------------------------------------+
```

**After clicking "Generate Blog":**
```
+----------------------+------------------------------------------------+
| [Sidebar]            | Generating Blog...                             |
+----------------------+------------------------------------------------+
|                      | +--------------------------------------------+ |
|                      | | Progress: 60%                              | |
|                      | | [====================----------------]      | |
|                      | +--------------------------------------------+ |
|                      |                                                |
|                      | Current Phase: Searching credible sources...   |
|                      |                                                |
|                      | Live Log:                                      |
|                      | +--------------------------------------------+ |
|                      | | ✅ Analyzed topic "AI Tools to Boost..."    | |
|                      | | 🔍 Found 8 authoritative sources           | |
|                      | | 📝 Generating 1,800-word post...            | |
|                      | | ⏳ Estimated time: 2 minutes                | |
|                      | +--------------------------------------------+ |
|                      |                                                |
|                      | [Cancel] (abort generation)                    |
+----------------------+------------------------------------------------+
```

**Success State:**
```
+----------------------+------------------------------------------------+
| [Sidebar]            | Blog Ready! 🎉                                 |
+----------------------+------------------------------------------------+
|                      | Title: "10 AI Tools to Boost Productivity"     |
|                      | SEO Score: 94/100 ✅                           |
|                      | Word Count: 1,847 words                        |
|                      | Sources: 8 cited                               |
|                      |                                                |
|                      | [Edit in Editor] [Schedule] [Publish Now]      |
|                      |                                                |
|                      | Preview:                                       |
|                      | +--------------------------------------------+ |
|                      | | [Hero Image]                               | |
|                      | | 10 AI Tools to Boost Productivity          | |
|                      | | In 2025, AI tools are revolutionizing...   | |
|                      | | [Read More ↓]                              | |
|                      | +--------------------------------------------+ |
+----------------------+------------------------------------------------+
```

**Design Details:**
- **Topic Input:** Large, prominent, auto-focus on page load
- **Progress Bar:** Smooth animation, shows percentage + phase
- **Live Log:** Auto-scrolls as new lines appear, subtle fade-in animation
- **Success State:** Confetti animation (brief, not overwhelming)
- **Preview Card:** Shows first 200 characters, hero image, clickable to expand

---

### Generate View (Batch Mode)

**Layout (Desktop):**
```
+----------------------+------------------------------------------------+
| [Sidebar]            | Batch Generate                                 |
+----------------------+------------------------------------------------+
|                      | Topics (5-10 blogs)                            |
|                      | +--------------------------------------------+ |
|                      | | 1. [Input: Topic 1]                        | |
|                      | | 2. [Input: Topic 2]                        | |
|                      | | 3. [Input: Topic 3]                        | |
|                      | | 4. [Input: Topic 4]                        | |
|                      | | 5. [Input: Topic 5]                        | |
|                      | +--------------------------------------------+ |
|                      | [+ Add Another Topic] (up to 10 max)           |
|                      |                                                |
|                      | Category (applies to all)                      |
|                      | [Dropdown: Tech]                               |
|                      |                                                |
|                      | Estimated Cost: $0.42 (5 blogs × $0.084)       |
|                      |                                                |
|                      | +--------------------------------------------+ |
|                      | |  [Generate All] ✨                          | |
|                      | +--------------------------------------------+ |
|                      |                                                |
|                      | Switch to Single Mode → [Toggle]               |
+----------------------+------------------------------------------------+
```

**During Batch Generation:**
```
+----------------------+------------------------------------------------+
| [Sidebar]            | Generating 5 Blogs...                          |
+----------------------+------------------------------------------------+
|                      | +--------------------------------------------+ |
|                      | | Blog 1: AI Tools...          [======] 90%  | |
|                      | | Blog 2: Building SaaS...     [====  ] 60%  | |
|                      | | Blog 3: No-Code Tools...     [===   ] 45%  | |
|                      | | Blog 4: SEO Strategies...    [==    ] 30%  | |
|                      | | Blog 5: Monetizing Blogs...  [=     ] 15%  | |
|                      | +--------------------------------------------+ |
|                      |                                                |
|                      | Overall Progress: 3/5 blogs complete           |
|                      |                                                |
|                      | [Cancel All] [View Completed]                  |
+----------------------+------------------------------------------------+
```

**Batch Success State:**
```
+----------------------+------------------------------------------------+
| [Sidebar]            | 5 Blogs Ready! 🎉                              |
+----------------------+------------------------------------------------+
|                      | Average SEO Score: 91/100 ✅                   |
|                      | Total Words: 9,234                             |
|                      |                                                |
|                      | +------------------+ +------------------+      |
|                      | | [Schedule All]   | | [Edit Individually]|    |
|                      | +------------------+ +------------------+      |
|                      |                                                |
|                      | Blog Cards (Grid View):                        |
|                      | +----------+ +----------+ +----------+         |
|                      | | Blog 1   | | Blog 2   | | Blog 3   |         |
|                      | | SEO: 94  | | SEO: 89  | | SEO: 92  |         |
|                      | | [Edit]   | | [Edit]   | | [Edit]   |         |
|                      | +----------+ +----------+ +----------+         |
|                      | +----------+ +----------+                      |
|                      | | Blog 4   | | Blog 5   |                      |
|                      | | SEO: 88  | | SEO: 90  |                      |
|                      | | [Edit]   | | [Edit]   |                      |
|                      | +----------+ +----------+                      |
+----------------------+------------------------------------------------+
```

**Design Details:**
- **Multi-topic Input:** Numbered list, each input auto-focuses on Add
- **Parallel Progress:** Stacked progress bars, update independently
- **Success Grid:** Blog cards with SEO scores prominently displayed
- **Bulk Actions:** "Schedule All" triggers calendar view with all 5 blogs

---

### Calendar View

**Layout (Desktop):**
```
+----------------------+------------------------------------------------+
| [Sidebar]            | Calendar - November 2025    [< October | Dec >]|
+----------------------+------------------------------------------------+
| [Nav items]          | +--------------------------------------------+ |
|                      | | Sun | Mon | Tue | Wed | Thu | Fri | Sat  | |
|                      | +--------------------------------------------+ |
|                      | | 1   | 2   | 3   | 4   | 5   | 6   | 7    | |
|                      | |     | 🔵  |     | 🔵  |     | 🟢  |      | |
|                      | +--------------------------------------------+ |
|                      | | 8   | 9   | 10  | 11  | 12  | 13  | 14   | |
|                      | |     |     |     |     |     |     |      | |
|                      | +--------------------------------------------+ |
|                      | | 15  | 16  | 17  | 18  | 19  | 20  | 21   | |
|                      | | 🔴  |     |     | 🔵  |     | 🔵  |      | |
|                      | +--------------------------------------------+ |
|                      | | 22  | 23  | 24  | 25  | 26  | 27  | 28   | |
|                      | | 🔵  |     |     |     |     |     |      | |
|                      | +--------------------------------------------+ |
|                      |                                                |
| Unscheduled (3)      | Legend:                                        |
| +----------------+   | 🔵 Scheduled | 🟢 Published | 🔴 Failed       |
| | Blog 1         |   |                                                |
| | SEO: 94        |   | Hover on date to see blog title                |
| | [Drag here]    |   |                                                |
| +----------------+   |                                                |
| | Blog 2         |   |                                                |
| | SEO: 89        |   |                                                |
| +----------------+   |                                                |
+----------------------+------------------------------------------------+
```

**Interaction: Dragging Blog to Date**
```
+----------------------+------------------------------------------------+
| [Sidebar]            | Calendar - November 2025                       |
+----------------------+------------------------------------------------+
|                      | | 18 [Hover State: Highlight border]         | |
|                      | | 🔵 → [Ghost image of blog card being       | |
|                      | |       dragged, semi-transparent]           | |
+----------------------+------------------------------------------------+
```

**Date Clicked (Sidebar Detail)**
```
+----------------------+------------------------------------------------+
| [Sidebar]            | November 18, 2025                              |
+----------------------+------------------------------------------------+
| Unscheduled (3)      | Scheduled Blogs:                               |
| [Blog cards...]      | +------------------------------------------+   |
|                      | | 9:00 AM                                  |   |
|                      | | "AI Tools to Boost Productivity"         |   |
|                      | | SEO: 94/100                              |   |
|                      | | [Edit] [Reschedule] [Delete]             |   |
|                      | +------------------------------------------+   |
|                      |                                                |
|                      | [+ Schedule Another Blog]                      |
+----------------------+------------------------------------------------+
```

**Design Details:**
- **Calendar Grid:** Each date is a drop target for drag-and-drop
- **Indicators:** Emoji circles (🔵🟢🔴) for visual clarity
- **Hover State:** Date highlights with border, shows time slots
- **Drag Feedback:** Ghost image follows cursor, snaps to date on drop
- **Time Picker:** Modal appears after drop: "Schedule for Nov 18 at [time picker]"

---

### Editor View (TipTap)

**Layout (Desktop):**
```
+----------------------+------------------------------------------------+
| [Sidebar]            | ← Back to Drafts          [Save] [Schedule]    |
+----------------------+------------------------------------------------+
|                      | +--------------------------------------------+ |
|                      | | [Rich Text Editor - Full Width]            | |
|                      | |                                            | |
|                      | | # 10 AI Tools to Boost Productivity        | |
|                      | |                                            | |
|                      | | [Hero Image]                               | |
|                      | |                                            | |
|                      | | In 2025, AI tools are revolutionizing how  | |
|                      | | we work. Here are 10 tools that can        | |
|                      | | dramatically improve your productivity...  | |
|                      | |                                            | |
|                      | | ## 1. Tool Name                            | |
|                      | | Description of tool...                     | |
|                      | |                                            | |
|                      | +--------------------------------------------+ |
+----------------------+-------------------------------+----------------+
| [Floating Toolbar]   | [Content continues...]       | [SEO Sidebar]  |
| B I U H Link Code    |                               | Score: 94/100  |
| Image Video          |                               | ✅ Excellent   |
+----------------------+-------------------------------+----------------+
```

**SEO Sidebar (Right):**
```
+-------------------------------+
| SEO Score                     |
| +---------------------------+ |
| | 94/100 ✅                  | |
| | [Progress bar: 94%]        | |
| +---------------------------+ |
|                               |
| Breakdown:                    |
| • Keyword Density: 9/10       |
| • Readability: 10/10          |
| • Structure: 9/10             |
| • Meta Data: 10/10            |
|                               |
| Metadata                      |
| Title: [Input]                |
| Description: [Textarea]       |
| Tags: [Multi-select]          |
|                               |
| Hero Image                    |
| [Thumbnail preview]           |
| [Upload New] [Regenerate AI]  |
|                               |
| Sources (8)                   |
| • Source 1 URL                |
| • Source 2 URL                |
| • [Show All]                  |
+-------------------------------+
```

**Bottom Action Bar:**
```
+------------------------------------------------------------------+
| Last saved: 2 minutes ago                 [Schedule] [Publish]  |
+------------------------------------------------------------------+
```

**Design Details:**
- **Editor:** Full TipTap integration, supports MDX syntax
- **Floating Toolbar:** Appears on text selection (formatting options)
- **SEO Score:** Real-time updates as user edits (debounced API calls)
- **Auto-save:** Every 10 seconds, indicator shows save status
- **Live Preview:** Toggle button to switch between edit/preview modes

---

### Drafts View

**Layout (Desktop - Grid View):**
```
+----------------------+------------------------------------------------+
| [Sidebar]            | Drafts (3 blogs)          [Grid] [List]        |
+----------------------+------------------------------------------------+
|                      | +----------+ +----------+ +----------+         |
|                      | | [Image]  | | [Image]  | | [Image]  |         |
|                      | | AI Tools | | SaaS MVP | | No-Code  |         |
|                      | | SEO: 94  | | SEO: 89  | | SEO: 92  |         |
|                      | | Nov 12   | | Nov 13   | | Nov 13   |         |
|                      | | [Edit]   | | [Edit]   | | [Edit]   |         |
|                      | | [Sched]  | | [Sched]  | | [Sched]  |         |
|                      | | [Delete] | | [Delete] | | [Delete] |         |
|                      | +----------+ +----------+ +----------+         |
+----------------------+------------------------------------------------+
```

**Layout (Desktop - List View):**
```
+----------------------+------------------------------------------------+
| [Sidebar]            | Drafts (3 blogs)          [Grid] [List]        |
+----------------------+------------------------------------------------+
|                      | +--------------------------------------------+ |
|                      | | [Img] AI Tools to Boost Productivity       | |
|                      | |       SEO: 94/100 | Nov 12, 2025           | |
|                      | |       [Edit] [Schedule] [Delete]           | |
|                      | +--------------------------------------------+ |
|                      | | [Img] Building SaaS MVPs in 2 Weeks        | |
|                      | |       SEO: 89/100 | Nov 13, 2025           | |
|                      | |       [Edit] [Schedule] [Delete]           | |
|                      | +--------------------------------------------+ |
|                      | | [Img] Best No-Code Tools for Startups      | |
|                      | |       SEO: 92/100 | Nov 13, 2025           | |
|                      | |       [Edit] [Schedule] [Delete]           | |
|                      | +--------------------------------------------+ |
+----------------------+------------------------------------------------+
```

**Design Details:**
- **Grid View:** 3 columns on desktop, 2 on tablet, 1 on mobile
- **List View:** Better for scanning, shows more metadata
- **Hover State:** Card elevates (shadow increases), actions appear
- **SEO Score:** Color-coded (Green >85, Yellow 70-84, Red <70)
- **Empty State:** "No drafts yet. Generate your first blog!"

---

### Published View

**Layout (Desktop - List View):**
```
+----------------------+------------------------------------------------+
| [Sidebar]            | Published (10 blogs)      [Grid] [List]        |
+----------------------+------------------------------------------------+
|                      | +--------------------------------------------+ |
|                      | | [Img] AI Tools to Boost Productivity       | |
|                      | |       Published: Nov 6, 2025               | |
|                      | |       🔗 https://mysite.com/blog/ai-tools  | |
|                      | |       [View Live] [Duplicate] [Archive]    | |
|                      | +--------------------------------------------+ |
|                      | | [Img] SEO Strategies for Technical Blogs   | |
|                      | |       Published: Nov 4, 2025               | |
|                      | |       🔗 https://mysite.com/blog/seo-...   | |
|                      | |       [View Live] [Duplicate] [Archive]    | |
|                      | +--------------------------------------------+ |
|                      | [Show More...] (infinite scroll)               |
+----------------------+------------------------------------------------+
```

**Design Details:**
- **Live URL:** Clickable link, opens in new tab
- **View Live:** Primary action button
- **Duplicate:** Creates new draft with same content (for series)
- **Archive:** Soft delete, moves to archived state
- **Search/Filter:** Search bar at top, filter by date/category

---

### Settings View

**Layout (Desktop):**
```
+----------------------+------------------------------------------------+
| [Sidebar]            | Settings                                       |
+----------------------+------------------------------------------------+
|                      | GitHub Connection                              |
|                      | +--------------------------------------------+ |
|                      | | Status: Connected ✅                       | |
|                      | | Repository: username/mysite                | |
|                      | | Branch: main                               | |
|                      | | Framework: Next.js 15                      | |
|                      | | [Disconnect] [Reconnect]                   | |
|                      | +--------------------------------------------+ |
|                      |                                                |
|                      | Default Preferences                            |
|                      | +--------------------------------------------+ |
|                      | | Category: [Dropdown: Tech]                 | |
|                      | | Writing Style: [Dropdown: Professional]    | |
|                      | | Default Publish Time: [Time Picker: 9 AM]  | |
|                      | +--------------------------------------------+ |
|                      |                                                |
|                      | Content Guardrails                             |
|                      | +--------------------------------------------+ |
|                      | | Topics to Avoid: [Multi-input]             | |
|                      | | e.g., "Competitors", "Politics"            | |
|                      | |                                            | |
|                      | | Never Mention: [Multi-input]               | |
|                      | | e.g., "CompanyX", "ProductY"               | |
|                      | +--------------------------------------------+ |
|                      |                                                |
|                      | [Save Changes]                                 |
+----------------------+------------------------------------------------+
```

**Design Details:**
- **GitHub Section:** Shows connection status, allows reconnection
- **Preferences:** Remembered across sessions, used as defaults
- **Guardrails:** AI respects these rules during generation
- **Save Button:** Disabled until changes made (saves API calls)

---

### Billing View (Autumn Integration)

**Layout (Desktop):**
```
+----------------------+------------------------------------------------+
| [Sidebar]            | Billing                                        |
+----------------------+------------------------------------------------+
|                      | Current Plan: Free                             |
|                      | +--------------------------------------------+ |
|                      | | 15/3 blogs used this month                 | |
|                      | | [=================>-----] 100% (over limit)| |
|                      | | Resets: Dec 1, 2025                        | |
|                      | +--------------------------------------------+ |
|                      |                                                |
|                      | Upgrade to Pro                                 |
|                      | +--------------------------------------------+ |
|                      | | $10/month                                  | |
|                      | | • 50 blogs/month                           | |
|                      | | • All features                             | |
|                      | | • Priority support                         | |
|                      | |                                            | |
|                      | | [Upgrade Now]                              | |
|                      | +--------------------------------------------+ |
|                      |                                                |
|                      | Usage History                                  |
|                      | +--------------------------------------------+ |
|                      | | November: 15 blogs ($1.26 API cost)        | |
|                      | | October: 8 blogs ($0.67 API cost)          | |
|                      | +--------------------------------------------+ |
+----------------------+------------------------------------------------+
```

**After Upgrade:**
```
+----------------------+------------------------------------------------+
| [Sidebar]            | Billing                                        |
+----------------------+------------------------------------------------+
|                      | Current Plan: Pro ($10/month)                  |
|                      | +--------------------------------------------+ |
|                      | | 15/50 blogs used this month                | |
|                      | | [======>-----------------------] 30%        | |
|                      | | Renews: Dec 14, 2025                       | |
|                      | +--------------------------------------------+ |
|                      |                                                |
|                      | Payment Method                                 |
|                      | +--------------------------------------------+ |
|                      | | Visa **** 1234 | Exp: 12/26                 | |
|                      | | [Update Card]                              | |
|                      | +--------------------------------------------+ |
|                      |                                                |
|                      | [Cancel Subscription]                          |
+----------------------+------------------------------------------------+
```

**Design Details:**
- **Usage Bar:** Color-coded (Green <80%, Yellow 80-100%, Red >100%)
- **Upgrade CTA:** Prominent when over limit or approaching limit
- **Autumn Integration:** Uses attach() for one-time payments, billing() for subscription
- **Usage History:** Shows API costs for transparency

---

## Design System

### Color Palette

**Primary Colors:**
```
Purple Gradient (Brand):
- Primary: #8B5CF6 (Purple-500)
- Hover: #7C3AED (Purple-600)
- Active: #6D28D9 (Purple-700)

Blue Accent:
- Info: #3B82F6 (Blue-500)
- Scheduled: #60A5FA (Blue-400)

Success/Status Colors:
- Success Green: #10B981 (Green-500)
- Warning Yellow: #F59E0B (Amber-500)
- Error Red: #EF4444 (Red-500)
```

**Neutral Colors:**
```
Backgrounds:
- White: #FFFFFF
- Gray-50: #F9FAFB (subtle backgrounds)
- Gray-100: #F3F4F6 (card backgrounds)
- Gray-900: #111827 (dark mode background)

Text:
- Primary Text: #111827 (Gray-900)
- Secondary Text: #6B7280 (Gray-500)
- Disabled Text: #9CA3AF (Gray-400)
```

**Semantic Colors:**
```
SEO Score:
- Excellent (85-100): #10B981 (Green)
- Good (70-84): #F59E0B (Amber)
- Poor (<70): #EF4444 (Red)

Blog Status:
- Scheduled: #3B82F6 (Blue)
- Published: #10B981 (Green)
- Failed: #EF4444 (Red)
- Draft: #6B7280 (Gray)
```

### Typography

**Font Families:**
```
Primary Font: Inter (sans-serif)
- Headings: Inter SemiBold (600)
- Body: Inter Regular (400)
- UI Elements: Inter Medium (500)

Monospace Font: JetBrains Mono
- Code blocks in editor
- GitHub commit hashes
- API logs
```

**Font Sizes:**
```
Headings:
- H1: 48px (Landing page hero)
- H2: 36px (Page titles)
- H3: 24px (Section titles)
- H4: 20px (Card titles)

Body:
- Large: 18px (Intro text, CTAs)
- Regular: 16px (Default body text)
- Small: 14px (Metadata, captions)
- Tiny: 12px (Timestamps, footnotes)
```

**Line Heights:**
```
- Headings: 1.2 (tight, more impact)
- Body Text: 1.6 (comfortable reading)
- UI Elements: 1.4 (compact but clear)
```

### Spacing System (Tailwind Scale)

```
Base Unit: 4px (0.25rem)

Spacing Scale:
- xs: 4px (0.25rem) - Icon gaps
- sm: 8px (0.5rem) - Component padding
- md: 16px (1rem) - Card padding
- lg: 24px (1.5rem) - Section spacing
- xl: 32px (2rem) - Page margins
- 2xl: 48px (3rem) - Hero spacing

Consistent Application:
- Button padding: px-6 py-3 (24px horizontal, 12px vertical)
- Card padding: p-6 (24px all sides)
- Page margins: mx-auto max-w-7xl px-4
```

### Component Library (shadcn UI)

**Buttons:**
```
Primary Button:
- Background: Purple gradient
- Text: White, Medium weight
- Padding: px-6 py-3
- Border radius: 8px
- Hover: Scale 1.02, shadow increase
- Active: Scale 0.98

Secondary Button:
- Background: Transparent
- Border: 2px solid Purple
- Text: Purple, Medium weight
- Hover: Background Purple-50

Icon Button:
- Size: 40x40px
- Icon: 20x20px
- Border radius: 8px
- Hover: Background Gray-100
```

**Input Fields:**
```
Text Input:
- Height: 44px (comfortable click target)
- Border: 1px solid Gray-300
- Border radius: 8px
- Focus: Border Purple, shadow glow
- Padding: px-4

Textarea:
- Min height: 120px
- Resizable: Vertical only
- Border/Focus: Same as text input

Dropdown:
- Trigger height: 44px
- Menu: Absolute position, shadow-lg
- Menu items: Hover Gray-100
```

**Cards:**
```
Default Card:
- Background: White
- Border: 1px solid Gray-200
- Border radius: 12px
- Padding: p-6
- Shadow: shadow-sm
- Hover: shadow-md transition

Blog Card:
- Includes: Image, Title, SEO Score, Actions
- Image: 16:9 aspect ratio, rounded-t-12px
- Content padding: p-4
- Hover: Elevate (shadow increase)
```

**Progress Bars:**
```
Horizontal Progress:
- Height: 8px
- Background: Gray-200
- Fill: Purple gradient
- Border radius: 4px
- Animation: Smooth transition (0.3s ease)

Circular Progress (Loading Spinners):
- Size: 24px for inline, 48px for full-screen
- Stroke: 3px
- Color: Purple gradient
- Animation: Rotate 1s linear infinite
```

**Toasts/Notifications:**
```
Toast Position: Top-right (desktop), Top-center (mobile)
Toast Duration: 5 seconds (auto-dismiss)

Success Toast:
- Background: Green-50
- Border: Green-500
- Icon: Checkmark (Green-500)

Error Toast:
- Background: Red-50
- Border: Red-500
- Icon: X (Red-500)

Info Toast:
- Background: Blue-50
- Border: Blue-500
- Icon: Info (Blue-500)
```

### Icons (Lucide React)

**Icon Guidelines:**
```
Standard Size: 20x20px (default)
Large Size: 24x24px (headers)
Small Size: 16x16px (inline text)

Stroke Width: 2px (default)

Color: Inherit from parent (text color)

Common Icons:
- ✨ Sparkles (AI generation)
- 📅 Calendar (scheduling)
- 📝 FileText (drafts)
- ✅ CheckCircle (published)
- ⚙️ Settings
- 🔍 Search
- ➕ Plus (add new)
- 🗑️ Trash (delete)
- ✏️ Edit
- 🔗 Link (external URL)
- 📊 BarChart (analytics)
```

### Shadows & Elevation

```
Elevation Levels:
- Level 0: No shadow (flush with background)
- Level 1: shadow-sm (subtle, cards at rest)
- Level 2: shadow-md (cards on hover, dropdowns)
- Level 3: shadow-lg (modals, popovers)
- Level 4: shadow-xl (full-screen overlays)

Shadow Recipes:
- shadow-sm: 0 1px 2px rgba(0,0,0,0.05)
- shadow-md: 0 4px 6px rgba(0,0,0,0.1)
- shadow-lg: 0 10px 15px rgba(0,0,0,0.1)
```

---

## Interaction Patterns

### Micro-interactions

**Button Click:**
```
1. Hover: Scale 1.02, shadow increase (0.2s ease)
2. Active: Scale 0.98 (0.1s)
3. Click: Ripple effect (if primary action)
4. Feedback: Toast or inline message (if action has side effect)
```

**Progress Bar Fill:**
```
1. Initial: Empty state (0%)
2. Update: Smooth transition to new percentage (0.3s ease)
3. Pulse: If stuck at same percentage >5s, add pulsing animation
4. Complete: Green checkmark replaces bar
```

**Card Hover:**
```
1. Hover: Elevate (shadow-sm → shadow-md, 0.3s ease)
2. Hover: Show action buttons (fade in, 0.2s)
3. Leave: Return to rest state (0.3s ease)
```

**Toast Notification:**
```
1. Enter: Slide in from top-right (0.3s ease-out)
2. Pause on hover: Stop auto-dismiss timer
3. Dismiss: Fade out + slide right (0.3s ease-in)
4. Stack: Multiple toasts stack vertically
```

### Loading States

**Page Load:**
```
1. Skeleton screens (content-shaped placeholders)
2. Fade in real content when loaded (0.3s)
3. No full-screen spinners (keeps context)
```

**Button Loading:**
```
1. Button text: "Generate" → "Generating..."
2. Spinner icon appears before text
3. Button disabled (opacity 0.6)
4. Success: Checkmark replaces spinner (brief)
```

**Real-Time Progress:**
```
1. Progress bar appears (0% to 100%)
2. Live log updates below (auto-scroll to bottom)
3. Phase indicator updates ("Searching...", "Generating...")
4. Completion: Confetti + success message
```

### Error Handling

**Form Validation:**
```
1. Inline errors: Below input field, red text
2. Icon: Red exclamation mark in input
3. Border: Red border on invalid input
4. Real-time: Validate on blur, clear error on fix
```

**API Errors:**
```
1. Toast notification (error type)
2. Retry button if transient error
3. Support link if persistent error
4. Log error to Sentry (background)
```

**Empty States:**
```
1. Icon + Message: "No drafts yet"
2. CTA: "Generate your first blog"
3. Help text: "Blogs appear here after generation"
```

### Drag and Drop (Calendar Scheduling)

**Drag Behavior:**
```
1. Grab: Cursor changes to grab hand
2. Drag start: Card lifts (shadow increase)
3. During drag: Ghost image follows cursor (semi-transparent)
4. Valid drop target: Highlight border (green)
5. Invalid target: Red border + prohibition cursor
6. Drop: Smooth snap to target, modal for time picker
7. Cancel: ESC key returns card to original position
```

**Keyboard Alternative:**
```
1. Focus card: Tab to select
2. Select: Enter to pick up
3. Navigate: Arrow keys to move
4. Drop: Enter to confirm
5. Cancel: ESC to abort
```

---

## Responsive Design

### Breakpoints (Tailwind)

```
- Mobile: <640px (sm)
- Tablet: 640px - 1024px (md to lg)
- Desktop: >1024px (xl)
- Large Desktop: >1280px (2xl)
```

### Layout Adaptations

**Header:**
```
Mobile:
- Hamburger menu (top-left)
- Logo (center)
- User avatar (top-right)
- Search hidden (available in menu)

Desktop:
- Logo (left)
- Nav items (center)
- Search bar (right)
- User avatar (far right)
```

**Sidebar Navigation:**
```
Mobile:
- Hidden by default
- Opens as overlay (full-screen or slide-in)
- Close button (X) in top-right
- Backdrop click to close

Tablet:
- Collapsible (icon-only mode)
- Hover to expand temporarily

Desktop:
- Always visible (fixed position)
- Full labels + icons
```

**Dashboard Main Content:**
```
Mobile:
- Single column layout
- Quick actions: Stacked vertically
- Stats cards: 1 column
- Calendar: Scroll horizontally for month view

Tablet:
- 2 column layout for stats cards
- Calendar: Full month view (smaller cells)

Desktop:
- 3 column layout for stats
- Calendar: Large cells with room for blog titles
```

**Generate View:**
```
Mobile:
- Topic input: Full width
- Options: Stacked vertically
- Progress: Full screen modal

Desktop:
- Topic input: Centered, max-width 600px
- Options: Horizontal layout
- Progress: Inline with content
```

**Editor View:**
```
Mobile:
- SEO sidebar: Hidden by default
- Toggle button to show sidebar (slides over content)
- Toolbar: Compact mode (fewer visible buttons)

Tablet:
- SEO sidebar: Collapsible
- Toolbar: Full options

Desktop:
- SEO sidebar: Always visible (right side)
- Toolbar: Floating on text selection
```

**Calendar View:**
```
Mobile:
- Month view: Scroll horizontally
- Unscheduled blogs: Above calendar (not sidebar)
- Tap to schedule (no drag-and-drop)

Tablet/Desktop:
- Full month grid
- Unscheduled sidebar (left or right)
- Drag-and-drop supported
```

### Touch Targets

**Minimum Sizes:**
```
- Buttons: 44x44px (Apple HIG guideline)
- Links: 44px height minimum
- Icons: 24x24px touch area (icon can be 20px)
- Calendar cells: 60x60px minimum on mobile
```

**Spacing:**
```
- Between touch targets: 8px minimum
- Between interactive elements: 12px preferred
```

---

## Accessibility

### WCAG 2.1 AA Compliance

**Color Contrast:**
```
- Text on Background: 4.5:1 minimum (AA standard)
- Large Text (18px+): 3:1 minimum
- UI Components: 3:1 minimum

Examples:
- Purple-500 (#8B5CF6) on White: 4.6:1 ✅
- Gray-500 (#6B7280) on White: 4.5:1 ✅
- Blue-400 (#60A5FA) on White: 3.2:1 (use for large text only)
```

**Keyboard Navigation:**
```
- Tab order: Logical, left-to-right, top-to-bottom
- Focus indicators: Visible outline (2px Purple-500)
- Skip links: "Skip to main content" (hidden until focused)
- Keyboard shortcuts:
  - CMD+K: Search
  - CMD+1-7: Navigate sections
  - CMD+N: New blog
  - CMD+S: Save draft
  - ESC: Close modals/cancel actions
```

**Screen Reader Support:**
```
- Semantic HTML: <nav>, <main>, <article>, <aside>
- ARIA labels: All icons have aria-label
- ARIA live regions: Progress updates announced
- Alt text: All images have descriptive alt text
- Form labels: All inputs have associated <label>

Examples:
<button aria-label="Generate new blog">
  <SparklesIcon /> Generate
</button>

<div role="progressbar" aria-valuenow="60" aria-valuemin="0" aria-valuemax="100">
  60% complete
</div>
```

**Focus Management:**
```
- Modals: Focus trap inside modal
- On modal close: Return focus to trigger element
- After form submit: Focus on success message
- After error: Focus on error message
```

### Additional Accessibility Features

**Reduced Motion:**
```
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01s !important;
    transition-duration: 0.01s !important;
  }
}
```

**Dark Mode Support (Future):**
```
- Respect system preference: prefers-color-scheme
- Toggle in user settings
- Color palette:
  - Background: Gray-900
  - Text: Gray-100
  - Primary: Purple-400 (lighter for contrast)
```

**Error Prevention:**
```
- Confirm destructive actions: "Delete blog?" modal
- Autosave: Every 10s in editor (prevents data loss)
- Undo actions: "Undo delete" toast with 5s window
```

---

## Micro-interactions & Animations

### Animation Principles

**Purpose:**
1. **Feedback:** Confirm user action was received
2. **Guidance:** Direct attention to important changes
3. **Polish:** Delight users with smooth transitions

**Performance:**
- Use CSS transforms (translate, scale, rotate) for 60fps
- Avoid animating width/height (causes reflow)
- Use will-change for complex animations
- Debounce expensive operations (API calls)

### Key Animations

**1. Page Transitions:**
```
Entering:
- Fade in (opacity 0 → 1, 0.3s)
- Slide up (translateY 20px → 0, 0.3s)

Exiting:
- Fade out (opacity 1 → 0, 0.2s)
- Slight scale down (scale 1 → 0.98, 0.2s)
```

**2. Modal Entry/Exit:**
```
Entry:
- Backdrop: Fade in (0.3s)
- Modal: Scale 0.9 → 1 + fade in (0.3s ease-out)

Exit:
- Modal: Scale 1 → 0.95 + fade out (0.2s ease-in)
- Backdrop: Fade out (0.2s)
```

**3. Progress Bar Fill:**
```
- Smooth transition: transition: width 0.3s ease
- Shimmer effect: Animated gradient overlay (2s loop)
- Completion: Green glow pulse (brief, 0.5s)
```

**4. Success Confetti:**
```
Trigger: Blog published successfully
Duration: 2 seconds
Particles: 50-100 colored squares
Physics: Gravity + air resistance
Removal: Fade out after falling
```

**5. Card Hover Elevation:**
```
Rest: shadow-sm (0 1px 2px)
Hover: shadow-md (0 4px 6px)
Transition: 0.3s cubic-bezier(0.4, 0, 0.2, 1)
```

**6. Button Ripple:**
```
Click: Circle expands from click point
Color: White with 20% opacity
Duration: 0.6s
Timing: ease-out
```

**7. Loading Skeleton:**
```
- Placeholder blocks: Gray-200 background
- Shimmer: Linear gradient moves left to right (1.5s loop)
- Fade to real content: 0.3s when data loads
```

**8. Drag Ghost (Calendar):**
```
Drag start:
- Card opacity: 1 → 0.5
- Ghost opacity: 0.8
- Ghost scale: 1.05 (slightly larger)
- Cursor: grabbing

Drop:
- Ghost fades out (0.2s)
- Card in new position fades in (0.3s)
```

---

## Success Metrics

### UX Metrics to Track

**Onboarding:**
1. **Time to First Blog:** Target <15 minutes from signup
2. **GitHub Connection Success Rate:** Target >90%
3. **Onboarding Completion:** Target >60% complete full flow
4. **Drop-off Points:** Identify where users abandon

**Engagement:**
5. **Blogs Generated per User:** Target 12/month (3x/week)
6. **Blog Publish Rate:** Target >75% of generated blogs get published
7. **Editor Time:** Average time spent editing before publish (Target <5 min)
8. **Calendar Usage:** % of users who schedule vs. publish immediately (Target >40% schedule)

**Satisfaction:**
9. **Task Success Rate:** % of users who complete intended action
10. **Error Rate:** % of sessions with errors (Target <5%)
11. **NPS Score:** Net Promoter Score (Target >50)
12. **Time on Task:** Speed to complete common workflows

### A/B Testing Opportunities

**Test Ideas:**
1. **Onboarding Flow:**
   - A: GitHub connection in onboarding
   - B: Skip GitHub, connect later from dashboard

2. **Progress UI:**
   - A: Detailed live logs
   - B: Simple progress bar only

3. **Editor Default:**
   - A: Open editor immediately after generation
   - B: Show preview card, user clicks "Edit"

4. **Calendar Scheduling:**
   - A: Drag-and-drop
   - B: Click date → Modal picker

5. **Free Tier Limit:**
   - A: 3 blogs/month
   - B: 5 blogs/month

### User Feedback Collection

**Methods:**
1. **In-App Surveys:** Post-publish, ask "How satisfied are you?" (1-5 stars)
2. **Feature Requests:** Link in sidebar: "Request a Feature"
3. **Bug Reports:** Integrated with Sentry, user can add context
4. **Usage Analytics:** Convex tracks all events (anonymized)
5. **User Interviews:** Reach out to power users (monthly)

---

## Implementation Notes for Developers

### Component Structure

**Suggested File Organization:**
```
src/
├── components/
│   ├── ui/ (shadcn components)
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── input.tsx
│   │   ├── progress.tsx
│   │   └── ...
│   ├── dashboard/
│   │   ├── header.tsx
│   │   ├── sidebar.tsx
│   │   ├── stats-cards.tsx
│   │   └── recent-activity.tsx
│   ├── generate/
│   │   ├── single-generate.tsx
│   │   ├── batch-generate.tsx
│   │   ├── progress-ui.tsx
│   │   └── live-log.tsx
│   ├── calendar/
│   │   ├── calendar-grid.tsx
│   │   ├── month-picker.tsx
│   │   ├── unscheduled-sidebar.tsx
│   │   └── drag-drop-handler.tsx
│   ├── editor/
│   │   ├── tiptap-editor.tsx
│   │   ├── seo-sidebar.tsx
│   │   ├── toolbar.tsx
│   │   └── image-uploader.tsx
│   └── shared/
│       ├── blog-card.tsx
│       ├── seo-score-badge.tsx
│       ├── status-indicator.tsx
│       └── confetti.tsx
├── lib/
│   ├── convex/ (Convex client setup)
│   ├── auth/ (Better Auth)
│   ├── github/ (Octokit)
│   └── utils/ (helpers)
└── app/
    ├── page.tsx (Landing)
    ├── signup/
    ├── login/
    ├── onboarding/
    └── dashboard/
        ├── layout.tsx (Sidebar + Header)
        ├── page.tsx (Dashboard view)
        ├── generate/
        ├── calendar/
        ├── drafts/
        ├── published/
        └── settings/
```

### State Management

**Local State (React useState):**
- UI toggles (sidebar open/closed)
- Form inputs (topic, category)
- Modal visibility

**Server State (Convex Subscriptions):**
- User profile
- Blog list (drafts, scheduled, published)
- Generation progress
- Calendar events

**URL State (TanStack Router):**
- Current page/view
- Selected blog ID (for editor)
- Calendar month/year

### Real-Time Updates (Convex)

**Example: Live Progress Tracking**
```typescript
// Convex query subscription
const progress = useQuery(api.generation.getProgress, { 
  generationId 
});

// UI updates automatically when progress changes
<ProgressBar value={progress?.percentage || 0} />
<LiveLog entries={progress?.log || []} />
```

**Example: Calendar Sync**
```typescript
// When user drags blog to date, mutation:
const schedule = useMutation(api.blogs.schedule);
await schedule({ blogId, date, time });

// Calendar updates instantly via subscription:
const scheduled = useQuery(api.blogs.getScheduled);
```

### Performance Optimization

**Image Optimization:**
- Use Next.js Image component for hero images
- Lazy load images below fold
- WebP format with JPEG fallback
- Responsive images (srcset)

**Code Splitting:**
- Lazy load editor (not needed on dashboard)
- Lazy load confetti animation
- Dynamic import TipTap extensions

**Debouncing:**
- Editor autosave: 10s debounce
- SEO score updates: 2s debounce
- Search input: 300ms debounce

---

## Open Questions & Assumptions

### Design Decisions to Validate

1. **GitHub OAuth in Onboarding:**
   - Assumption: Users are comfortable with OAuth popups
   - Risk: Some users may be hesitant (privacy concerns)
   - Alternative: Skip option, connect later from dashboard

2. **Real-Time Progress UI:**
   - Assumption: Users want to see detailed progress (builds trust)
   - Risk: Too much information could be overwhelming
   - Alternative: Simple progress bar with expandable details

3. **Batch Generation Default:**
   - Assumption: Users will primarily use batch mode (efficiency)
   - Risk: Batch mode could confuse first-time users
   - Alternative: Start with single mode, introduce batch later

4. **Calendar Drag-and-Drop:**
   - Assumption: Drag-and-drop is intuitive for scheduling
   - Risk: Mobile users can't drag-and-drop easily
   - Alternative: Click-to-schedule modal (works on all devices)

5. **Editor Auto-Open:**
   - Assumption: Users want to edit immediately after generation
   - Risk: Some users trust AI and want to publish without editing
   - Alternative: Show preview card with "Edit" or "Publish" options

### User Research Needed

**Pre-Launch:**
1. Usability testing: Can users complete onboarding without guidance?
2. A/B test: GitHub OAuth in onboarding vs. skip option
3. Interview: What editing do users actually do? (headlines, images, full rewrites?)

**Post-Launch:**
4. Survey: What's the #1 feature you wish blogo had?
5. Analytics: Which features are used most? Least?
6. Heatmaps: Where do users click? Where do they get stuck?

---

## Next Steps

**For Hackathon MVP:**
1. ✅ UX Design Spec complete (this document)
2. ⏭️ Create high-fidelity mockups in Figma (optional for MVP)
3. ⏭️ Begin component development (start with Dashboard)
4. ⏭️ Implement real-time progress UI (critical for demo)
5. ⏭️ Test onboarding flow with 5 users (if time allows)

**Post-Hackathon:**
1. Conduct user interviews (5-10 users)
2. Implement analytics (Convex + PostHog)
3. A/B test key decisions (onboarding, progress UI)
4. Iterate based on data (2-week sprints)
5. Expand to mobile-first design (if user demand)

---

## Conclusion

This UX Design Specification provides a comprehensive blueprint for building **blogo** with a focus on:

1. **User-Centered Design:** Every decision serves real user needs (speed, transparency, control)
2. **"Vercel Magic" Experience:** Real-time feedback, smooth animations, delightful interactions
3. **Progressive Disclosure:** Simple by default, powerful when needed
4. **Trust Through Transparency:** Show AI process, cite sources, provide control

The MVP scope focuses on the core value loop: **Connect → Generate → Schedule → Publish**. All design decisions support this flow while keeping the door open for future enhancements (analytics, team collaboration, WordPress integration).

By following this spec, the development team can build a product that not only solves a real problem (democratizing SEO expertise) but does so with an interface that users will love using.

**Key Design Principles to Remember:**
- **Speed:** No action should take >3 seconds to show feedback
- **Transparency:** Show what AI is doing, don't hide the "magic"
- **Control:** Users can edit, schedule, cancel at any point
- **Confidence:** Visual proof (GitHub commits, SEO scores, live URLs)

---

**Document Status:** ✅ Complete  
**Next Workflow:** Technical Architecture & PRD  
**Questions?** Contact Sally (UX Designer Agent) for clarifications or design reviews.

---

*This UX Design Specification was created by Sally, UX Designer Agent, based on the blogo Product Brief (2025-11-14). All designs follow modern SaaS best practices, WCAG 2.1 AA accessibility standards, and user-centered design principles.*
