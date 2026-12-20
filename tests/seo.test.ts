import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { getAcademyTracks, getAllLessons } from "../app/lib/academy";
import { getAllPosts, isPostIndexable, resolvePostForLocale } from "../app/lib/blog";
import {
  buildHreflangLinks,
  getLocaleFromPathname,
  localizePath,
  SITE_URL,
  stripLocalePrefix,
} from "../app/lib/locale-routing";
import { dictionaries } from "../app/lib/profile-translations";
import { loader as redirectHandleLoader } from "../app/routes/redirect-handle";
import {
  ALDEON_ID,
  buildAboutGraph,
  buildAcademyIndexGraph,
  buildAcademyLessonGraph,
  buildBlogIndexGraph,
  buildBlogPostGraph,
  buildHomeGraph,
  buildRouteMeta,
  buildTopicHubGraph,
  buildTopicsIndexGraph,
  buildVentureDetailGraph,
  buildVenturesIndexGraph,
  clampMetaText,
  getPostOgImageUrl,
  getTopicOgImageUrl,
  getVentureOgImageUrl,
  PERSON_ALTERNATE_NAMES,
  PERSON_ID,
  resolveArticleEntities,
  safeJsonLd,
  WEBSITE_ID,
} from "../app/lib/seo";
import { getAllTopics, matchesTopicTags } from "../app/lib/topics";
import { getAllVentures } from "../app/lib/ventures";
import {
  buildIndexNowPayload,
  collectIndexNowUrls,
  INDEXNOW_KEY,
} from "../scripts/submit-indexnow";

describe("locale routing & hreflang helpers", () => {
  it("detects route locale accurately from pathname", () => {
    expect(getLocaleFromPathname("/")).toBe("en");
    expect(getLocaleFromPathname("/blog")).toBe("en");
    expect(getLocaleFromPathname("/pt")).toBe("pt-BR");
    expect(getLocaleFromPathname("/pt/")).toBe("pt-BR");
    expect(getLocaleFromPathname("/pt/blog/my-post")).toBe("pt-BR");
  });

  it("strips and localizes path prefixes cleanly including query and hash", () => {
    expect(stripLocalePrefix("/pt")).toBe("/");
    expect(stripLocalePrefix("/pt/about")).toBe("/about");
    expect(stripLocalePrefix("/blog")).toBe("/blog");
    expect(localizePath("/", "pt-BR")).toBe("/pt");
    expect(localizePath("/about", "pt-BR")).toBe("/pt/about");
    expect(localizePath("/blog?tag=AI#top", "pt-BR")).toBe("/pt/blog?tag=AI#top");
    expect(localizePath("/pt/academy", "en")).toBe("/academy");
  });

  it("builds canonical + hreflang alternate links for bilingual and EN-only pages", () => {
    const ptLinks = buildHreflangLinks({
      enPath: "/about",
      ptPath: "/pt/about",
      activeLocale: "pt-BR",
    });
    expect(ptLinks).toContainEqual({
      tagName: "link",
      rel: "canonical",
      href: `${SITE_URL}/pt/about`,
    });
    expect(ptLinks).toContainEqual({
      tagName: "link",
      rel: "alternate",
      hrefLang: "en",
      href: `${SITE_URL}/about`,
    });
    expect(ptLinks).toContainEqual({
      tagName: "link",
      rel: "alternate",
      hrefLang: "pt-BR",
      href: `${SITE_URL}/pt/about`,
    });
    expect(ptLinks).toContainEqual({
      tagName: "link",
      rel: "alternate",
      hrefLang: "x-default",
      href: `${SITE_URL}/about`,
    });

    const enOnlyLinks = buildHreflangLinks({
      enPath: "/blog/sample-substack",
      activeLocale: "pt-BR",
      includePtAlternate: false,
    });
    expect(enOnlyLinks).toContainEqual({
      tagName: "link",
      rel: "canonical",
      href: `${SITE_URL}/blog/sample-substack`,
    });
    expect(enOnlyLinks.some((l) => l.hrefLang === "pt-BR")).toBe(false);
  });
});

