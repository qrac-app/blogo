export type HeroImageCategory =
  | "tech"
  | "business"
  | "design"
  | "ai"
  | "general";

const FALLBACK_BASE = "https://blogo-images.r2.dev/defaults";

const CATEGORY_FALLBACKS: Record<HeroImageCategory, string> = {
  tech: `${FALLBACK_BASE}/tech-hero.webp`,
  business: `${FALLBACK_BASE}/business-hero.webp`,
  design: `${FALLBACK_BASE}/design-hero.webp`,
  ai: `${FALLBACK_BASE}/ai-hero.webp`,
  general: `${FALLBACK_BASE}/general-hero.webp`,
};

export function getFallbackImageUrl(
  category: HeroImageCategory = "general",
): string {
  return CATEGORY_FALLBACKS[category] ?? CATEGORY_FALLBACKS.general;
}

export function inferCategory(
  topic: string,
  title: string,
): HeroImageCategory {
  const text = `${topic} ${title}`.toLowerCase();

  if (
    text.includes("ai") ||
    text.includes("ml") ||
    text.includes("machine learning") ||
    text.includes("model")
  ) {
    return "ai";
  }

  if (
    text.includes("startup") ||
    text.includes("business") ||
    text.includes("revenue") ||
    text.includes("profit") ||
    text.includes("marketing")
  ) {
    return "business";
  }

  if (
    text.includes("design") ||
    text.includes("ux") ||
    text.includes("ui") ||
    text.includes("branding")
  ) {
    return "design";
  }

  if (
    text.includes("code") ||
    text.includes("dev") ||
    text.includes("developer") ||
    text.includes("framework") ||
    text.includes("react") ||
    text.includes("next") ||
    text.includes("typescript")
  ) {
    return "tech";
  }

  return "general";
}

