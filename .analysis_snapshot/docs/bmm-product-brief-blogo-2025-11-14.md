# Product Brief: blogo

**Date:** 2025-11-14
**Author:** shak
**Context:** TanStack Start Hackathon - 2-Day MVP Development

---

## Executive Summary

_[Building this document as we discover together...]_

**blogo** is an AI-powered blog generator designed to **democratize SEO expertise** for content creators and SME marketers. In a world where bloggers spend hundreds on tools like Surfer SEO ($79/month) and Clearscope ($170/month), or hire expensive SEO consultants, blogo automates the entire process: from keyword research to AI-generated content to automatic publishing on user's sites.

**The Core Innovation:** Seamless GitHub OAuth integration + Batch generation + Calendar scheduling + Real-time deployment UI = "Vercel magic" for blogging

**Target Market:** $3-15B SAM across individual bloggers, SME content marketers, and digital agencies who need to scale content output without scaling costs.

**Competitive Advantage:** No existing tool combines SEO optimization + AI content generation + automated publishing + calendar scheduling in one platform. Jasper focuses on content, Surfer focuses on SEO, autoblogging.ai lacks multi-framework support - blogo does it all.

**Hackathon Timeline:** 48 hours to build MVP with core value loop: Connect GitHub → Generate → Schedule → Publish

---

## Core Vision

### Problem Statement

**The Content Creator's Triple Burden:**

Content creators and marketers face three compounding problems:

1. **SEO Expertise is Expensive**
   - Surfer SEO: $79-175/month
   - Clearscope: $170-399/month
   - SEO consultants: $100-500 per blog post
   - 50% of SMEs spend <$500/month total on marketing - can't afford these tools

2. **Blogging is Time-Intensive**
   - 48% of bloggers spend <5 hours/week on content (Orbit Media Survey 2025)
   - Average blog post takes 3-5 hours to research, write, optimize, and publish
   - Maintaining consistent posting schedule (3x/week for SEO) = 12-15 hours/week
   - Result: Inconsistent publishing hurts rankings, but no time to fix it

3. **Publishing is Tedious**
   - Manual process: Write in doc → Optimize for SEO → Export to MDX → Commit to repo → Check deployment
   - Each step = friction and potential for errors
   - No batch capability - must repeat for every single post
   - No scheduling - either publish now or remember to do it later

**The Compounding Effect:**
- Solo creators can't afford pro tools AND don't have time → low-quality blogs → poor rankings → no traffic growth
- SME marketing teams face pressure to scale content without hiring → generic AI content → credibility loss
- Agencies managing multiple client blogs → manual workflows per client → can't scale profitably

### Problem Impact

**Quantified Pain:**

- **Time Cost:** 15 hours/week blogging × 52 weeks = 780 hours/year (equivalent to $39K at $50/hour freelance rate)
- **Tool Cost:** Surfer SEO ($79) + Jasper ($49) = $128/month × 12 = $1,536/year
- **Opportunity Cost:** Poor SEO rankings = missed organic traffic (73% of content gets <100 monthly visits due to poor optimization)
- **Consistency Cost:** 79% of bloggers fail to achieve "strong results" due to irregular posting schedules

**Who's Suffering Most:**
- **Startup founders** balancing product development with content marketing
- **Freelance content creators** trying to grow from side project to full-time income
- **Small marketing teams** (<5 people) managing multiple channels with limited resources
- **Digital agencies** needing to produce 20-30 blogs/month across clients profitably

### Why Existing Solutions Fall Short

**The Market Gap Analysis:**

| Solution | What They Do Well | What They Don't Do | User Pain |
|----------|-------------------|-------------------|-----------|
| **Jasper AI** ($49/month) | Excellent content generation, brand voice | No SEO optimization, no publishing, no scheduling | Users still need Surfer SEO + manual publish workflow |
| **Surfer SEO** ($79/month) | Best-in-class SEO analysis | No content generation, analysis only | Users still need to write/use AI writer + manually publish |
| **Copy.ai** ($49/month) | Affordable, good for short-form | Not optimized for blogs, no SEO focus, no publishing | Produces content but doesn't solve blogger workflow |
| **Clearscope** ($170/month) | Premium SEO insights | Very expensive, no generation, no publishing | Price prohibitive for solopreneurs/SMEs |
| **autoblogging.ai** | Automated publishing | WordPress-only, no GitHub, generic content, no calendar | No multi-framework support, lacks modern dev workflow |

**The Critical Gap:**
NO tool combines: SEO + Content + Publishing + Scheduling in one affordable package

**User Quotes from Research:**
- "I know I need to blog for SEO, but I'm building a product. I need something that just works while I focus on coding." - Startup Founder
- "I need to produce 20-30 blogs per month across 8 clients. Manual work doesn't scale..." - Agency Owner
- "I love creating content, but the SEO research and optimization takes more time than the actual writing." - Lifestyle Blogger