describe("Schema.org Entity Graph & GEO JSON-LD", () => {
  it("builds interconnected home @graph with all handle variants and Aldeon products", () => {
    const graph = buildHomeGraph("en")["@graph"] as Array<Record<string, unknown>>;
    const website = graph.find((n) => n["@id"] === WEBSITE_ID);
    const person = graph.find((n) => n["@id"] === PERSON_ID);
    const org = graph.find((n) => n["@id"] === ALDEON_ID);
    const profilePage = graph.find((n) => n["@type"] === "ProfilePage");
    const itemList = graph.find((n) => n["@type"] === "ItemList");

    expect(website?.potentialAction).toBeDefined();
    expect(person?.alternateName).toEqual(expect.arrayContaining([...PERSON_ALTERNATE_NAMES]));
    expect(person?.alternateName).toContain("celiovieira");
    expect(person?.alternateName).toContain("celio_vieira");
    expect(person?.alternateName).toContain("celio1878");
    expect(person?.sameAs).toContain("https://www.youtube.com/@celio_vieira");
    expect(person?.sameAs).toContain("https://aldeon.app/celio-vieira");
    expect(person?.sameAs).toContain("https://aldeon.app");
    expect(person?.worksFor).toEqual({ "@id": ALDEON_ID });
    expect(person?.affiliation).toEqual({ "@id": ALDEON_ID });
    expect(person?.owns).toEqual({ "@id": ALDEON_ID });
    expect("founder" in (person ?? {})).toBe(false);
    expect((person?.subjectOf as { url?: string })?.url).toBe("https://aldeon.app/celio-vieira");
    expect(typeof person?.disambiguatingDescription).toBe("string");
    expect(org?.url).toBe("https://aldeon.app");
    expect(org?.founder).toEqual({ "@id": PERSON_ID });
    expect(org?.logo).toBe("https://aldeon.app/og-aldeon.jpg");
    expect(typeof org?.disambiguatingDescription).toBe("string");
    expect(profilePage?.mainEntity).toEqual({ "@id": PERSON_ID });
    expect(profilePage?.speakable).toBeDefined();
    expect((profilePage?.speakable as { cssSelector?: string[] }).cssSelector).toEqual([
      "header h1",
      "#hero-summary",
    ]);
    expect((itemList?.itemListElement as unknown[]).length).toBe(13);
  });

  it("clamps SERP metadata cleanly on word boundaries and resolves per-blueprint OG images", () => {
    expect(clampMetaText("Short summary", 158)).toBe("Short summary");
    const clamped = clampMetaText(
      "Word one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty",
      60,
    );
    expect(clamped.length).toBeLessThanOrEqual(60);
    expect(clamped.endsWith("…")).toBe(true);

    const posts = getAllPosts();
    const natives = posts.filter((p) => p.source === "native");
    for (const post of natives) {
      const ogUrl = getPostOgImageUrl(post);
      expect(ogUrl).toBe(`${SITE_URL}/og/blog/${post.slug}.png`);
      expect(fs.existsSync(path.resolve(process.cwd(), "public/og/blog", `${post.slug}.png`))).toBe(
        true,
      );
    }
  });

  it("builds about @graph with ProfilePage, BreadcrumbList, and bilingual FAQPage", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      const faqItems = dictionaries[locale].about.faqItems;
      expect(faqItems.length).toBeGreaterThanOrEqual(4);
      const graph = buildAboutGraph(locale, faqItems)["@graph"] as Array<Record<string, unknown>>;
      const faqNode = graph.find((n) => n["@type"] === "FAQPage");
      const profileNode = graph.find((n) => n["@type"] === "ProfilePage");
      const breadcrumb = graph.find((n) => n["@type"] === "BreadcrumbList");

      expect(profileNode?.mainEntity).toEqual({ "@id": PERSON_ID });
      expect((faqNode?.mainEntity as unknown[]).length).toBe(faqItems.length);
      expect(breadcrumb).toBeDefined();
    }
  });

  it("builds blog & academy graphs with self-canonical and Substack isBasedOn attribution", () => {
    const posts = getAllPosts();
    const nativePost = posts.find((p) => p.source === "native")!;
    const substackPost = posts.find((p) => p.source === "substack")!;

    const nativeResolved = resolvePostForLocale(nativePost, "pt-BR");
    const nativeGraph = buildBlogPostGraph(
      "pt-BR",
      nativePost,
      nativeResolved,
      `${SITE_URL}/pt/blog/${nativePost.slug}`,
    )["@graph"] as Array<Record<string, unknown>>;
    const techArticle = nativeGraph.find(
      (n) => Array.isArray(n["@type"]) && (n["@type"] as string[]).includes("TechArticle"),
    );
    expect(techArticle?.speakable).toBeDefined();
    expect(techArticle?.author).toEqual({ "@id": PERSON_ID });

    const substackResolved = resolvePostForLocale(substackPost, "en");
    const substackGraph = buildBlogPostGraph(
      "en",
      substackPost,
      substackResolved,
      `${SITE_URL}/blog/${substackPost.slug}`,
    )["@graph"] as Array<Record<string, unknown>>;
    const blogPosting = substackGraph.find((n) => n["@type"] === "BlogPosting");
    expect(blogPosting?.isBasedOn).toBe(substackPost.canonicalUrl);
    expect(blogPosting?.mainEntityOfPage).toEqual({
      "@type": "WebPage",
      "@id": `${SITE_URL}/blog/${substackPost.slug}`,
    });

    const blogIndex = buildBlogIndexGraph("en", posts)["@graph"] as Array<Record<string, unknown>>;
    expect(
      blogIndex.some((n) => Array.isArray(n["@type"]) && (n["@type"] as string[]).includes("Blog")),
    ).toBe(true);

    const tracks = getAcademyTracks();
    const lessons = getAllLessons();
    expect(
      buildAcademyIndexGraph("pt-BR", tracks, lessons)["@graph"].length,
    ).toBeGreaterThanOrEqual(3);
    expect(buildAcademyLessonGraph("en", lessons[0], tracks[0])["@graph"].length).toBe(4);
  });

  it("escapes HTML-breaking characters in serialized JSON-LD", () => {
    const serialized = safeJsonLd({ text: "</script><script>alert('x & y')</script>" });
    expect(serialized).not.toContain("</script>");
    expect(serialized).toContain("\\u003c/script\\u003e");
    expect(serialized).toContain("\\u0026");
  });
});

