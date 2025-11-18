# How to Continue with BMad Method Workflows

**Status:** ✅ Brainstorm session completed!

## What You Have Now

1. **Brainstorm Report**: `docs/bmm-brainstorming-session-2025-11-13.md`
   - Core value proposition defined
   - 50+ ideas generated
   - MVP scope for 48-hour hackathon
   - Tech stack decisions locked in

2. **Workflow Status**: `docs/bmm-workflow-status.yaml`
   - Tracks your progress through BMM methodology
   - Brainstorm marked as completed ✓

## Next Steps in BMM Workflow

### Option 1: Research Workflow (Recommended Next)

**Purpose:** Deep-dive into competitors, market, and best practices

**To start Research workflow:**

1. **Load the Analyst agent** (same agent, new chat or continue):
   ```
   Load: C:\Users\Admin\Desktop\blog\blogger\.bmad\bmm\agents\analyst.md
   ```

2. **Give this context to the agent:**
   ```
   I completed brainstorming for blogo. Here's what we're building:
   
   Files to read for context:
   - C:\Users\Admin\Desktop\blog\blogger\docs\bmm-brainstorming-session-2025-11-13.md
   - C:\Users\Admin\Desktop\blog\blogger\docs\bmm-workflow-status.yaml
   
   Ready to start the Research workflow to analyze competitors and market.
   ```

3. **Agent will prompt you** or you can type: `*research` or `7` from the menu

**What Research workflow will explore:**
- Competitors: autoblogging.ai, Jasper, Copy.ai, Surfer SEO
- Pricing models in the market
- Technical approaches (how do they work?)
- User pain points and reviews
- Market size and opportunities

**Time needed:** 1-2 hours

---

### Option 2: Product Brief (Optional but Recommended)

**Purpose:** Strategic product planning document

**To start Product Brief workflow:**

1. Load Analyst agent with same context as above

2. Type: `*product-brief` or `5` from menu

**What Product Brief will define:**
- Product vision and mission
- Target users and personas
- Unique value proposition
- Success criteria
- Market positioning

**Time needed:** 1 hour

---

### Option 3: Skip to PRD (Not Recommended)

You can skip directly to PRD, but Research provides valuable competitive insights that will strengthen your PRD.

**To start PRD workflow:**

1. **Load the PM agent** (new chat):
   ```
   Load: C:\Users\Admin\Desktop\blog\blogger\.bmad\bmm\agents\pm.md
   ```

2. **Give context:**
   ```
   Building blogo - AI blog generator.
   
   Context files:
   - C:\Users\Admin\Desktop\blog\blogger\docs\bmm-brainstorming-session-2025-11-13.md
   - C:\Users\Admin\Desktop\blog\blogger\docs\bmm-workflow-status.yaml
   
   Ready to create PRD.
   ```

3. Type: `*prd` from PM menu

---

## How to Give Context for Future Workflows

### Essential Pattern:

Every time you start a NEW workflow with a NEW agent, provide:

1. **What you're building** (brief summary)
2. **Context files to read:**
   - Latest brainstorm: `docs/bmm-brainstorming-session-2025-11-13.md`
   - Workflow status: `docs/bmm-workflow-status.yaml`
   - Any other completed docs (research, product-brief, PRD, etc.)

### Example Message Template:

```
I'm building [PROJECT NAME] - [ONE SENTENCE DESCRIPTION]

Context from previous workflows:
- Brainstorm: C:\Users\Admin\Desktop\blog\blogger\docs\bmm-brainstorming-session-2025-11-13.md
- Workflow status: C:\Users\Admin\Desktop\blog\blogger\docs\bmm-workflow-status.yaml
[- Research: docs/research-report-[date].md  (if completed)]
[- Product Brief: docs/product-brief.md  (if completed)]

Ready to start [WORKFLOW NAME].
```

---

## Future Brainstorm Sessions (After MVP)

When you want to run one of the **follow-up brainstorm topics** mentioned in your report:

### Session A: Prompt Engineering Deep-Dive

**To start:**
1. Load Analyst agent
2. Give context:
```
Building blogo - AI blog generator with TanStack Start + Convex.

I want to brainstorm prompt engineering strategies for different blog types.

Context files:
- C:\Users\Admin\Desktop\blog\blogger\docs\bmm-brainstorming-session-2025-11-13.md
- [Any other relevant docs by then]

Focus: How to craft prompts for technical blogs, listicles, how-to guides, news summaries.
```

3. Type: `*brainstorm-project` and the agent will facilitate

---

### Session B: Pricing & Monetization

**To start:**
1. Load Analyst agent
2. Give context:
```
Building blogo - AI blog generator.

Want to brainstorm pricing model and monetization strategy.

Context files:
- docs/bmm-brainstorming-session-2025-11-13.md
- docs/research-report-[date].md (if you have it)

Focus: Free tier features, Pro tier pricing, usage-based vs subscription.
```

3. Type: `*brainstorm-project`

---

### Session C: Growth Strategy

**To start (after hackathon):**
1. Load Analyst agent
2. Give context:
```
Built blogo MVP - AI blog generator. Completed TanStack Start hackathon.

Want to brainstorm growth and marketing strategy.

Context files:
- docs/bmm-brainstorming-session-2025-11-13.md
- [Any user feedback or analytics data]

Focus: Marketing channels, content strategy, partnerships, SEO.
```

3. Type: `*brainstorm-project`

---

## Important Tips

### ✅ DO:
- Always provide the brainstorm document - it has all your decisions
- Include workflow status yaml - agent can see what's been completed
- Be specific about what you want to focus on
- Let the agent read the files (they'll use the Read tool)

### ❌ DON'T:
- Don't start workflows out of sequence (Research before PRD, PRD before Architecture)
- Don't forget to update workflow status when you complete something
- Don't skip Research - it's valuable for competitive insights

---

## Quick Reference: Agent Files

- **Analyst**: `.bmad/bmm/agents/analyst.md` (brainstorm, research, product-brief)
- **PM**: `.bmad/bmm/agents/pm.md` (PRD, validate-prd)
- **UX Designer**: `.bmad/bmm/agents/ux-designer.md` (create-design)
- **Architect**: `.bmad/bmm/agents/architect.md` (architecture, security, devops)
- **Scrum Master**: `.bmad/bmm/agents/sm.md` (sprint planning, story development)

---

## Your Recommended Path

```
Current: ✅ Brainstorm Complete
         ↓
Next:    🔄 Research (1-2 hours) - Load Analyst, give context, type *research
         ↓
Then:    📋 Product Brief (1 hour) - Stay with Analyst, type *product-brief  
         ↓
Then:    📄 PRD (3-4 hours) - Load PM agent, give context, type *prd
         ↓
Then:    🎨 UX Design (2 hours) - Load UX Designer, give context
         ↓
Then:    🏗️ Architecture (2-3 hours) - Load Architect, give context
         ↓
Then:    🚀 Implementation - Load Scrum Master for sprint planning
```

---

**Ready to continue?** Load the Analyst agent and start with Research! 🚀