### Proposed Solution

**blogo = SEO + AI + Automation**

blogo is an all-in-one AI blogging platform that takes creators from idea to published blog in minutes, not hours.

**The User Journey:**
1. **Connect Once:** OAuth popup authorizes GitHub access (stays on blogo site, 10 seconds)
2. **Generate in Batch:** Input topics or let AI suggest based on trends → Generate 5-10 blogs in parallel
3. **AI Does The Work:**
   - Firecrawl searches web for credible sources
   - OpenRouter (Claude Haiku 4.5) generates SEO-optimized MDX
   - Gemini 2.5 Flash creates hero images
   - Built-in SEO scoring validates quality
4. **Edit & Refine:** TipTap editor lets users edit, add images, adjust before publish
5. **Schedule:** Visual calendar - click dates to schedule blogs across weeks/months
6. **Auto-Publish:** Convex Workflow commits MDX to user's GitHub repo on schedule
7. **Live Sites:** Content-collections auto-detects new MDX files → User's Next.js/Astro/Nuxt site rebuilds with new blog

**Real-Time "Vercel Magic" UX:**
- Progress bars show generation status (Analyzing 60%, Scraping 85%, Writing 95%)
- Live logs display: "Found 8 credible sources... Generated 1,800 words... SEO Score: 94/100"
- Deployment tracking: "Committing to GitHub... Netlify build triggered... Live in 45s"

**The Result:**
Users get a week's worth of SEO-optimized blogs in 10 minutes instead of 15 hours.

### Key Differentiators

**What Makes blogo Unique:**

1. **GitHub-Native Multi-Framework Support**
   - Not WordPress-only like competitors
   - Works with Next.js, Astro, Nuxt via content-collections
   - Modern dev workflow: MDX files → Git commits → Auto-deploy
   - Appeals to developer audience (TanStack hackathon alignment)

2. **Batch + Calendar = Content Strategy Automation**
   - Generate 10 blogs in parallel using Convex Workflow
   - Visual calendar scheduling (no competitor has this)
   - Maintains consistent posting rhythm automatically
   - "Set it and forget it" weekly content

3. **Transparent Quality Through Sourcing**
   - Firecrawl scrapes credible sources with citations
   - Every claim linked to original source
   - Builds trust, avoids "AI garbage" perception
   - Users can fact-check and verify

4. **Real-Time Developer Experience**
   - Vercel-style deployment UI (progress bars, live logs)
   - Convex subscriptions for instant updates
   - No page refreshes, feels like a native app
   - Professional polish sets blogo apart

5. **Unbeatable Pricing**
   - API costs: $0.084 per blog (Claude + Gemini + Firecrawl)
   - Free tier: 3 blogs/month (acquisition hook)
   - Pro tier: $10/month for 50 blogs = $0.20/blog
   - Competitors: Jasper ($49) + Surfer ($79) = $128/month for similar value

6. **Built for TanStack/Convex Ecosystem**
   - Showcases TanStack Start's capabilities
   - Leverages Convex Workflow's unique features (parallel execution, scheduling, durability)
   - Strong technical foundation for hackathon judges

---

## Target Users

### Primary Users: Solo Content Creators & Startup Marketers

**"Startup Sam" Profile:**
- Age: 25-35
- Role: Founder, solo marketer, or 1-person marketing team
- Current Situation:
  - Building product while trying to grow organic traffic
  - Spending $200/month total on all marketing tools
  - Posting blogs inconsistently (1-2x/month instead of 3x/week)
  - Knows SEO matters but can't afford consultants or premium tools
  - Tech-savvy enough to use GitHub/deploy to Netlify/Vercel

**Pain Points:**
- "I have 2 hours/week for content, not 15 hours"
- "Can't afford Surfer SEO AND Jasper together"
- "I know what to write about, just need it done efficiently"
- "Manual publishing to my Next.js site is tedious"

**What They Value:**
- Speed: 10 minutes to generate vs. 3 hours to write
- Automation: Set up calendar, let it run
- Quality: SEO-optimized content that ranks
- Cost: $10/month vs. $128/month for tools
- Developer UX: GitHub integration, modern workflow

**Success looks like:**
- Publishing 3x/week consistently (12 blogs/month)
- Organic traffic growing 20% month-over-month
- Spending <1 hour/week on content strategy
- Ranking for 3-5 target keywords within 3 months

### Secondary Users: Digital Marketing Agencies

**"Agency Alicia" Profile:**
- Age: 30-45
- Role: Agency owner or marketing director
- Current Situation:
  - Managing 5-10 client blogs
  - Producing 20-30 blogs/month total
  - Hiring freelance writers at $100-200/post
  - Clients expect consistent output + SEO results
  - Need to show ROI to retain clients

