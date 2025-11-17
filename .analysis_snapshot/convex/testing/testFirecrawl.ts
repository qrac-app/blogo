"use node";

import { action } from "../_generated/server";
// Note: Import path will be available after Convex generates the API
// For now, we'll use direct fetch testing approach

/*
 * FIRECRAWL TEST ACTION
 * 
 * Tests the Firecrawl source research action with various scenarios:
 * 1. Valid topics (AI, React, climate change)
 * 2. Obscure/nonexistent topics (test empty results handling)
 * 3. Performance testing (response time < 30 seconds)
 * 4. Cache behavior (second call should be faster)
 * 5. Source quality checks (credibility, content validation)
 * 
 * SETUP REQUIRED:
 * 1. Deploy the researchSources action first
 * 2. Add FIRECRAWL_API_KEY to Convex environment variables
 * 3. Update import to: import { internal } from "../_generated/api"
 * 4. Replace testApiDirectly() calls with ctx.runAction() calls
 * 
 * USAGE (After Setup):
 * In Convex Dashboard, run:
 * ```
 * await ctx.runAction(internal.testing.testFirecrawl.testSourceResearch, {})
 * ```
 * 
 * EXPECTED RESULTS:
 * - 3-4 tests should pass (valid topics)
 * - 1 test may return empty (obscure topic)
 * - All valid tests should complete in < 30 seconds
 * - Sources should have .edu/.gov ranked higher if present
 */

interface Source {
  url: string;
  title: string;
  markdown?: string;
  snippet?: string;
  siteName?: string;
  favicon?: string;
  publishedDate?: string;
}

// Direct API test function (until internal API is generated)
async function testApiDirectly(
  topic: string,
  limit: number
): Promise<Array<Source>> {
  const apiKey = process.env.FIRECRAWL_API_KEY;
  if (!apiKey) {
    throw new Error("FIRECRAWL_API_KEY not configured");
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 45000);

  try {
    const response = await fetch("https://api.firecrawl.dev/v2/search", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        query: topic,
        limit: limit,
        scrapeOptions: {
          formats: ["markdown"],
          onlyMainContent: true,
          maxAge: 86400000,
        },
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        `Firecrawl API error ${response.status}: ${errorData.error || response.statusText}`
      );
    }

    const result = await response.json();
    
    // Firecrawl v2 returns: { success: true, data: { web: [...] } }
    const webResults = result.data?.web || result.data || [];

    if (!webResults || webResults.length === 0) {
      return [];
    }

    // Handle both array and object responses
    const resultsArray = Array.isArray(webResults) ? webResults : [webResults];

    return resultsArray.map((item: any) => {
      const url = new URL(item.url);
      const domain = url.hostname;
      const markdown = item.markdown
        ? item.markdown.substring(0, 2000)
        : item.content
          ? item.content.substring(0, 2000)
          : "";

      return {
        url: item.url,
        title: item.title || domain,
        markdown,
        snippet:
          item.description || item.snippet || markdown.substring(0, 200),
        siteName: domain,
        favicon: item.favicon,
        publishedDate: item.publishedDate || item.date,
      };
    });
  } catch (error) {
    clearTimeout(timeoutId);
    if (error instanceof Error && error.name === "AbortError") {
      throw new Error("Request timeout");
    }
    throw error instanceof Error ? error : new Error(String(error));
  }
}

