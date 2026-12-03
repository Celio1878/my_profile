import { index, prefix, route, type RouteConfig } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("blog", "routes/blog.tsx"),
  route("blog/:slug", "routes/blog-post.tsx"),
  route("ventures", "routes/ventures-index.tsx"),
  route("ventures/:slug", "routes/venture-detail.tsx"),
  route("topics", "routes/topics-index.tsx"),
  route("topics/:slug", "routes/topic-detail.tsx"),
  route("academy", "routes/academy.tsx"),
  route("academy/:slug", "routes/academy-lesson.tsx"),
  route("about", "routes/about.tsx"),

  ...prefix("pt", [
    index("routes/home.tsx", { id: "pt-home" }),
    route("blog", "routes/blog.tsx", { id: "pt-blog" }),
    route("blog/:slug", "routes/blog-post.tsx", { id: "pt-blog-post" }),
    route("ventures", "routes/ventures-index.tsx", { id: "pt-ventures" }),
    route("ventures/:slug", "routes/venture-detail.tsx", { id: "pt-venture-detail" }),
    route("topics", "routes/topics-index.tsx", { id: "pt-topics" }),
    route("topics/:slug", "routes/topic-detail.tsx", { id: "pt-topic-detail" }),
    route("academy", "routes/academy.tsx", { id: "pt-academy" }),
    route("academy/:slug", "routes/academy-lesson.tsx", { id: "pt-academy-lesson" }),
    route("about", "routes/about.tsx", { id: "pt-about" }),
    route("rss.xml", "routes/rss.tsx", { id: "pt-rss" }),
    route("feed.json", "routes/feed-json.tsx", { id: "pt-feed-json" }),
  ]),

  route("sitemap.xml", "routes/sitemap.tsx"),
  route("rss.xml", "routes/rss.tsx"),
  route("feed.json", "routes/feed-json.tsx"),
  route("llms.txt", "routes/llms.tsx"),
  route("llms-full.txt", "routes/llms-full.tsx"),
  route("*", "routes/not-found.tsx"),
] satisfies RouteConfig;