**Pain Points:**
- "Freelancers don't scale - I need reliable, consistent quality"
- "Each client needs 4-8 blogs/month, that's $800-1,600 in writing costs alone"
- "Manual SEO optimization per client takes too long"
- "Publishing across different client sites (WordPress, Webflow, Next.js) is chaotic"

**What They Value:**
- Scalability: Handle 10 clients without hiring more writers
- Consistency: Same quality across all client content
- Profitability: $10/month tool vs. $8,000/month in freelance costs
- White-label potential: Brand as their service

**Success looks like:**
- Reducing content costs by 80% (from $8K to $1.5K/month)
- Serving 10+ clients with same team size
- Proving ROI with SEO metrics (traffic, rankings)
- Maintaining client retention through consistent delivery

### User Journey

**First-Time User Flow (15 minutes):**

1. **Discovery** (2 min)
   - Land on blogo via Product Hunt, Reddit, or TanStack community
   - See demo: "Generate 5 SEO blogs in 10 minutes"
   - Sign up with email (Better Auth)

2. **Onboarding** (3 min)
   - "Tell us about your website" form:
     - Website URL
     - Blog category (Tech, Lifestyle, Business, etc.)
     - Writing style (Professional, Casual, Technical)
     - Guardrails: "Don't mention competitors, avoid X topics"
   - Stored in Convex user profile

3. **GitHub Connection** (1 min)
   - Click "Connect GitHub" → OAuth popup
   - Select repository (Next.js/Astro/Nuxt detected automatically)
   - Authorize access → Returns to blogo dashboard
   - Zero friction, stays on site entire time

4. **First Blog Generation** (5 min)
   - Dashboard shows: "Generate your first blog"
   - Input: Topic or let AI suggest from web trends
   - Click "Generate" → Real-time UI shows progress:
     - "Searching for credible sources..." (Firecrawl working)
     - "Found 8 authoritative sources"
     - "Generating 1,800-word SEO-optimized post..."
     - "SEO Score: 94/100 ✅"
     - "Creating hero image..."
   - Blog appears in editor

5. **Review & Publish** (4 min)
   - TipTap editor opens with generated MDX
   - Review content, edit headlines, adjust images
   - See SEO score breakdown (keyword density, readability, structure)
   - Choose: "Publish Now" or "Schedule for..."
   - Select date from calendar
   - Click "Publish" → Real-time deployment status:
     - "Committing to GitHub..." ✅
     - "Netlify build triggered..." ✅
     - "Live in 45 seconds" ✅

6. **Success Moment**
   - Link to live blog post on user's site
   - Dashboard shows: "Blog published! 49 more this month on Pro plan"
   - Prompt: "Generate 5 more and schedule for next week?"

**Returning User Flow (5 minutes):**
- Dashboard shows calendar with scheduled blogs
- Click "Batch Generate" → Input 5 topics
- Convex Workflow generates all in parallel (3 minutes)
- Drag blogs to calendar dates to schedule
- Done - 5 blogs scheduled for next month

**Power User Flow (10 minutes/week):**
- Monday morning routine:
  - Check last week's blog performance (views, time on page)
  - Generate 5 new blogs based on trending topics
  - Edit top-performing blog format for reuse
  - Schedule across next month
  - Done for 4 weeks

---

## Success Metrics

### MVP Success Criteria (Hackathon Demo)

**Must Demonstrate:**
1. ✅ End-to-end flow: GitHub OAuth → Generate → Edit → Schedule → Commit works flawlessly
2. ✅ Real-time UX: Progress bars, live logs, deployment status all update without refresh
3. ✅ Quality output: Generated blog has SEO score >85, includes citations, looks professional
4. ✅ Speed: Generate + publish a blog in <5 minutes total
5. ✅ Multi-framework: Show it works with Next.js, Astro, or Nuxt (content-collections integration)

**Hackathon Judge Criteria:**
- **Innovation:** Unique combination of SEO + AI + Automation + GitHub integration
- **Technical Excellence:** TanStack Start + Convex Workflow showcase
- **Sponsor Integration:** Clear use of Firecrawl, Autumn, Netlify, Sentry, CodeRabbit
- **User Experience:** Vercel-quality real-time UI, smooth OAuth flow
- **Market Potential:** Clear value proposition, large addressable market

### Post-Hackathon Success Metrics (3 Months)

**Acquisition Goals:**
- 500 signups (Product Hunt launch + TanStack community)
- 100 active users (20% activation rate)
- 50 paying customers (50% free-to-paid conversion)
- 5 agencies (early enterprise signals)

