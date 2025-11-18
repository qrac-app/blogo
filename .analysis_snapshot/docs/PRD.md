# blogo - Product Requirements Document

**Author:** shak
**Date:** 2025-11-14
**Version:** 1.0

---

## Executive Summary

**blogo** democratizes SEO expertise for content creators by combining AI-powered content generation, built-in SEO optimization, and automated publishing into a single seamless platform. In a fragmented market where creators spend $128/month on separate tools (Jasper for content + Surfer SEO for optimization) plus hours on manual publishing workflows, blogo delivers the complete loop: from keyword research to live blog post in under 10 minutes.

The product vision centers on **eliminating the triple burden** that content creators face: expensive SEO expertise, time-intensive writing, and tedious publishing workflows. By integrating GitHub OAuth, batch generation with calendar scheduling, and real-time deployment tracking, blogo creates a "set it and forget it" content engine that maintains consistent publishing schedules automatically.

Target users are startup founders, solo marketers, and digital agencies who need to scale content output without scaling costs. The MVP proves the core value loop in 48 hours for the TanStack Start Hackathon, positioning for a $3-15B serviceable addressable market in AI content automation.

### What Makes This Special

**The GitHub-Native Batch Scheduling Innovation:**

What sets blogo apart is the seamless fusion of three capabilities that no competitor combines:

1. **Developer-First Publishing**: GitHub OAuth integration that commits MDX directly to repositories, working natively with Next.js, Astro, and Nuxt through content-collections. This appeals to the technical creator audience while avoiding WordPress-only limitations of competitors like autoblogging.ai.

2. **Visual Calendar Scheduling**: Batch generate 5-10 blogs in parallel using Convex Workflow, then drag-and-drop them onto a visual calendar for automated publishing across weeks or months. This transforms content creation from a daily chore into a strategic weekly planning session.

3. **Vercel-Quality Real-Time UX**: Live progress bars, scrolling logs ("Found 8 credible sources... Generated 1,800 words... SEO Score: 94/100"), and deployment tracking that makes AI generation feel instant and transparent rather than mysterious and unreliable.

The combination creates a workflow that's **80-90% cheaper** than tool stacks ($10/month vs. $128/month for Jasper + Surfer SEO) while being **10x faster** (10 minutes vs. 15 hours per week) and **demonstrably credible** through Firecrawl source citations that build trust in AI-generated content.

---

## Project Classification

**Technical Type:** SaaS Web Application (Multi-Framework Blog Publishing Platform)

**Domain:** Content Marketing & SEO Automation

**Complexity:** Medium

**Classification Details:**

- **Project Type**: SaaS B2B/B2C hybrid with GitHub OAuth integration, AI content pipeline, and scheduled publishing automation
- **Domain Complexity**: Medium - requires understanding of SEO principles, content marketing best practices, and developer workflows, but not regulated/safety-critical
- **Technical Complexity**: Medium - integrates multiple AI services (OpenRouter, Gemini, Firecrawl), GitHub API, real-time updates via Convex subscriptions, and external deployment tracking
- **Market Position**: Category creator - first to combine SEO + AI + GitHub publishing + calendar scheduling in one platform

---

## Success Criteria

**MVP Success (Hackathon Demo - 48 Hours):**

1. **End-to-End Proof**: Complete flow from GitHub OAuth → Blog Generation → Calendar Scheduling → Automated Commit → Live Site works flawlessly in <5 minute demo
2. **Quality Output**: Generated blogs achieve SEO scores >85, include credible source citations, and look professionally written
3. **Real-Time Experience**: Progress bars, live logs, and deployment status update without page refresh, creating Vercel-quality developer experience
4. **Multi-Framework Support**: Demonstrate compatibility with at least Next.js and Astro via content-collections standard
5. **Batch Efficiency**: Generate 5 blogs in parallel in <3 minutes total (vs. 15 hours manually)

**Post-Launch Success (3 Months):**