describe("GEO discovery, robots.txt & IndexNow tooling", () => {
  it("ships matching IndexNow key file and valid submission payload", () => {
    const keyFile = path.resolve(process.cwd(), "public", `${INDEXNOW_KEY}.txt`);
    expect(fs.existsSync(keyFile)).toBe(true);
    expect(fs.readFileSync(keyFile, "utf-8").trim()).toBe(INDEXNOW_KEY);

    const urls = collectIndexNowUrls();
    expect(urls).toContain(`${SITE_URL}/`);
    expect(urls).toContain(`${SITE_URL}/pt`);
    expect(urls).toContain(`${SITE_URL}/ventures`);
    expect(urls).toContain(`${SITE_URL}/ventures/speakon`);
    expect(urls).toContain(`${SITE_URL}/ventures/swango`);
    expect(urls).toContain(`${SITE_URL}/topics/applied-ai-rag`);
    expect(urls).toContain(`${SITE_URL}/llms.txt`);
    expect(urls).toContain(`${SITE_URL}/llms-full.txt`);
    expect(urls).toContain(`${SITE_URL}/feed.json`);
    expect(urls).toContain(`${SITE_URL}/pt/feed.json`);
    expect(urls).not.toContain(`${SITE_URL}/blog/deep-dive-transforming-ideas-into`);

    const payload = buildIndexNowPayload(urls);
    expect(payload.host).toBe("celiovieira.com");
    expect(payload.keyLocation).toBe(`${SITE_URL}/${INDEXNOW_KEY}.txt`);
  });

  it("allows Search & AI crawlers in robots.txt and references sitemap", () => {
    const robots = fs.readFileSync(path.resolve(process.cwd(), "public/robots.txt"), "utf-8");
    expect(robots).toContain("User-agent: Googlebot");
    expect(robots).toContain("User-agent: Google-Extended");
    expect(robots).toContain("User-agent: OAI-SearchBot");
    expect(robots).toContain("User-agent: PerplexityBot");
    expect(robots).toContain("User-agent: ClaudeBot");
    expect(robots).toContain("User-agent: Claude-SearchBot");
    expect(robots).toContain("User-agent: DuckAssistBot");
    expect(robots).toContain("Sitemap: https://celiovieira.com/sitemap.xml");
  });

  it("enforces trailingSlash=false without conflicting host redirects in vercel.json", () => {
    const vercel = JSON.parse(
      fs.readFileSync(path.resolve(process.cwd(), "vercel.json"), "utf-8"),
    ) as {
      cleanUrls?: boolean;
      trailingSlash?: boolean;
      redirects?: unknown[];
      headers?: Array<{ source: string }>;
    };
    expect(vercel.cleanUrls).toBe(true);
    expect(vercel.trailingSlash).toBe(false);
    expect(vercel.redirects ?? []).toEqual([]);
    expect(vercel.headers?.length).toBeGreaterThanOrEqual(4);
  });

  it("builds complete OG image dimensions via buildRouteMeta and 308 handle redirects", () => {
    const descriptors = buildRouteMeta({
      title: "Célio Vieira (celiovieira) — Founder, AI & Data Engineer",
      description: "Test description",
      canonicalUrl: `${SITE_URL}/pt/about`,
      enPath: "/about",
      ptPath: "/pt/about",
      locale: "pt-BR",
    });
    expect(descriptors).toContainEqual({ property: "og:image:width", content: "1200" });
    expect(descriptors).toContainEqual({ property: "og:image:height", content: "630" });
    expect(descriptors).toContainEqual({
      property: "og:image:alt",
      content: "Célio Vieira (celiovieira) — Founder, AI & Data Engineer",
    });

    const enRes = redirectHandleLoader({
      request: new Request(`${SITE_URL}/celiovieira`),
    } as never);
    expect(enRes.status).toBe(308);
    expect(enRes.headers.get("Location")).toBe("/about");

    const ptRes = redirectHandleLoader({
      request: new Request(`${SITE_URL}/pt/celio_vieira`),
    } as never);
    expect(ptRes.status).toBe(308);
    expect(ptRes.headers.get("Location")).toBe("/pt/about");
  });
});

