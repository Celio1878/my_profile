import type { SupportedLocale } from "./profile-translations";

export const SITE_URL = "https://celiovieira.com";

export function getLocaleFromPathname(pathname: string): SupportedLocale {
  return /^\/pt(\/|$)/.test(pathname) ? "pt-BR" : "en";
}

export function stripLocalePrefix(pathname: string): string {
  const stripped = pathname.replace(/^\/pt(?=\/|$)/, "");
  return stripped === "" ? "/" : stripped;
}

export function localizePath(path: string, locale: SupportedLocale): string {
  const match = path.match(/^([^?#]*)(.*)$/);
  const rawPathname = match?.[1] ?? path;
  const suffix = match?.[2] ?? "";

  const normalized = rawPathname.startsWith("/") ? rawPathname : `/${rawPathname}`;
  const clean = stripLocalePrefix(normalized);

  if (locale === "pt-BR") {
    const localized = clean === "/" ? "/pt" : `/pt${clean}`;
    return `${localized}${suffix}`;
  }
  return `${clean}${suffix}`;
}

export function toAbsoluteUrl(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalized}`;
}

export interface HreflangOptions {
  enPath: string;
  ptPath?: string;
  activeLocale: SupportedLocale;
  includePtAlternate?: boolean;
}

export function buildHreflangLinks(options: HreflangOptions): Array<Record<string, string>> {
  const { enPath, ptPath, activeLocale, includePtAlternate = true } = options;
  const enUrl = toAbsoluteUrl(enPath);
  const ptUrl = toAbsoluteUrl(ptPath ?? localizePath(enPath, "pt-BR"));
  const canonicalUrl = activeLocale === "pt-BR" && includePtAlternate ? ptUrl : enUrl;

  const links: Array<Record<string, string>> = [
    { tagName: "link", rel: "canonical", href: canonicalUrl },
    { tagName: "link", rel: "alternate", hrefLang: "en", href: enUrl },
  ];

  if (includePtAlternate) {
    links.push({ tagName: "link", rel: "alternate", hrefLang: "pt-BR", href: ptUrl });
  }
  links.push({ tagName: "link", rel: "alternate", hrefLang: "x-default", href: enUrl });

  return links;
}