- **Acquisition**: 500 signups via Product Hunt + TanStack community, 100 active users (20% activation), 50 paying customers (50% free-to-paid conversion)
- **Engagement**: Average 12 blogs generated per user per month, 70%+ scheduled blogs actually publish (proves scheduling value)
- **Quality**: Average SEO score 88+, <5% rejection rate (users keep 95%+ of generated content)
- **Efficiency**: Average time-to-first-blog <15 minutes (from signup to published), average session time 8 minutes (efficient workflow)

**Business Success (12 Months):**

- **Revenue**: $300K-4M ARR (500-5,000 paying users at $50-67/month average)
- **Market Position**: Top 3 for "AI blog generator" on Google, featured in TanStack Start showcase
- **Product Evolution**: Agency tier launched ($199/month), WordPress plugin shipped (expand beyond GitHub users), templates marketplace live

### Key Performance Indicators

**Health Metrics:**
- **Activation Rate**: >60% of signups generate first blog (indicates clear value proposition)
- **Time-to-First-Blog**: <15 minutes (low friction onboarding)
- **Retention Rate**: >40% return after 7 days (product stickiness)
- **Publish Rate**: >75% of generated blogs get published (content quality validation)
- **Free-to-Paid Conversion**: >30% (pricing and value alignment)

**Red Flags:**
- Activation <40% = onboarding friction or unclear value
- Retention <20% = product not sticky, missing core value
- Publish rate <50% = quality issues, users don't trust output
- SEO score average <75 = algorithm needs improvement

---

## Product Scope

### MVP - Minimum Viable Product

**Core Value Loop (48-Hour Hackathon Build):**

The MVP delivers the complete end-to-end experience that proves the unique value proposition: GitHub connection → Batch generation → Calendar scheduling → Auto-publishing.

**Included in MVP:**

1. **GitHub OAuth Integration** (10-second popup, stays on blogo site, detects framework automatically)
2. **AI Content Pipeline** (Claude Haiku 4.5 for generation, Firecrawl for credible sources, Gemini 2.5 Flash for hero images)
3. **Batch Generation** (Generate 5-10 blogs in parallel using Convex Workflow with real-time progress tracking)
4. **Calendar Scheduling** (Visual calendar UI with drag-and-drop or click-to-schedule, timezone-aware automated publishing)
5. **TipTap MDX Editor** (Rich text editing, manual image replacement, live preview, save drafts)
6. **Real-Time Deployment UI** (Vercel-style progress bars, live logs, GitHub commit tracking, Netlify build status)
7. **Simple Billing** (Autumn integration: Free tier 3 blogs/month, Pro tier $10/month for 50 blogs, usage dashboard)
8. **Basic Dashboard** (View generated blogs, calendar view, usage stats, GitHub connection status)

**MVP Must Demonstrate:**
- Complete flow in <5 minute demo
- Professional blog output with SEO score displayed
- Actual GitHub commit visible in user's repo
- Real site update (content-collections detects new MDX)
- Calendar with scheduled posts for future auto-publishing

**Explicitly Out of MVP Scope:**
- User onboarding flow for preferences (use defaults)
- Analytics dashboard for blog performance
- A/B testing for headlines/content variations
- Background monitoring for auto-generation triggers
- Multiple AI model selection (stick to Claude Haiku)
- Advanced Firecrawl features (/map, /extract - use /search only)
- Theme detection/live preview of user's actual site
- Recurring blog series automation
- Team collaboration features
- WordPress integration
- API access
- Custom domains for preview

### Growth Features (Post-MVP)

**Month 1-2:**
- **User Onboarding Flow**: Collect website info, blog category, writing style, content guardrails (stored in Convex user profile)
- **Analytics Integration**: Connect Google Analytics API to track blog performance (views, time on page, bounce rate)
- **A/B Testing Engine**: Generate headline variations, test performance, auto-select winners
- **WordPress Plugin**: Expand market beyond GitHub users to WordPress sites (largest blogging platform)

