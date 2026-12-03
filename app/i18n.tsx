import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router";
import { getLocaleFromPathname, localizePath } from "./lib/locale-routing";
import { dictionaries, type Dictionary, type SupportedLocale } from "./lib/profile-translations";

export { type SupportedLocale, type Dictionary };

const SUPPORTED_LOCALES: SupportedLocale[] = ["en", "pt-BR"];
const LOCALE_STORAGE_KEY = "preferred-locale";

/**
 * Map a single BCP-47 language tag (e.g. "pt-PT", "pt-BR", "en-US") to one of
 * our supported locales. Returns null when there is no match.
 */
function matchLocale(tag: string): SupportedLocale | null {
  if (!tag) return null;
  const lower = tag.toLowerCase().replace("_", "-");
  const primary = lower.split("-")[0];

  // Portuguese — map to pt-BR
  if (primary === "pt") return "pt-BR";
  // English
  if (primary === "en") return "en";

  return null;
}

/**
 * Detects the best matching locale based on (in order):
 *   1. Explicit user preference saved in localStorage
 *   2. `navigator.languages` (full priority list set by the browser/OS)
 *   3. `navigator.language` (single fallback)
 *   4. `"en"` as the ultimate default
 *
 * Safe to call during SSR — returns `"en"` when `navigator` is unavailable.
 */
export function detectLocale(): SupportedLocale {
  if (typeof navigator === "undefined") return "en";

  // 1. Stored user preference wins over auto-detection
  if (typeof localStorage !== "undefined") {
    try {
      const stored = localStorage.getItem(LOCALE_STORAGE_KEY);
      if (stored && (SUPPORTED_LOCALES as string[]).includes(stored)) {
        return stored as SupportedLocale;
      }
    } catch {
      /* ignore — privacy mode, disabled storage, etc. */
    }
  }

  // 2. & 3. Walk the browser's full language priority list
  const candidates: string[] = [];
  if (Array.isArray(navigator.languages)) {
    candidates.push(...navigator.languages);
  }
  if (navigator.language) candidates.push(navigator.language);

  for (const tag of candidates) {
    const match = matchLocale(tag);
    if (match) return match;
  }

  return "en";
}

const LocaleContext = createContext<{
  locale: SupportedLocale;
  routeLocale: SupportedLocale;
  setLocale: (l: SupportedLocale) => void;
  dict: Dictionary;
} | null>(null);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  const routeLocale = getLocaleFromPathname(pathname);

  // Initialize from route prefix on both server and first client render to avoid
  // hydration mismatches; browser-based detection only runs post-mount on `/` routes.
  const [locale, setLocaleState] = useState<SupportedLocale>(routeLocale);

  // Keep state aligned when navigating between `/` and `/pt/*` routes.
  useEffect(() => {
    if (routeLocale === "pt-BR") {
      if (locale !== "pt-BR") {
        queueMicrotask(() => {
          setLocaleState("pt-BR");
        });
      }
      return;
    }

    const detected = detectLocale();
    if (detected !== locale) {
      queueMicrotask(() => {
        setLocaleState(detected);
      });
    }
    // Sync only on route prefix transitions; manual toggles update via setLocale.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routeLocale]);

  // Reflect the active language on <html lang> for accessibility & SEO.
  useEffect(() => {
    try {
      document.documentElement.setAttribute("lang", locale.startsWith("pt") ? "pt-BR" : locale);
    } catch {}
  }, [locale]);

  const setLocale = useCallback((l: SupportedLocale) => {
    setLocaleState(l);
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, l);
    } catch {
      /* storage unavailable — private window or disabled storage */
    }
  }, []);

  const dict = useMemo(() => dictionaries[locale] ?? dictionaries.en, [locale]);

  const value = useMemo(
    () => ({ locale, routeLocale, setLocale, dict }),
    [locale, routeLocale, setLocale, dict],
  );
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(LocaleContext);
  if (ctx) return ctx;
  // Fallback to a safe default if the provider isn't mounted yet
  const locale: SupportedLocale = "en";
  return {
    locale,
    routeLocale: locale,
    setLocale: () => {},
    dict: dictionaries[locale] ?? dictionaries.en,
  };
}

/**
 * Returns a path localized to the current route prefix (`/pt` vs `/`),
 * keeping SSR HTML hrefs deterministic and preserving language paths for crawlers.
 */
export function useLocalizedPath() {
  const { routeLocale } = useI18n();
  return useCallback((path: string) => localizePath(path, routeLocale), [routeLocale]);
}