**Engagement Metrics:**
- Average 12 blogs generated per user per month
- 70%+ of scheduled blogs actually publish (proves scheduling value)
- 4+ editing sessions per user (proves TipTap editor value)
- Average session time: 8 minutes (efficient, not abandoned)

**Quality Indicators:**
- Average SEO score: 88+ (proves optimization works)
- <5% of blogs flagged as "AI garbage" by users
- 80%+ of users keep generated content (minimal rejection rate)
- Avg 5+ sources cited per blog (proves credibility feature)

### Business Objectives (12 Months)

**Revenue Targets:**
- Year 1 Conservative: $300K ARR (500 users @ $50/month avg)
- Year 1 Realistic: $4M ARR (5,000 users @ $67/month avg)

**Market Positioning:**
- Top 3 results for "AI blog generator" on Google
- Featured in TanStack Start showcase projects
- Recognized as "best for developers" in comparison articles

**Product Evolution:**
- Launch Agency tier ($199/month, 500 blogs, 5 team members)
- Add WordPress plugin (expand beyond GitHub users)
- Launch marketplace for blog templates and AI prompts

### Key Performance Indicators

**Health Metrics to Monitor:**

1. **Activation Rate:** % of signups who generate first blog (Target: 60%+)
2. **Time-to-First-Blog:** Minutes from signup to first publish (Target: <15 min)
3. **Retention Rate:** % of users who return after 7 days (Target: 40%+)
4. **Blog Publish Rate:** % of generated blogs that actually get published (Target: 75%+)
5. **Free-to-Paid Conversion:** % of free users upgrading to Pro (Target: 30%+)
6. **Monthly Active Blogs:** Total blogs published across all users (Target: 5,000/month by Month 6)
7. **Customer Satisfaction:** NPS score (Target: 50+, promoters > detractors)
8. **SEO Score Average:** Mean score of all generated blogs (Target: 85+)

**Red Flags to Watch:**
- Activation <40% = onboarding friction or unclear value prop
- Retention <20% = product not sticky enough, users churning quickly
- Publish rate <50% = content quality issues, users not trusting output
- SEO score <75 = algorithm needs improvement, not delivering core promise

---

## MVP Scope (48-Hour Hackathon)

### Core Features (Must-Have)

**1. GitHub OAuth Integration** (3 hours)
- OAuth popup flow (users stay on blogo site)
- Select repository from user's GitHub account
- Detect framework (Next.js/Astro/Nuxt via package.json)
- Store OAuth token securely in Convex
- Commit permission validation

**2. AI Blog Generation Engine** (4 hours)
- OpenRouter integration (Claude Haiku 4.5 for cost efficiency)
- Prompt engineering: Category-specific templates (listicle, how-to, technical)
- Firecrawl /search integration for credible sources
- SEO optimization: keyword density, readability, structure
- MDX output with frontmatter (title, description, date, tags, image, SEO score)

**3. Image Generation** (1 hour)
- Gemini 2.5 Flash Image integration ($0.039/image)
- Category-specific image prompts (tech blog vs. lifestyle blog)
- Cloudflare R2 storage for generated images
- Automatic hero image for every blog

**4. Batch Generation with Convex Workflow** (3 hours)
- Parallel generation: 5-10 blogs at once using Promise.all
- Real-time progress tracking via Convex subscriptions
- Error handling and retry logic
- Cost calculation per batch ($0.084/blog × quantity)