**Month 3-4:**
- **Background Monitoring**: Use Firecrawl change tracking to monitor competitor sites or news sources, auto-generate when new content detected
- **Auto-Generation Triggers**: "Generate weekly roundup every Monday", "Create news digest when 5+ sources publish on topic"
- **Recurring Series**: Templates for "Weekly Roundup", "News Digest", "How-To Series" with automatic scheduling
- **Advanced Firecrawl**: Use /map for site structure analysis, /extract for structured data extraction

**Month 5-6:**
- **Agency Tier**: $199/month for 500 blogs, 5 team members, white-label option
- **Team Collaboration**: Multi-user accounts, role-based permissions, shared calendars, approval workflows
- **Template Marketplace**: Buy/sell blog templates, AI prompt recipes, writing style guides
- **API Access**: Programmatic blog generation for developers, webhook notifications, batch API endpoints

### Vision (Future)

**Long-Term Vision (Year 2+):**
- **Multi-Language Support**: Spanish, French, German content generation and SEO optimization
- **Voice-to-Blog**: Record podcast episode, auto-transcribe, auto-generate blog post with key insights
- **SEO Rank Tracking**: Monitor keyword rankings, alert on changes, suggest content updates for declining posts
- **Additional CMS Integration**: Ghost, Webflow, Strapi, Contentful support
- **AI Writing Style Learning**: System learns user's personal writing voice over time, adapts generation to match
- **Proactive Topic Suggestions**: AI monitors trending searches in user's niche, suggests timely blog topics automatically
- **Enterprise Tier**: SSO, GitHub Enterprise support, custom AI model hosting, SLA guarantees

---

## Domain-Specific Requirements

### Content Marketing & SEO Domain

**SEO Fundamentals:**