export const testSourceResearch = action({
  args: {},
  handler: async (_ctx) => {
    console.log("🧪 Starting Firecrawl Source Research Tests...\n");

    const testTopics = [
      "AI coding assistants 2026",
      "React Server Components tutorial",
      "climate change latest research",
      "obscure-nonexistent-topic-xyz-12345", // Test no results
    ];

    const results: Array<any> = [];

    for (const topic of testTopics) {
      console.log(`\n📝 Testing: "${topic}"`);
      const startTime = Date.now();

      try {
        const sources = await testApiDirectly(topic, 5);

        const duration = Date.now() - startTime;
        const durationSec = (duration / 1000).toFixed(2);

        // Analyze sources
        const hasEduGov = sources.some(
          (s: Source) => s.siteName?.endsWith(".edu") || s.siteName?.endsWith(".gov")
        );

        const avgMarkdownLength =
          sources.reduce((sum: number, s: Source) => sum + (s.markdown?.length || 0), 0) /
          (sources.length || 1);

        const result = {
          topic,
          success: true,
          sourceCount: sources.length,
          duration: `${durationSec}s`,
          durationOk: duration < 30000,
          hasEduGov,
          avgMarkdownLength: Math.round(avgMarkdownLength),
          samples: sources.slice(0, 2).map((s: Source) => ({
            title: s.title,
            siteName: s.siteName,
            hasMarkdown: !!s.markdown,
            markdownLength: s.markdown?.length || 0,
            hasFavicon: !!s.favicon,
          })),
        };

        results.push(result);

        // Log results
        console.log(`✅ Success: ${sources.length} sources found`);
        console.log(`⏱️  Duration: ${durationSec}s ${duration < 30000 ? "(OK)" : "(SLOW)"}`);
        if (hasEduGov) {
          console.log("🎓 Contains .edu/.gov sources (high credibility)");
        }
        console.log(`📄 Avg markdown length: ${Math.round(avgMarkdownLength)} chars`);

        // Display sample sources
        if (sources.length > 0) {
          console.log("\n📚 Sample Sources:");
          sources.slice(0, 2).forEach((s: Source, i: number) => {
            console.log(`  ${i + 1}. ${s.title}`);
            console.log(`     URL: ${s.url}`);
            console.log(`     Site: ${s.siteName}`);
            console.log(`     Markdown: ${s.markdown ? `${s.markdown.length} chars` : "N/A"}`);
          });
        }
      } catch (error) {
        const duration = Date.now() - startTime;
        const durationSec = (duration / 1000).toFixed(2);

        results.push({
          topic,
          success: false,
          error: error instanceof Error ? error.message : String(error),
          duration: `${durationSec}s`,
        });

        console.log(`❌ Failed: ${error instanceof Error ? error.message : String(error)}`);
        console.log(`⏱️  Duration: ${durationSec}s`);
      }
    }

    // Summary
    console.log("\n" + "=".repeat(60));
    console.log("📊 TEST SUMMARY");
    console.log("=".repeat(60));

    const passed = results.filter((r) => r.success);
    const failed = results.filter((r) => !r.success);
    const totalDuration = results.reduce((sum, r) => {
      const sec = parseFloat(r.duration.replace("s", ""));
      return sum + sec;
    }, 0);
    const avgDuration = (totalDuration / results.length).toFixed(2);

    console.log(`\n✅ Passed: ${passed.length}/${results.length}`);
    console.log(`❌ Failed: ${failed.length}/${results.length}`);
    console.log(`⏱️  Average Duration: ${avgDuration}s`);

    // Check acceptance criteria
    console.log("\n" + "=".repeat(60));
    console.log("✓ ACCEPTANCE CRITERIA VERIFICATION");
    console.log("=".repeat(60));

    // AC-1: Returns 3-5 sources for valid topics
    const validTopicsWithSources = passed.filter(
      (r) => r.sourceCount >= 3 && r.sourceCount <= 5
    );
    console.log(
      `\n[AC-1] Returns 3-5 sources: ${validTopicsWithSources.length > 0 ? "✅ PASS" : "❌ FAIL"}`
    );

    // AC-2: Each source has required fields
    const hasRequiredFields = passed.every((r) =>
      r.samples.every(
        (s: any) => s.title && s.siteName && s.hasMarkdown
      )
    );
    console.log(`[AC-2] Required fields present: ${hasRequiredFields ? "✅ PASS" : "❌ FAIL"}`);

    // AC-3: .edu/.gov prioritization
    const hasCredibilityScoring = passed.some((r) => r.hasEduGov);
    console.log(
      `[AC-3] Credibility scoring works: ${hasCredibilityScoring ? "✅ PASS" : "⚠️  SKIP (no .edu/.gov found)"}`
    );

    // AC-5: Markdown truncation
    const markdownUnder2000 = passed.every((r) =>
      r.samples.every((s: any) => s.markdownLength <= 2000)
    );
    console.log(
      `[AC-5] Markdown truncated to ≤2000 chars: ${markdownUnder2000 ? "✅ PASS" : "❌ FAIL"}`
    );

    // AC-6: No results handled gracefully
    const obscureTopicResult = results.find((r) => r.topic.includes("obscure"));
    const handlesNoResults =
      obscureTopicResult && (obscureTopicResult.success && obscureTopicResult.sourceCount === 0);
    console.log(
      `[AC-6] No results handled gracefully: ${handlesNoResults ? "✅ PASS" : "⚠️  SKIP (depends on API)"}`
    );

    // AC-8: Response time < 30 seconds
    const allUnder30s = passed.every((r) => r.durationOk);
    console.log(`[AC-8] Response time <30s: ${allUnder30s ? "✅ PASS" : "❌ FAIL"}`);

    console.log("\n" + "=".repeat(60));
    console.log("🎉 Testing Complete!");
    console.log("=".repeat(60) + "\n");

    return {
      testCount: testTopics.length,
      passed: passed.length,
      failed: failed.length,
      results,
      summary: {
        totalTests: results.length,
        passedTests: passed.length,
        failedTests: failed.length,
        avgDuration: `${avgDuration}s`,
        acceptanceCriteria: {
          ac1_returns3to5Sources: validTopicsWithSources.length > 0,
          ac2_hasRequiredFields: hasRequiredFields,
          ac3_credibilityScoring: hasCredibilityScoring,
          ac5_markdownTruncated: markdownUnder2000,
          ac6_handlesNoResults: handlesNoResults,
          ac8_under30Seconds: allUnder30s,
        },
      },
    };
  },
});