**5. Calendar Scheduling System** (3 hours)
- Visual calendar UI (show current month + next 2 months)
- Drag-and-drop or click-to-schedule interface
- Convex scheduled functions trigger commits at specified times
- Visual indicators: Scheduled (blue), Published (green), Failed (red)
- Timezone handling (user's local time)

**6. Real-Time Deployment UI** (3 hours)
- Vercel-style progress bars (Research, Generate, Image, Commit phases)
- Live logs via Convex subscriptions: "Found 8 sources", "Generated 1,800 words"
- Deployment status tracking: GitHub commit → Netlify build → Live URL
- No page refreshes, instant updates using Server-Sent Events pattern

**7. TipTap MDX Editor** (3 hours)
- Rich text editing with MDX compatibility
- Edit headlines, paragraphs, lists, images
- Add/remove/replace images (manual upload OR regenerate with AI)
- Live preview pane (show formatted markdown)
- Save drafts to Convex database
- Export to MDX on publish

**8. Simple Billing with Autumn** (1 hour)
- Free tier: 3 blogs/month (no credit card)
- Pro tier: $10/month for 50 blogs
- Autumn integration: attach(), check() usage tracking, billing()
- Usage dashboard: "15/50 blogs used this month"
- Upgrade prompt when hitting limit

**9. Basic Dashboard** (2 hours)
- Show generated blogs (drafts, scheduled, published)
- Calendar view with scheduled posts
- Usage stats: blogs generated, published, remaining
- GitHub connection status
- Quick actions: Generate, Schedule, View Published

**Total Estimated Time:** 23 hours (leaves 25 hours buffer for debugging, polish, demo prep)

### Out of Scope for MVP

**Features to Skip (Add Post-Hackathon):**
- ❌ User onboarding flow (collect website info, writing style, guardrails)
- ❌ Analytics dashboard (track blog performance, traffic, rankings)
- ❌ A/B testing for headlines and content variations
- ❌ Background monitoring + auto-generation from tracked sites
- ❌ Multiple AI model selection (stick to Claude Haiku for MVP)
- ❌ Advanced Firecrawl features (/map, /extract - use /search only)
- ❌ Theme detection / live preview of user's actual site
- ❌ Recurring blog series automation ("Weekly Roundup" every Monday)
- ❌ Team collaboration features (multi-user accounts)
- ❌ WordPress integration (focus on GitHub-first for hackathon)
- ❌ API access for developers
- ❌ Webhook notifications
- ❌ Custom domain for blog preview

**Justification:**
MVP must prove core value loop: **Connect → Generate → Schedule → Publish**. Everything else is enhancement. Judges need to see end-to-end flow working flawlessly, not half-implemented features.

### MVP Success Criteria

**Demo Must Show:**
1. "Hi, I'm shak. Watch me generate and schedule 5 blogs in 5 minutes."
2. Click "Connect GitHub" → OAuth popup → Authorized in 10 seconds
3. Input: "Generate 5 AI news blogs"
4. Real-time UI: Progress bars update, logs scroll, 5 blogs appear
5. Drag blogs to calendar dates for next 5 Mondays
6. Click "Publish Now" on one blog → Deployment status → Live URL
7. Open live URL → Professional blog post on user's Next.js site
8. "And the other 4 will auto-publish on schedule. Done."

**What Judges Will See:**
- Seamless UX (no jank, no loading spinners without progress)
- Real GitHub commit (show commit hash in GitHub repo)
- Live site updates (content-collections detected new MDX)
- Speed (entire demo <5 minutes)
- Quality (blog looks professional, SEO score visible)

### Future Vision Features

**Post-MVP Roadmap (Phase 2):**

**Month 1-2:**
- User onboarding flow (personalization)
- Analytics integration (Google Analytics API)
- A/B testing engine for headlines
- WordPress plugin (expand market beyond GitHub users)

**Month 3-4:**
- Background monitoring with Firecrawl change tracking
- Auto-generate when new content detected
- Recurring series automation (Weekly Roundup)
- Advanced Firecrawl features (/map, /extract)

**Month 5-6:**
- Agency tier launch ($199/month)
- Team collaboration (multi-user accounts, roles)
- White-label option for agencies
- API access for developers
- Marketplace for blog templates

**Long-Term Vision (Year 2):**
- Multi-language support (Spanish, French, German)
- Voice-to-blog (record podcast, auto-generate)
- SEO rank tracking and alerting
- Integration with other CMS platforms (Ghost, Webflow, Strapi)
- AI learns user's writing style over time
- Proactive topic suggestions based on trending searches

---

## Market Context

### Total Addressable Market (TAM)

**Combined Market Size:**
- AI Content Generation: $67B (2025) → $967B (2033) at 39.6% CAGR
- SEO Software Market: $85B (2025) → $266B (2034) at 13.5% CAGR
- **Combined TAM: $243B by 2033**

**blogo's Specific Niche:**
- Autoblogging/Content Automation: $1.5B (2023) → $8.9B (2032) at 21.8% CAGR
- Target: 20% of this market (automated + SEO-focused)

### Serviceable Addressable Market (SAM)

**Target Segments:**
- English-speaking markets (North America, Europe, Australia)
- SME segment (10-50 employees) + Individual creators
- Tech-savvy users comfortable with GitHub/modern dev workflows

**SAM Calculation:**
- Global SEO + AI content market: ~$100B (2025)
- English-speaking: 40% = $40B
- SME + Creator segment: 30% = $12B
- Automated/SaaS tools: 25% = **$3B SAM (Conservative)**

**Aggressive SAM:**
- AI Content ($67B) + SEO tools ($85B) = $152B combined
- English SME segment: 20% = $30B
- Cloud/SaaS adoption: 50% = **$15B SAM (Aggressive)**

**Best Estimate: $3-15B SAM depending on market penetration**

### Serviceable Obtainable Market (SOM)

**Year 1 (Conservative):**
- Target: 0.01% of $3B SAM = **$300K ARR**
- Users: 500 paying @ $50/month avg

**Year 2-3 (Realistic):**
- Target: 0.05% of $8B SAM = **$4M ARR**
- Users: 5,000 paying @ $67/month avg

**Year 3-5 (Optimistic):**
- Target: 0.1% of $15B SAM = **$15M ARR**
- Users: 20,000 paying @ $62/month avg

### Competitive Landscape

**Direct Competitors:**

| Competitor | Strengths | Weaknesses | Price | Gap blogo Fills |
|------------|-----------|------------|-------|-----------------|
| **Jasper AI** | Excellent content, brand voice | No SEO, no publishing, no scheduling | $49-69/mo | Auto-SEO + publishing + scheduling |
| **Surfer SEO** | Best SEO analysis | No content gen, analysis only | $79-175/mo | Content generation + publishing |
| **Copy.ai** | Affordable, free tier | Not blog-focused, no SEO | $49/mo | SEO optimization + blog-specific |
| **Clearscope** | Premium SEO insights | Very expensive, no generation | $170-399/mo | Affordable all-in-one |
| **autoblogging.ai** | Automated publishing | WordPress-only, no GitHub | $49-249/mo | Multi-framework GitHub support |

**Market Gap:**
NO competitor offers: **SEO + Content + Publishing + Scheduling + Multi-Framework** in one platform at <$50/month

**Competitive Advantages:**
1. GitHub-native (appeals to developer audience)
2. Batch + calendar (unique workflow efficiency)
3. Real-time UX (Vercel-quality experience)
4. Transparent sourcing (credibility through citations)
5. Price: 80-90% cheaper than tool stack (Jasper + Surfer = $128/mo)

### Go-to-Market Strategy

**Phase 1: Hackathon Launch (Week 1)**
- Submit to TanStack Start hackathon
- Create demo video showcasing full workflow
- Share on Twitter/X with TanStack, Convex tags
- Post on Indie Hackers with "Built in 48 hours" story

**Phase 2: Community Launch (Week 2-4)**
- Product Hunt launch (aim for #1 Product of the Day)
- Post on Reddit: r/Blogging, r/ContentMarketing, r/SEO, r/SideProject
- Share in TanStack Discord, Convex Discord
- Create YouTube demo walkthrough
- Write blog post: "How I Built an AI Blog Generator in 48 Hours"

**Phase 3: SEO & Content (Month 2-3)**
- Publish comparison posts: "blogo vs. Jasper", "blogo vs. Surfer SEO"
- Rank for "AI blog generator", "automated blog posting", "SEO blog tool"
- Create free resources: "Ultimate Guide to AI Blogging"
- Guest posts on dev.to, Hashnode, Medium

**Phase 4: Partnerships (Month 4-6)**
- Partner with TanStack Start as featured project
- Convex case study: "How blogo uses Workflow"
- Netlify template: "Deploy blog with blogo integration"
- Affiliate program: 20% commission for creators

**Pricing Strategy:**
- **Free Tier:** 3 blogs/month (no credit card)
  - Goal: Viral growth, word-of-mouth
  - Hook users with immediate value
- **Pro Tier:** $10/month for 50 blogs
  - Target: Individual creators, solopreneurs
  - Position as "cheaper than one freelance blog post"
- **Agency Tier (Future):** $199/month for 500 blogs, 5 users
  - Target: Marketing agencies managing multiple clients
  - Sell as "Replace $8K/month in freelance costs"

---

## Technical Preferences

### Core Technology Stack

**Frontend:**
- TanStack Start (React meta-framework, required for hackathon)
- shadcn UI components (accessible, customizable)
- TipTap editor (rich text with MDX export)
- Tailwind CSS (rapid styling)

**Backend:**
- Convex (real-time database + serverless functions)
- Convex Workflow (batch generation, scheduling, durability)
- Better Auth (authentication with GitHub OAuth provider)

**AI & Data:**
- OpenRouter (multi-model access, start with Claude Haiku 4.5)
- Gemini 2.5 Flash Image (cost-effective image generation)
- Firecrawl API (/search endpoint for credible sources)

**Infrastructure:**
- Cloudflare R2 (image storage, Convex integration)
- GitHub API via Octokit (commit MDX files to user repos)
- Netlify (deployment, optional Vercel)
- Autumn (simple billing without webhooks)

**Monitoring & DevOps:**
- Sentry (error tracking, performance monitoring)
- CodeRabbit (AI code review on PRs)

### Architecture Patterns

**Real-Time Updates:**
- Convex subscriptions for live data (no WebSockets needed)
- Server-Sent Events pattern for deployment status
- Optimistic UI updates for instant feedback

**Batch Processing:**
- Convex Workflow for parallel blog generation (Promise.all)
- Durability guarantees (failures auto-retry)
- Cost tracking per workflow run

**Scheduling:**
- Convex scheduled functions (cron-like)
- Timezone-aware scheduling (user's local time)
- Reliable delivery (Convex handles retries)

**Multi-Framework Support:**
- Detect framework from package.json (Next.js/Astro/Nuxt)
- Commit to /content/blog/*.mdx (content-collections convention)
- Framework rebuilds automatically on new commit

### API Cost Optimization

**Per-Blog Cost Breakdown:**
- Claude Haiku 4.5: ~$0.015 (1,500-word blog)
- Gemini 2.5 Flash Image: $0.039 (1 hero image)
- Firecrawl /search: ~$0.03 (3 URLs @ $0.01 each)
- **Total: $0.084 per blog**

**Monthly API Costs:**
- Free tier (3 blogs): $0.25 (acceptable for acquisition)
- Pro tier (50 blogs): $4.20 (58% gross margin at $10/month)
- Agency tier (500 blogs): $42 (79% gross margin at $199/month)

**Optimization Strategies:**
- Cache Firecrawl results (reduce duplicate scrapes)
- Offer "economy mode" with Gemini 2.0 Flash (80% cheaper than Claude)
- Premium tier with Claude Sonnet for higher quality (upsell opportunity)

---

## Risks and Assumptions

### Critical Assumptions

**User Behavior:**
1. **Assumption:** Users will trust AI-generated content enough to publish without heavy editing
   - **Validation:** Provide SEO score + source citations to build confidence
   - **Risk:** If users edit for 30+ minutes per blog, time savings diminish

2. **Assumption:** GitHub OAuth flow is acceptable friction (not a barrier)
   - **Validation:** TanStack/dev audience is GitHub-native
   - **Risk:** Non-technical bloggers may prefer WordPress integration

3. **Assumption:** Calendar scheduling is compelling enough to drive paid conversions
   - **Validation:** No competitor has this feature
   - **Risk:** Users may only use batch generation, not scheduling

**Technical:**
4. **Assumption:** Convex Workflow can handle 50+ parallel blog generation without throttling
   - **Validation:** Test with 100 blogs in parallel during MVP development
   - **Risk:** Hit Convex rate limits, need queue system

5. **Assumption:** Content-collections auto-detection works reliably across frameworks
   - **Validation:** Test with Next.js, Astro, Nuxt starter templates
   - **Risk:** Users need manual config, adds friction

6. **Assumption:** Netlify builds complete within 2 minutes (for real-time status)
   - **Validation:** Monitor build times across user sites
   - **Risk:** Long builds make "Live in X seconds" inaccurate

### Key Risks and Mitigation

**Risk 1: AI Content Quality Concerns**
- **Risk:** Users perceive generated blogs as "AI garbage", don't publish
- **Impact:** High (kills product-market fit)
- **Mitigation:**
  - Firecrawl sourcing + citations builds credibility
  - TipTap editor gives full control to refine
  - SEO score provides quality signal (>85 = good)
  - A/B test different prompts for quality
  - Show examples in marketing (not just claims)

**Risk 2: Google Penalizes AI Content**
- **Risk:** Search engines derank AI-generated blogs
- **Impact:** High (destroys SEO value proposition)
- **Mitigation:**
  - Emphasize "AI-assisted" not "AI-generated" (human editing required)
  - Citations and sources prove E-E-A-T principles
  - Monitor: If Google updates hurt rankings, pivot messaging
  - Future: Add "humanization" post-processing pass

**Risk 3: OpenRouter/API Price Increases**
- **Risk:** AI model providers raise prices, margins compressed
- **Impact:** Medium (reduces profitability)
- **Mitigation:**
  - Multi-model support via OpenRouter (switch to cheapest)
  - Pass cost increases to users transparently
  - Offer economy tier with Gemini 2.0 Flash (80% cheaper)
  - Lock in enterprise pricing for volume commitments

**Risk 4: Competitor Launches Similar Product**
- **Risk:** Jasper adds publishing + scheduling, Surfer adds content gen
- **Impact:** Medium (market becomes crowded)
- **Mitigation:**
  - Move fast (hackathon urgency)
  - Build community + brand (TanStack showcase)
  - Network effects: Templates, marketplace lock users in
  - GitHub-native positioning differentiates from WordPress-focused competitors

**Risk 5: Low Free-to-Paid Conversion**
- **Risk:** Users stay on free tier (3 blogs/month), never upgrade
- **Impact:** Medium (revenue lower than projections)
- **Mitigation:**
  - 3 blogs is intentionally limiting (not enough for SEO strategy)
  - Upgrade prompts when hitting limit ("15 more blogs for $10/month")
  - Show ROI: "$10/month vs. $300/month for freelance writing"
  - Add premium features to paid tier: Advanced models, priority support

**Risk 6: GitHub Dependency Creates Lock-In Perception**
- **Risk:** Users fear vendor lock-in, avoid GitHub-only solution
- **Impact:** Low (target audience is GitHub-native)
- **Mitigation:**
  - MDX files are portable (standard format)
  - Easy export: Download all generated blogs as ZIP
  - Future: Add WordPress plugin to expand market

### Open Questions

**Product:**
- What's the optimal free tier limit? (3 blogs vs. 5 blogs vs. 10 blogs?)
- Should we allow custom AI prompts (power users) or keep it simple (ease of use)?
- Is live preview of user's actual site theme worth the complexity?

**Market:**
- Will agencies pay $199/month, or is $99/month more realistic?
- Do users value analytics integration enough to pay extra for it?
- Should we launch on Product Hunt immediately or build waitlist first?

**Technical:**
- Can Convex Workflow reliably handle 500 scheduled blogs for agency tier?
- What's the best way to detect Netlify build completion (webhook vs. polling)?
- Should we support GitHub Enterprise for corporate users?

---

## Timeline Constraints

### Hackathon Timeline (48 Hours)

**Day 1 (24 hours):**
- Hour 1-3: Project setup (TanStack Start + Convex + GitHub OAuth)
- Hour 4-8: Core AI generation pipeline (OpenRouter + Firecrawl + Gemini Image)
- Hour 9-12: Convex Workflow batch generation
- Hour 13-16: Calendar scheduling system
- Hour 17-20: Real-time deployment UI
- Hour 21-24: TipTap editor integration

**Day 2 (24 hours):**
- Hour 1-4: GitHub commit automation (Octokit)
- Hour 5-8: Autumn billing integration
- Hour 9-12: Dashboard UI polish
- Hour 13-16: End-to-end testing and bug fixes
- Hour 17-20: Demo video creation
- Hour 21-24: Submission + documentation

**Critical Milestones:**
- **Hour 12:** Generate first blog successfully
- **Hour 24:** Batch generation working
- **Hour 36:** GitHub commit automation working
- **Hour 48:** Demo-ready MVP

### Post-Hackathon Milestones

**Week 1:** Hackathon submission + initial community sharing
**Week 2-4:** Product Hunt launch + Reddit posts + content marketing
**Month 2:** 100 active users, 50 paying customers
**Month 3:** Agency tier launch, WordPress plugin development
**Month 6:** $50K MRR (500 paying users)
**Year 1:** $300K ARR (conservative goal)

---

## Supporting Materials

### Research Incorporated

This Product Brief synthesizes insights from:

1. **BMM Brainstorming Session (2025-11-13)**
   - First Principles analysis: Identified "democratizing SEO expertise" as core value
   - SCAMPER exploration: GitHub OAuth workflow, batch + calendar synergy
   - Resource constraints: Scoped realistic 48-hour MVP
   - 50+ ideas generated, categorized into MVP vs. Future phases

2. **BMM Comprehensive Market Research (2025-11-13)**
   - TAM/SAM/SOM calculations: $243B TAM, $3-15B SAM, $300K-15M SOM scenarios
   - Competitive intelligence: Deep analysis of Jasper, Surfer SEO, Copy.ai, Clearscope
   - User research: 3 detailed personas (Startup Sam, Agency Alicia, Blogger Beth)
   - Pricing research: Validated $10-49/month sweet spot

3. **BMM Deep Prompt Research (2025-11-14)**
   - AI model selection: Claude Haiku 4.5 optimal for cost/performance
   - Prompt engineering: Category-specific templates (listicle, how-to, technical)
   - Image generation: Gemini 2.5 Flash best value at $0.039/image
   - Cost analysis: $0.084/blog API cost, 58% gross margins

### Next Steps

**Immediate Actions:**
1. Begin hackathon MVP development (follow 48-hour timeline)
2. Set up TanStack Start + Convex + Better Auth project
3. Create OpenRouter account + Firecrawl API key + Gemini API key
4. Build GitHub OAuth flow first (critical path dependency)
5. Implement core generation pipeline (OpenRouter + Firecrawl)

**Post-MVP:**
1. Product Hunt launch strategy (Week 2-4)
2. Create comparison content (blogo vs. competitors)
3. Build affiliate program (20% commission)
4. Develop WordPress plugin (expand market)
5. Agency tier development (team features, white-label)

---

_This Product Brief captures the complete vision for **blogo**, synthesizing 90 minutes of brainstorming, 28 web searches across market research, and detailed technical planning._

_It reflects a hackathon project with long-term market potential: a $3-15B SAM opportunity in the AI content + SEO space, with a unique GitHub-native, batch-scheduling, real-time UX approach that no competitor currently offers._

**Next Workflow:** PRD (Product Requirements Document) will break this vision into detailed user stories, technical specs, and sprint planning for implementation.