Blogs must adhere to proven SEO principles that search engines reward:
- **Keyword Optimization**: Primary keyword density 1-2%, semantic variations throughout
- **Readability**: Flesch Reading Ease score >60 (8th grade level or easier)
- **Structure**: Proper heading hierarchy (H1 → H2 → H3), descriptive subheadings
- **Length**: 1,500-2,500 words optimal range for ranking (configurable)
- **Metadata**: Title tags 50-60 chars, meta descriptions 150-160 chars
- **Internal Linking**: Contextual opportunities noted (future: auto-link to user's existing posts)

**Content Quality Standards:**

To avoid "AI garbage" perception and maintain E-E-A-T (Experience, Expertise, Authoritativeness, Trustworthiness):
- **Source Citations**: Every claim backed by credible source, linked inline
- **Credible Sources**: Prioritize .edu, .gov, established publications, industry authorities
- **Factual Accuracy**: Statements verifiable against source material
- **Original Perspective**: Not just content aggregation, includes synthesis and insights
- **Plagiarism Avoidance**: Generated content must be original, not copied from sources

**Blog Category Specialization:**

Different categories require different approaches:
- **Technical/Dev Blogs**: Code snippets, accurate technical terminology, link to official docs
- **Business/Marketing**: Data-driven insights, actionable takeaways, ROI focus
- **Lifestyle/Personal**: Conversational tone, personal anecdotes (simulated appropriately), engaging storytelling
- **News/Industry**: Timeliness critical, multiple source triangulation, objective tone

**Publishing Best Practices:**

- **Consistency Matters**: Search engines reward regular posting schedules (3x/week ideal)
- **Update Frequency**: Older posts should be refreshed periodically for ranking maintenance (future feature)
- **Mobile-First**: Content must render well on mobile (MDX + user's framework handles this)
- **Load Speed**: Images optimized, no bloat (Gemini images auto-optimized to reasonable sizes)

These domain requirements inform all functional and non-functional requirements below, ensuring generated content achieves actual SEO results rather than just checking boxes.

---

## Innovation & Novel Patterns

### Core Innovation: GitHub-Native Batch-Scheduled Publishing

**What's Novel:**

No existing blogging or SEO tool combines:
1. **GitHub-first publishing** (commits MDX to repos) instead of WordPress-only
2. **Batch generation + visual calendar** for strategic content planning instead of one-at-a-time
3. **Real-time transparency** (live logs, progress bars) instead of black-box AI generation
4. **Multi-framework support** via content-collections standard instead of platform lock-in

**Why It Matters:**

This approach solves three compounding problems simultaneously:
- **Developer Audience Fit**: Technical creators prefer GitHub workflows over WordPress admin panels
- **Strategic Planning**: Visual calendar transforms content from daily chore to weekly strategy session
- **Trust Through Transparency**: Real-time logs showing source discovery and SEO scoring build confidence in AI output

**Assumption Being Tested:**

"Developers and technical content creators will adopt a GitHub-native blogging tool because it fits their existing workflow, even though it requires initial setup."

### Validation Approach

**MVP Validation (Hackathon + 30 Days):**

1. **Workflow Validation**: Track time-to-first-blog for new users. Success = <15 minutes average (proves GitHub OAuth isn't a barrier)
2. **Quality Validation**: Measure publish rate (% of generated blogs that users actually publish). Success = >75% (proves content quality is acceptable)
3. **Value Validation**: Track free-to-paid conversion after hitting 3 blog limit. Success = >30% (proves value proposition resonates)
4. **Efficiency Validation**: Survey users on time saved vs. manual workflow. Success = >10x improvement claims

**Growth Phase Validation (Months 2-6):**

1. **Calendar Feature Value**: Compare retention rates for users who use scheduling vs. instant-publish only. Hypothesis: Scheduling users retain at 2x rate
2. **Multi-Framework Adoption**: Track framework distribution (Next.js vs. Astro vs. Nuxt). Validate market size assumptions
3. **SEO Effectiveness**: Sample 100 blogs 90 days post-publish, check Google Search Console ranking data. Target: 60%+ ranking on page 1 for target keywords
4. **Competitive Position**: Track user acquisition sources and competitive win/loss reasons

**Pivot Triggers:**

- If activation rate <40%: GitHub OAuth is too much friction → Build WordPress plugin immediately
- If publish rate <50%: Quality concerns dominate → Switch to Claude Sonnet (better quality, higher cost) or add human editor review layer
- If free-to-paid <20%: Pricing wrong or value unclear → Test pricing tiers or enhance free tier limits
- If SEO results don't materialize by Month 6: Google penalizing AI content → Pivot messaging to "AI-assisted" + add humanization post-processing

---

## SaaS Web Application Specific Requirements

### Authentication & Authorization

**Authentication Model:**
- Primary auth via Better Auth with email/password
- GitHub OAuth provider (required for repository access)
- Session management across devices
- OAuth token storage in Convex (encrypted)
- Token refresh handling for long-lived sessions

**Authorization Levels:**
- **Free Tier**: 3 blogs/month, single user, public repos only
- **Pro Tier**: 50 blogs/month, single user, private repos allowed
- **Agency Tier (Future)**: 500 blogs/month, 5 team members, role-based permissions

**Permission Model:**
- **Repository Access**: Read-only for detection, write for commits
- **Blog Ownership**: Users can only edit/delete their own generated blogs
- **Calendar Management**: User-specific calendars (no shared calendars in MVP)

### Multi-Framework Integration

**Supported Frameworks (MVP):**
- **Next.js**: App Router and Pages Router support via content-collections
- **Astro**: Content Collections API native support
- **Nuxt**: Content module support

**Framework Detection:**
- Parse package.json dependencies to identify framework
- Validate content-collections configuration exists
- Detect blog content directory convention (/content/blog, /src/content/blog, etc.)
- Fail gracefully with setup instructions if misconfigured

**Commit Strategy:**
- Commit MDX files to detected content directory
- Include frontmatter: title, description, date, tags, image, seoScore
- Use kebab-case filenames from blog titles
- Commit message format: "Add blog: [title]" (user-configurable in future)

### Deployment Integration

**Build Tracking:**
- Detect deployment platform (Netlify, Vercel, Cloudflare Pages) from repo settings
- **Netlify**: Monitor build hook if user provides it (optional)
- **Vercel**: Future integration via API (not MVP)
- **Others**: Show commit success, link to repo (can't track build)

**Real-Time Status:**
- "Committing to GitHub..." → GitHub API response
- "Build triggered on Netlify..." → Optional: webhook tracking
- "Deployed successfully" → Link to live site (user-configured domain)

### Subscription & Billing

**Pricing Tiers:**
- **Free**: 3 blogs/month, no credit card required
- **Pro**: $10/month, 50 blogs/month
- **Agency (Future)**: $199/month, 500 blogs/month, 5 users

**Usage Tracking:**
- Convex database tracks blogs generated per user per month
- Reset counter on subscription anniversary
- Hard limit enforcement (block generation at limit)
- Upgrade prompts when approaching limit (80%, 100%)

**Payment Processing:**
- Autumn integration for simple billing (no webhook complexity)
- Monthly billing cycle
- Pro-rated upgrades/downgrades
- Automatic usage tracking via Autumn attach(), check(), billing()

---

## User Experience Principles

### Visual Personality

**Developer-Focused Professionalism:**

The UI should feel like tools developers already love (Vercel, Linear, GitHub) rather than consumer blogging platforms (Medium, WordPress admin):
- **Clean and minimal**: Generous whitespace, clear hierarchy, no clutter
- **Fast and responsive**: Instant feedback, optimistic UI updates, no unnecessary loading states
- **Informative not decorative**: Every element serves a purpose, no marketing fluff in the UI
- **Dark mode native**: Respect user's system preference, ensure both modes look excellent

**Approachable for Non-Technical Users:**

While developer-focused, the UI must not intimidate marketers or content creators:
- **Progressive disclosure**: Hide complexity until needed (advanced options collapsed by default)
- **Clear labels and help text**: No unexplained technical jargon
- **Visual feedback**: Success states, error messages, progress indicators all clearly visible
- **Guided workflows**: Onboarding hints, empty states with CTAs, logical next steps

### Key Interactions

**1. GitHub Connection (First-Time User Critical Moment):**
- **Pattern**: Single prominent "Connect GitHub" button on dashboard
- **Flow**: Click → OAuth popup opens → Select repo → Authorize → Returns to dashboard with success state
- **Feedback**: "Connected: username/repo-name" badge, framework detected automatically
- **Vibe**: Feels like connecting Vercel to GitHub - fast, professional, trustworthy

**2. Blog Generation (Core Value Delivery):**
- **Pattern**: Input field for topic + "Generate" button (or batch: 5 topics at once)
- **Flow**: Enter topics → Click generate → Real-time progress UI appears → Blogs populate in editor list
- **Feedback**: Live progress bars per blog ("Researching sources 45%... Writing 72%..."), scrolling logs, completion notifications
- **Vibe**: Like watching Vercel deploy - transparent, engaging, confidence-inspiring

**3. Calendar Scheduling (Unique Differentiator):**
- **Pattern**: Visual monthly calendar with drag-and-drop or click-to-schedule
- **Flow**: Drag generated blog from list onto calendar date → Confirm time/timezone → Blog scheduled
- **Feedback**: Calendar date shows blog title, color-coded by status (Scheduled=blue, Published=green, Failed=red)
- **Vibe**: Feels like planning with Google Calendar - intuitive, visual, satisfying

**4. Content Editing (Quality Control):**
- **Pattern**: TipTap rich text editor with MDX preview pane
- **Flow**: Click blog → Editor opens → Make edits → Preview updates live → Save or publish
- **Feedback**: SEO score recalculates on changes, word count updates, readability score visible
- **Vibe**: Medium's editor simplicity + developer-friendly MDX superpowers

**5. Publishing (Moment of Truth):**
- **Pattern**: "Publish Now" or "Schedule for..." buttons with date picker
- **Flow**: Click publish → Deployment status modal → Real-time updates → Success with live link
- **Feedback**: "Committing... ✓", "Building... ✓", "Live in 45s ✓", final link to published blog
- **Vibe**: Netlify's deployment experience - reassuring, informative, celebratory on success

---

## Functional Requirements

### User Account & Access

**FR-001:** Users can create accounts using email and password

**FR-002:** Users can log in securely and maintain sessions across devices

**FR-003:** Users can reset forgotten passwords via email verification link

**FR-004:** Users can update profile information (name, email, password)

**FR-005:** Users can delete their accounts and all associated data

**FR-006:** Users can view their current subscription tier and usage limits

### GitHub Integration

**FR-007:** Users can connect their GitHub account via OAuth popup flow

**FR-008:** Users can select which repository to use for blog publishing

**FR-009:** Users can authorize blogo with read and write repository access

**FR-010:** System automatically detects repository framework (Next.js, Astro, Nuxt) from package.json

**FR-011:** System validates that content-collections is configured in the repository

**FR-012:** Users can disconnect and reconnect different GitHub repositories

**FR-013:** System displays current GitHub connection status (connected repo, framework detected)

### AI Blog Generation

**FR-014:** Users can input a single blog topic and generate one blog

**FR-015:** Users can input multiple topics (5-10) and generate blogs in parallel (batch generation)

**FR-016:** Users can allow system to suggest trending blog topics based on their blog category

**FR-017:** System generates 1,500-2,500 word blogs optimized for SEO

**FR-018:** System uses Firecrawl to research and include credible sources with citations

**FR-019:** System generates hero images for blogs using Gemini 2.5 Flash

**FR-020:** System calculates and displays SEO score (0-100) for each generated blog

**FR-021:** System generates proper MDX frontmatter (title, description, date, tags, image, seoScore)

**FR-022:** Users can view real-time progress during generation (research, writing, image creation phases)

**FR-023:** Users can see live logs of generation process (sources found, word count, SEO score)

**FR-024:** System handles generation failures gracefully with error messages and retry options

### Content Editing & Management

**FR-025:** Users can view a list of all their generated blogs (drafts, scheduled, published)

**FR-026:** Users can open a blog in the TipTap rich text editor

**FR-027:** Users can edit blog content (headlines, paragraphs, lists, formatting)

**FR-028:** Users can manually upload replacement images or regenerate images with AI

**FR-029:** Users can see live preview of formatted markdown while editing

**FR-030:** Users can save edits as drafts without publishing

**FR-031:** System recalculates SEO score when content is edited

**FR-032:** Users can delete generated blogs (drafts or scheduled only, not published)

**FR-033:** Users can duplicate existing blogs to create variations

### Calendar Scheduling

**FR-034:** Users can view a visual calendar showing current month and next 2 months

**FR-035:** Users can schedule a blog for future publishing by selecting a date and time

**FR-036:** Users can drag-and-drop blogs onto calendar dates to schedule

**FR-037:** System respects user's local timezone for scheduling

**FR-038:** Users can view all scheduled blogs on the calendar with visual indicators

**FR-039:** Users can reschedule or unschedule blogs by moving them on calendar

**FR-040:** Users can see status indicators on calendar (Scheduled, Published, Failed)

**FR-041:** System automatically publishes scheduled blogs at specified time using Convex scheduled functions

### Publishing & Deployment

**FR-042:** Users can publish blogs immediately with "Publish Now" action

**FR-043:** System commits MDX file to user's GitHub repository on publish

**FR-044:** System uses kebab-case filenames derived from blog titles for commits

**FR-045:** System includes descriptive commit messages ("Add blog: [title]")

**FR-046:** Users can view real-time deployment status (Committing, Building, Deployed)

**FR-047:** Users can see deployment logs and progress bars during publishing

**FR-048:** System provides link to published blog on user's live site after successful deployment

**FR-049:** System tracks deployment failures and alerts users with error details

**FR-050:** Users can retry failed deployments manually

### Dashboard & Monitoring

**FR-051:** Users can view dashboard with overview of generated blogs and usage stats

**FR-052:** Users can see calendar view of scheduled and published blogs

**FR-053:** Users can see usage statistics (blogs generated this month, blogs remaining in quota)

**FR-054:** Users can see GitHub connection status on dashboard

**FR-055:** Users can access quick actions (Generate, Schedule, View Published) from dashboard

**FR-056:** Users can filter and search through their blog list (by status, date, title)

### Subscription & Billing

**FR-057:** Free tier users can generate up to 3 blogs per month without payment

**FR-058:** System enforces usage limits and prevents generation beyond quota

**FR-059:** Users can upgrade to Pro tier ($10/month) for 50 blogs per month

**FR-060:** Users can see upgrade prompts when approaching or hitting free tier limit

**FR-061:** Pro tier users can access private GitHub repositories (free tier limited to public repos)

**FR-062:** System tracks usage and resets quota on subscription anniversary date

**FR-063:** Users can view billing history and current subscription status

**FR-064:** Users can downgrade or cancel subscriptions (takes effect at end of billing period)

### SEO & Quality Features

**FR-065:** System generates blogs with proper keyword optimization (1-2% density)

**FR-066:** System ensures readability score >60 (Flesch Reading Ease)

**FR-067:** System structures blogs with proper heading hierarchy (H1 → H2 → H3)

**FR-068:** System generates optimized metadata (title 50-60 chars, description 150-160 chars)

**FR-069:** System includes inline citations linking to credible sources

**FR-070:** System validates that claims are backed by source material

**FR-071:** Users can see SEO score breakdown (keyword usage, readability, structure quality)

### Error Handling & Recovery

**FR-072:** System provides clear error messages for GitHub connection failures

**FR-073:** System handles API failures (OpenRouter, Firecrawl, Gemini) with retry logic

**FR-074:** Users can manually retry failed blog generation attempts

**FR-075:** System preserves partial progress if generation fails mid-process

**FR-076:** System validates GitHub repository configuration before allowing publishing

**FR-077:** Users receive email notifications for critical failures (scheduled publish failed)

---

## Non-Functional Requirements

### Performance

**Response Times:**
- Page loads: <2 seconds (first contentful paint)
- Blog generation: <3 minutes for single blog, <5 minutes for batch of 10
- Calendar interactions: <100ms (drag-and-drop, click-to-schedule)
- Editor interactions: <50ms (typing, formatting, preview updates)

**Real-Time Updates:**
- Progress bars update at least every 2 seconds during generation
- Logs stream live (no batch delays)
- Deployment status reflects actual build progress within 5 seconds
- Calendar state syncs across devices within 10 seconds

**Concurrency:**
- Support 100 concurrent users generating blogs (MVP scale)
- Batch generation: Handle 10 parallel AI calls per user without throttling
- Convex Workflow: Queue requests gracefully if rate limits approached

**API Cost Efficiency:**
- Average cost per blog: $0.084 (Claude $0.015 + Firecrawl $0.03 + Gemini $0.039)
- Cache Firecrawl results to avoid duplicate scraping of same URLs
- Batch API calls where possible to reduce overhead

### Security

**Authentication Security:**
- Passwords hashed with bcrypt (Better Auth handles this)
- GitHub OAuth tokens encrypted at rest in Convex database
- Session tokens use secure HTTP-only cookies
- CSRF protection on all state-changing requests

**API Security:**
- API keys (OpenRouter, Firecrawl, Gemini) stored in environment variables, never exposed to client
- Rate limiting on API endpoints (prevent abuse)
- Input validation and sanitization on all user inputs
- GitHub OAuth scopes limited to minimum required (repo read/write only)

**Data Privacy:**
- User data isolated per account (no cross-user data leakage)
- GitHub tokens revocable by user at any time
- Blog content stored encrypted at rest in Convex
- Images stored in Cloudflare R2 with private access control

**Content Security:**
- Generated content filtered for inappropriate language (OpenRouter moderation)
- Source URLs validated (no malicious links)
- MDX sanitized before commit (prevent code injection)

### Scalability

**Database:**
- Convex handles up to 10,000 users without schema changes (MVP horizon)
- Blog storage: Convex can store 1M+ blog documents efficiently
- Query optimization: Index on user_id, status, scheduled_date for fast calendar/dashboard loads

**API Scaling:**
- OpenRouter, Firecrawl, Gemini APIs handle scale (no self-hosted bottlenecks)
- Convex Workflow durability ensures scheduled publishes don't drop even if system restarts
- GitHub API rate limits: 5,000 requests/hour (sufficient for 100 active users publishing simultaneously)

**Storage:**
- Cloudflare R2 for images (unlimited practical scale, pay-per-GB)
- Convex database for blog content (generous free tier, scales to millions of records)

**Infrastructure:**
- TanStack Start deployed on Vercel (auto-scales)
- Convex backend (fully managed, auto-scales)
- No self-hosted components to scale manually

### Accessibility

**WCAG 2.1 AA Compliance:**
- Keyboard navigation support (all interactions accessible without mouse)
- Screen reader compatibility (semantic HTML, ARIA labels)
- Color contrast ratios meet accessibility standards
- Focus indicators visible on all interactive elements

**Usability:**
- Mobile responsive (dashboard and editor usable on tablets and phones)
- Progressive enhancement (core functionality works without JavaScript for calendar view)
- Error messages clear and actionable (no technical jargon)

### Integration

**GitHub API:**
- Octokit library for reliable GitHub interactions
- Graceful handling of API rate limits (queue requests if needed)
- Support for GitHub.com (no GitHub Enterprise in MVP)

**Content-Collections Standard:**
- Support Next.js, Astro, Nuxt content-collections configurations
- Validate directory structure and config on connection
- Provide setup instructions if misconfigured

**Deployment Platforms:**
- Detect Netlify, Vercel, Cloudflare Pages from repo settings
- Optional: Netlify build hook integration for status tracking
- Future: Vercel API integration for build tracking

**AI Services:**
- OpenRouter for multi-model access (Claude Haiku 4.5 primary)
- Firecrawl /search endpoint for source research
- Gemini 2.5 Flash Image for hero image generation
- Graceful degradation if any service temporarily unavailable

---

## Implementation Planning

### Epic Breakdown Required

This PRD defines comprehensive requirements spanning authentication, AI integration, scheduling, and deployment automation. These requirements must be decomposed into epics and bite-sized stories to fit within LLM context limits (200k tokens) during implementation.

**Epic Structure Approach:**

Recommended epic sequence for sequential delivery:
1. **Foundation**: Project setup, auth, GitHub OAuth, basic dashboard
2. **Content Generation**: AI pipeline, Firecrawl integration, image generation, SEO scoring
3. **Content Management**: TipTap editor, drafts, SEO score display, preview
4. **Publishing**: GitHub commit automation, deployment tracking, real-time status
5. **Scheduling**: Calendar UI, Convex scheduled functions, timezone handling
6. **Batch & Polish**: Parallel generation, usage limits, billing integration, error handling

**Next Step:** Run `workflow create-epics-and-stories` to decompose these functional requirements into implementable stories with acceptance criteria.

---

## References

- **Product Brief:** C:\Users\Admin\Desktop\blog\blogger\docs\bmm-product-brief-blogo-2025-11-14.md
- **Market Research:** Synthesized in Product Brief (TAM/SAM/SOM analysis, competitive landscape)
- **Technical Research:** Synthesized in Product Brief (AI model selection, cost analysis, architecture patterns)

---

## Next Steps

1. **Epic & Story Breakdown** - Run: `workflow create-epics-and-stories`
   - Decompose 77 FRs into sequential epics and implementable stories
   - Define acceptance criteria and dependencies
   - Sequence stories to avoid forward dependencies

2. **Architecture** - Run: `workflow create-architecture`
   - Design TanStack Start + Convex + GitHub integration architecture
   - Plan real-time update patterns with Convex subscriptions
   - Define API cost optimization strategies

3. **UX Design** (Optional) - Run: `workflow ux-design`
   - Detailed mockups for GitHub connection flow
   - Calendar scheduling interaction design
   - Real-time progress UI components

---

_This PRD captures the essence of **blogo** - democratizing SEO expertise through GitHub-native, batch-scheduled, AI-powered blogging that's 10x faster and 80% cheaper than existing tools._

_The unique combination of developer workflows (GitHub commits), strategic planning (visual calendar), and transparent AI (real-time logs) creates a category-defining product in the $3-15B content automation market._

_Created through collaborative discovery between shak and John (PM agent)._