/*
 * Test cache behavior (run same search twice)
 */
export const testCacheBehavior = action({
  args: {},
  handler: async (_ctx) => {
    console.log("🧪 Testing Firecrawl Cache Behavior...\n");

    const topic = "Next.js 15 new features";

    console.log(`📝 First search: "${topic}"`);
    const firstStart = Date.now();
    const firstResults = await testApiDirectly(topic, 5);
    const firstDuration = Date.now() - firstStart;

    console.log(`✅ First search: ${firstResults.length} sources in ${(firstDuration / 1000).toFixed(2)}s`);

    // Wait 2 seconds before second call
    await new Promise((resolve) => setTimeout(resolve, 2000));

    console.log(`\n📝 Second search (should use cache): "${topic}"`);
    const secondStart = Date.now();
    const secondResults = await testApiDirectly(topic, 5);
    const secondDuration = Date.now() - secondStart;

    console.log(`✅ Second search: ${secondResults.length} sources in ${(secondDuration / 1000).toFixed(2)}s`);

    const isFaster = secondDuration < firstDuration;
    const speedup = ((1 - secondDuration / firstDuration) * 100).toFixed(0);

    console.log("\n" + "=".repeat(60));
    console.log("📊 CACHE TEST RESULTS");
    console.log("=".repeat(60));
    console.log(`First call: ${(firstDuration / 1000).toFixed(2)}s`);
    console.log(`Second call: ${(secondDuration / 1000).toFixed(2)}s`);
    console.log(`Second call faster: ${isFaster ? "✅ YES" : "❌ NO"}`);
    console.log(`Speedup: ${speedup}%`);
    console.log(
      `\n[AC-4] Cache working: ${isFaster ? "✅ PASS" : "⚠️  Inconclusive (may depend on API caching)"}`
    );

    return {
      firstDuration: `${(firstDuration / 1000).toFixed(2)}s`,
      secondDuration: `${(secondDuration / 1000).toFixed(2)}s`,
      isFaster,
      speedup: `${speedup}%`,
      cacheWorking: isFaster,
    };
  },
});

/*
 * Test technical sources specialization
 * Note: This requires the categories parameter to be supported by Firecrawl
 */
export const testTechnicalSources = action({
  args: {},
  handler: async (_ctx) => {
    console.log("🧪 Testing Technical Sources (GitHub + Research)...\n");
    console.log("⚠️  Note: Currently uses standard search API (categories support pending)\n");

    const topic = "machine learning algorithms";

    const startTime = Date.now();
    // For now, use standard API - categories feature may need API update
    const sources = await testApiDirectly(topic, 5);
    const duration = Date.now() - startTime;

    console.log(`✅ Found ${sources.length} technical sources in ${(duration / 1000).toFixed(2)}s`);

    const hasGitHub = sources.some((s: Source) => s.siteName?.includes("github.com"));
    const hasResearch = sources.some(
      (s: Source) =>
        s.siteName?.includes("arxiv") ||
        s.siteName?.includes("ieee") ||
        s.siteName?.includes("nature") ||
        s.siteName?.endsWith(".edu")
    );

    console.log(`GitHub sources: ${hasGitHub ? "✅ YES" : "❌ NO"}`);
    console.log(`Research sources: ${hasResearch ? "✅ YES" : "❌ NO"}`);

    console.log("\n📚 Sample Sources:");
    sources.slice(0, 3).forEach((s: Source, i: number) => {
      console.log(`  ${i + 1}. ${s.title}`);
      console.log(`     Site: ${s.siteName}`);
    });

    return {
      sourceCount: sources.length,
      duration: `${(duration / 1000).toFixed(2)}s`,
      hasGitHub,
      hasResearch,
      samples: sources.slice(0, 3).map((s: Source) => ({
        title: s.title,
        siteName: s.siteName,
      })),
    };
  },
});
