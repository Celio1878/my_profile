import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useLocation,
  useNavigation,
  useRouteError,
  useRouteLoaderData,
} from "react-router";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";
import type { Route } from "./+types/root";
import "./app.css";
import { type ReactNode } from "react";
import { ErrorBoundaryPage } from "./error-boundary-page";
import { InteractiveBackground } from "./components/interactive-background";
import { I18nProvider, useI18n } from "./i18n";
import { getLocaleFromPathname } from "./lib/locale-routing";
import { dictionaries } from "./lib/profile-translations";
import { ROBOTS_NOINDEX } from "./lib/seo";

export function loader() {
  return {
    googleSiteVerification: process.env.GOOGLE_SITE_VERIFICATION ?? "",
  };
}

export const links: Route.LinksFunction = () => [
  { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
  { rel: "icon", type: "image/png", sizes: "32x32", href: "/favicon-32x32.png" },
  { rel: "icon", href: "/favicon.ico", sizes: "any" },
  { rel: "apple-touch-icon", sizes: "180x180", href: "/apple-touch-icon.png" },
  { rel: "manifest", href: "/manifest.json" },
  {
    rel: "alternate",
    type: "application/rss+xml",
    title: "Célio Vieira — Knowledge Hub (EN)",
    href: "/rss.xml",
  },
  {
    rel: "alternate",
    type: "application/rss+xml",
    title: "Célio Vieira — Hub de Conhecimento (PT-BR)",
    href: "/pt/rss.xml",
  },
  {
    rel: "alternate",
    type: "application/feed+json",
    title: "Célio Vieira — JSON Feed (EN)",
    href: "/feed.json",
  },
  {
    rel: "alternate",
    type: "application/feed+json",
    title: "Célio Vieira — JSON Feed (PT-BR)",
    href: "/pt/feed.json",
  },
  {
    rel: "alternate",
    type: "text/plain",
    title: "LLM Context Summary",
    href: "/llms.txt",
  },
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap",
  },
];

function SkipLink() {
  const { dict } = useI18n();
  return (
    <a href="#main" className="skip-link">
      {dict.ui.skipToMain}
    </a>
  );
}

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { location: navLocation } = useNavigation();
  const { pathname } = useLocation();
  const rootData = useRouteLoaderData<typeof loader>("root");
  const routeError = useRouteError();
  const isNavigating = Boolean(navLocation);
  const routeLocale = getLocaleFromPathname(pathname);
  const googleSiteVerification = rootData?.googleSiteVerification ?? "";
  const isNotFound = isRouteErrorResponse(routeError) && routeError.status === 404;
  const errorTitle = isNotFound
    ? dictionaries[routeLocale].meta.notFoundTitle
    : dictionaries[routeLocale].meta.errorTitle;

  return (
    <html lang={routeLocale}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#090b10" />
        {googleSiteVerification && (
          <meta name="google-site-verification" content={googleSiteVerification} />
        )}
        {routeError ? (
          <>
            <title>{errorTitle}</title>
            <meta name="robots" content={ROBOTS_NOINDEX} />
          </>
        ) : (
          <Meta />
        )}
        <Links />
      </head>
      <body>
        <InteractiveBackground />
        <I18nProvider>
          <SkipLink />
          {/* Lightweight top indicator — never unmounts the current page. */}
          {isNavigating && <div className="nav-loading-bar" aria-hidden="true" />}
          {children}
        </I18nProvider>
        <ScrollRestoration />
        <Scripts />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function ErrorBoundary(props: Route.ErrorBoundaryProps) {
  return <ErrorBoundaryPage props={props} />;
}