describe("Phase 22 Ventures, Topics, Entity URIs & Indexability Gate", () => {
  it("gates thin (<300 word) Substack dispatches as non-indexable while keeping native blueprints indexed", () => {
    expect(isPostIndexable({ source: "native", wordCount: 120 })).toBe(true);
    expect(isPostIndexable({ source: "substack", wordCount: 450 })).toBe(true);
    expect(isPostIndexable({ source: "substack", wordCount: 153 })).toBe(false);

    expect(getPostOgImageUrl({ slug: "thin-teaser", source: "substack", wordCount: 153 })).toBe(
      `${SITE_URL}/og.png`,
    );
    expect(getPostOgImageUrl({ slug: "deep-article", source: "substack", wordCount: 520 })).toBe(
      `${SITE_URL}/og/blog/deep-article.png`,
    );
  });

  it("maps article tags cleanly to deduplicated Wikidata/Wikipedia Thing entities", () => {
    const entities = resolveArticleEntities([
      "AI",
      "Agents",
      "Local AI",
      "Apache Iceberg",
      "BigQuery",
    ]);
    expect(entities.length).toBeGreaterThanOrEqual(4);
    expect(entities.every((e) => e["@type"] === "Thing" && e.sameAs.startsWith("https://"))).toBe(
      true,
    );
  });

  it("builds valid Venture and Topic Pillar JSON-LD graphs across all entries", () => {
    const ventures = getAllVentures();
    expect(ventures.length).toBe(10);
    expect(buildVenturesIndexGraph("en")["@graph"].length).toBeGreaterThanOrEqual(5);

    for (const venture of ventures) {
      expect(getVentureOgImageUrl(venture.slug)).toBe(
        `${SITE_URL}/og/ventures/${venture.slug}.png`,
      );
      const graph = buildVentureDetailGraph("pt-BR", venture)["@graph"] as Array<
        Record<string, unknown>
      >;
      const appNode = graph.find((n) => n["@type"] === "SoftwareApplication");
      expect(appNode?.author).toEqual({ "@id": PERSON_ID });
      expect(appNode?.publisher).toEqual({ "@id": ALDEON_ID });
    }

    const topics = getAllTopics();
    const posts = getAllPosts();
    expect(topics.length).toBe(4);
    expect(buildTopicsIndexGraph("en")["@graph"].length).toBeGreaterThanOrEqual(4);

    for (const topic of topics) {
      expect(getTopicOgImageUrl(topic.slug)).toBe(`${SITE_URL}/og/topics/${topic.slug}.png`);
      const matched = posts.filter((p) => matchesTopicTags(p.tags, topic));
      expect(matched.length).toBeGreaterThan(0);
      const graph = buildTopicHubGraph("en", topic, matched)["@graph"] as Array<
        Record<string, unknown>
      >;
      const hubNode = graph.find((n) => n["@type"] === "CollectionPage");
      expect(Array.isArray(hubNode?.about)).toBe(true);
    }
  });
});
